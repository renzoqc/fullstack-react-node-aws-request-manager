import * as cdk from 'aws-cdk-lib';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import * as cognito from 'aws-cdk-lib/aws-cognito';
import * as s3 from 'aws-cdk-lib/aws-s3';
import * as s3deploy from 'aws-cdk-lib/aws-s3-deployment';
import * as cloudfront from 'aws-cdk-lib/aws-cloudfront';
import * as origins from 'aws-cdk-lib/aws-cloudfront-origins';
import * as iam from 'aws-cdk-lib/aws-iam';
import { Construct } from 'constructs';
import * as path from 'path';

export class RequestManagerStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    // ============================================
    // DynamoDB Table for storing requests
    // ============================================
    const requestsTable = new dynamodb.Table(this, 'RequestsTable', {
      tableName: 'RequestsTable',
      partitionKey: {
        name: 'id',
        type: dynamodb.AttributeType.STRING,
      },
      sortKey: {
        name: 'fechaCreacion',
        type: dynamodb.AttributeType.STRING,
      },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      removalPolicy: cdk.RemovalPolicy.DESTROY, // For demo purposes
      pointInTimeRecovery: true,
    });

    // ============================================
    // Cognito User Pool for Admin Authentication
    // ============================================
    const userPool = new cognito.UserPool(this, 'AdminUserPool', {
      userPoolName: 'request-manager-admins',
      selfSignUpEnabled: false,
      signInAliases: {
        username: true,
        email: true,
      },
      autoVerify: {
        email: true,
      },
      standardAttributes: {
        email: {
          required: true,
          mutable: true,
        },
      },
      passwordPolicy: {
        minLength: 8,
        requireLowercase: true,
        requireUppercase: true,
        requireDigits: true,
        requireSymbols: true,
      },
      accountRecovery: cognito.AccountRecovery.EMAIL_ONLY,
      removalPolicy: cdk.RemovalPolicy.DESTROY, // For demo purposes
    });

    const userPoolClient = new cognito.UserPoolClient(this, 'AdminUserPoolClient', {
      userPool,
      userPoolClientName: 'request-manager-client',
      authFlows: {
        userPassword: true,
        userSrp: true,
      },
      generateSecret: false,
      preventUserExistenceErrors: true,
    });

    // ============================================
    // Lambda Functions
    // ============================================

    // reCAPTCHA Secret Key (should be set via context or environment variable)
    const recaptchaSecretKey = this.node.tryGetContext('recaptchaSecretKey') || 
                                process.env.RECAPTCHA_SECRET_KEY || 
                                'YOUR_RECAPTCHA_SECRET_KEY_HERE';

    // Lambda code bundling - includes compiled JS + node_modules
    const lambdaCodeBundling = {
      bundling: {
        image: lambda.Runtime.NODEJS_18_X.bundlingImage,
        command: [
          'bash', '-c', [
            'cp -r /asset-input/dist/* /asset-output/',
            'cp -r /asset-input/node_modules /asset-output/',
            'cp /asset-input/package.json /asset-output/',
          ].join(' && '),
        ],
        user: 'root',
      },
    };

    // Create Request Lambda Function (Public)
    const createRequestFunction = new lambda.Function(this, 'CreateRequestFunction', {
      functionName: 'request-manager-create',
      runtime: lambda.Runtime.NODEJS_18_X,
      handler: 'handlers/create-request.handler',
      code: lambda.Code.fromAsset(path.join(__dirname, '../../backend'), lambdaCodeBundling),
      environment: {
        DYNAMO_TABLE_NAME: requestsTable.tableName,
        RECAPTCHA_SECRET_KEY: recaptchaSecretKey,
        RECAPTCHA_MIN_SCORE: '0.5',
      },
      timeout: cdk.Duration.seconds(10),
      memorySize: 256,
    });

    // List Requests Lambda Function (Protected)
    const listRequestsFunction = new lambda.Function(this, 'ListRequestsFunction', {
      functionName: 'request-manager-list',
      runtime: lambda.Runtime.NODEJS_18_X,
      handler: 'handlers/list-requests.handler',
      code: lambda.Code.fromAsset(path.join(__dirname, '../../backend'), lambdaCodeBundling),
      environment: {
        DYNAMO_TABLE_NAME: requestsTable.tableName,
      },
      timeout: cdk.Duration.seconds(10),
      memorySize: 256,
    });

    // Grant DynamoDB permissions to Lambda functions
    requestsTable.grantWriteData(createRequestFunction);
    requestsTable.grantReadData(listRequestsFunction);

    // ============================================
    // API Gateway
    // ============================================
    const api = new apigateway.RestApi(this, 'RequestManagerApi', {
      restApiName: 'Request Manager API',
      description: 'API for Request Manager application',
      deployOptions: {
        stageName: 'prod',
        throttlingRateLimit: 100,
        throttlingBurstLimit: 200,
      },
      defaultCorsPreflightOptions: {
        allowOrigins: apigateway.Cors.ALL_ORIGINS,
        allowMethods: apigateway.Cors.ALL_METHODS,
        allowHeaders: [
          'Content-Type',
          'X-Amz-Date',
          'Authorization',
          'X-Api-Key',
          'X-Amz-Security-Token',
        ],
        allowCredentials: true,
      },
    });

    // Cognito Authorizer
    const authorizer = new apigateway.CognitoUserPoolsAuthorizer(this, 'CognitoAuthorizer', {
      cognitoUserPools: [userPool],
      authorizerName: 'CognitoAuthorizer',
      identitySource: 'method.request.header.Authorization',
    });

    // API Resources
    const requestsResource = api.root.addResource('requests');

    // POST /requests (Public)
    requestsResource.addMethod(
      'POST',
      new apigateway.LambdaIntegration(createRequestFunction),
      {
        apiKeyRequired: false,
      }
    );

    // GET /requests (Protected with Cognito)
    requestsResource.addMethod(
      'GET',
      new apigateway.LambdaIntegration(listRequestsFunction),
      {
        authorizer,
        authorizationType: apigateway.AuthorizationType.COGNITO,
      }
    );

    // ============================================
    // S3 Bucket for Frontend Hosting
    // ============================================
    // Note: NOT configured as website - CloudFront will use OAI
    const frontendBucket = new s3.Bucket(this, 'FrontendBucket', {
      bucketName: `request-manager-frontend-${this.account}`,
      publicReadAccess: false,
      blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
      autoDeleteObjects: true,
    });

    // ============================================
    // CloudFront Distribution with Origin Access Identity (OAI)
    // ============================================
    // Create Origin Access Identity for CloudFront
    const originAccessIdentity = new cloudfront.OriginAccessIdentity(this, 'OAI', {
      comment: 'OAI for Request Manager Frontend',
    });

    // Grant CloudFront OAI access to read from S3
    frontendBucket.grantRead(originAccessIdentity);

    const distribution = new cloudfront.Distribution(this, 'FrontendDistribution', {
      defaultBehavior: {
        origin: new origins.S3Origin(frontendBucket, {
          originAccessIdentity: originAccessIdentity,
        }),
        viewerProtocolPolicy: cloudfront.ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
        allowedMethods: cloudfront.AllowedMethods.ALLOW_GET_HEAD_OPTIONS,
        cachePolicy: cloudfront.CachePolicy.CACHING_OPTIMIZED,
      },
      defaultRootObject: 'index.html',
      errorResponses: [
        {
          httpStatus: 404,
          responseHttpStatus: 200,
          responsePagePath: '/index.html',
          ttl: cdk.Duration.minutes(5),
        },
        {
          httpStatus: 403,
          responseHttpStatus: 200,
          responsePagePath: '/index.html',
          ttl: cdk.Duration.minutes(5),
        },
      ],
    });

    // ============================================
    // Stack Outputs
    // ============================================
    new cdk.CfnOutput(this, 'ApiUrl', {
      value: api.url,
      description: 'API Gateway URL',
      exportName: 'RequestManagerApiUrl',
    });

    new cdk.CfnOutput(this, 'UserPoolId', {
      value: userPool.userPoolId,
      description: 'Cognito User Pool ID',
      exportName: 'RequestManagerUserPoolId',
    });

    new cdk.CfnOutput(this, 'UserPoolClientId', {
      value: userPoolClient.userPoolClientId,
      description: 'Cognito User Pool Client ID',
      exportName: 'RequestManagerUserPoolClientId',
    });

    new cdk.CfnOutput(this, 'FrontendBucketName', {
      value: frontendBucket.bucketName,
      description: 'S3 Bucket for Frontend',
      exportName: 'RequestManagerFrontendBucket',
    });

    new cdk.CfnOutput(this, 'CloudFrontUrl', {
      value: `https://${distribution.distributionDomainName}`,
      description: 'CloudFront Distribution URL',
      exportName: 'RequestManagerCloudFrontUrl',
    });

    new cdk.CfnOutput(this, 'CloudFrontDistributionId', {
      value: distribution.distributionId,
      description: 'CloudFront Distribution ID',
      exportName: 'RequestManagerDistributionId',
    });

    new cdk.CfnOutput(this, 'DynamoDBTableName', {
      value: requestsTable.tableName,
      description: 'DynamoDB Table Name',
      exportName: 'RequestManagerTableName',
    });

    new cdk.CfnOutput(this, 'Region', {
      value: this.region,
      description: 'AWS Region',
      exportName: 'RequestManagerRegion',
    });
  }
}

