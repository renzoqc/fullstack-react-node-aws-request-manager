# Deployment Guide

This guide provides step-by-step instructions for deploying the Request Manager application to AWS.

## Prerequisites

Before you begin, ensure you have:

1. **AWS Account** with appropriate permissions
2. **AWS CLI** installed and configured
3. **Node.js** 18.x or higher installed
4. **npm** or **yarn** package manager
5. **AWS CDK CLI** installed globally

### Install AWS CDK CLI

```bash
npm install -g aws-cdk
```

### Configure AWS CLI

```bash
aws configure
# Enter your AWS Access Key ID, Secret Access Key, Default region, and output format
```

## Step 1: Clone or Navigate to Project

```bash
cd /path/to/serverless-request-manager
```

## Step 2: Install Dependencies

### Infrastructure Dependencies

```bash
cd infrastructure
npm install
```

### Backend Dependencies

```bash
cd ../backend
npm install
```

### Frontend Dependencies

```bash
cd ../frontend
npm install
```

## Step 3: Bootstrap AWS CDK (First Time Only)

If this is your first time using CDK in your AWS account/region:

```bash
cd infrastructure
cdk bootstrap aws://ACCOUNT_ID/REGION
```

Or let CDK determine your account/region automatically:

```bash
cdk bootstrap
```

## Step 4: Review Infrastructure

Preview the CloudFormation template that will be generated:

```bash
cd infrastructure
cdk synth
```

Review the changes that will be deployed:

```bash
cdk diff
```

## Step 5: Deploy Infrastructure

Deploy all AWS resources:

```bash
cdk deploy
```

You'll be asked to confirm the deployment. Review the changes and type `y` to proceed.

**Important**: Save the output values! You'll need them for the next steps:

```
Outputs:
RequestManagerStack.ApiUrl = https://xxxxxxxxxx.execute-api.us-east-1.amazonaws.com/prod/
RequestManagerStack.UserPoolId = us-east-1_xxxxxxxxx
RequestManagerStack.UserPoolClientId = xxxxxxxxxxxxxxxxxxxxxxxxxx
RequestManagerStack.FrontendBucketName = request-manager-frontend-xxxxxxxxxxxx
RequestManagerStack.CloudFrontUrl = https://xxxxxxxxxx.cloudfront.net
RequestManagerStack.CloudFrontDistributionId = XXXXXXXXXXXXX
RequestManagerStack.Region = us-east-1
```

## Step 6: Create Admin User

Create an admin user in Cognito to access the dashboard:

```bash
# Replace USER_POOL_ID with the value from CDK outputs
aws cognito-idp admin-create-user \
  --user-pool-id us-east-1_xxxxxxxxx \
  --username admin \
  --user-attributes Name=email,Value=admin@example.com \
  --temporary-password TempPass123!
```

Set a permanent password:

```bash
aws cognito-idp admin-set-user-password \
  --user-pool-id us-east-1_xxxxxxxxx \
  --username admin \
  --password YourSecurePassword123! \
  --permanent
```

## Step 7: Configure Frontend

Create a `.env` file in the frontend directory with the CDK outputs:

```bash
cd frontend

cat > .env << EOF
REACT_APP_API_URL=https://xxxxxxxxxx.execute-api.us-east-1.amazonaws.com/prod
REACT_APP_COGNITO_USER_POOL_ID=us-east-1_xxxxxxxxx
REACT_APP_COGNITO_CLIENT_ID=xxxxxxxxxxxxxxxxxxxxxxxxxx
REACT_APP_AWS_REGION=us-east-1
EOF
```

## Step 8: Build Frontend

```bash
cd frontend
npm run build
```

This creates an optimized production build in the `build/` directory.

## Step 9: Deploy Frontend to S3

Upload the build to the S3 bucket:

```bash
# Replace BUCKET_NAME with the value from CDK outputs
aws s3 sync build/ s3://request-manager-frontend-xxxxxxxxxxxx --delete
```

## Step 10: Invalidate CloudFront Cache

Clear the CloudFront cache to serve the new version:

```bash
# Replace DISTRIBUTION_ID with the value from CDK outputs
aws cloudfront create-invalidation \
  --distribution-id XXXXXXXXXXXXX \
  --paths "/*"
```

## Step 11: Verify Deployment

### Test the API

Create a request (no authentication required):

```bash
curl -X POST https://your-api-url/requests \
  -H "Content-Type: application/json" \
  -d '{
    "nombre": "Test User",
    "email": "test@example.com",
    "monto": 5000,
    "tipo": "Préstamo Personal",
    "comentarios": "Test request"
  }'
```

### Access the Application

1. Open the CloudFront URL in your browser: `https://xxxxxxxxxx.cloudfront.net`
2. Fill out the public form and submit a request
3. Navigate to `/admin/login`
4. Log in with the credentials you created
5. View the dashboard with all requests

## Automated Deployment Script

Create a deployment script for easier future deployments:

```bash
#!/bin/bash
# File: scripts/deploy.sh

set -e

echo "🚀 Starting deployment..."

# Deploy infrastructure
echo "📦 Deploying infrastructure..."
cd infrastructure
cdk deploy --require-approval never
cd ..

# Get stack outputs
echo "📋 Retrieving stack outputs..."
API_URL=$(aws cloudformation describe-stacks --stack-name RequestManagerStack --query 'Stacks[0].Outputs[?OutputKey==`ApiUrl`].OutputValue' --output text)
USER_POOL_ID=$(aws cloudformation describe-stacks --stack-name RequestManagerStack --query 'Stacks[0].Outputs[?OutputKey==`UserPoolId`].OutputValue' --output text)
CLIENT_ID=$(aws cloudformation describe-stacks --stack-name RequestManagerStack --query 'Stacks[0].Outputs[?OutputKey==`UserPoolClientId`].OutputValue' --output text)
BUCKET_NAME=$(aws cloudformation describe-stacks --stack-name RequestManagerStack --query 'Stacks[0].Outputs[?OutputKey==`FrontendBucketName`].OutputValue' --output text)
DISTRIBUTION_ID=$(aws cloudformation describe-stacks --stack-name RequestManagerStack --query 'Stacks[0].Outputs[?OutputKey==`CloudFrontDistributionId`].OutputValue' --output text)
REGION=$(aws cloudformation describe-stacks --stack-name RequestManagerStack --query 'Stacks[0].Outputs[?OutputKey==`Region`].OutputValue' --output text)

# Configure frontend
echo "⚙️  Configuring frontend..."
cd frontend
cat > .env << EOF
REACT_APP_API_URL=$API_URL
REACT_APP_COGNITO_USER_POOL_ID=$USER_POOL_ID
REACT_APP_COGNITO_CLIENT_ID=$CLIENT_ID
REACT_APP_AWS_REGION=$REGION
EOF

# Build frontend
echo "🔨 Building frontend..."
npm run build

# Deploy frontend
echo "📤 Uploading frontend to S3..."
aws s3 sync build/ s3://$BUCKET_NAME --delete

# Invalidate CloudFront
echo "🔄 Invalidating CloudFront cache..."
aws cloudfront create-invalidation --distribution-id $DISTRIBUTION_ID --paths "/*"

echo "✅ Deployment complete!"
echo "🌐 Application URL: https://$(aws cloudfront get-distribution --id $DISTRIBUTION_ID --query 'Distribution.DomainName' --output text)"
```

Make the script executable:

```bash
chmod +x scripts/deploy.sh
```

Run it:

```bash
./scripts/deploy.sh
```

## Environment-Specific Deployments

### Development Environment

```bash
cdk deploy --context environment=dev
```

### Production Environment

```bash
cdk deploy --context environment=prod
```

## Rollback

If you need to rollback a deployment:

```bash
# Rollback infrastructure
cd infrastructure
cdk destroy

# Or rollback to a previous CloudFormation stack version in AWS Console
```

## Cleanup

To remove all resources and avoid charges:

```bash
cd infrastructure
cdk destroy
```

This will delete:
- Lambda functions
- API Gateway
- DynamoDB table (data will be lost)
- Cognito User Pool
- S3 bucket
- CloudFront distribution
- All associated IAM roles and policies

## Troubleshooting

### CDK Bootstrap Issues

```bash
# If bootstrap fails, try specifying the toolkit stack name
cdk bootstrap --toolkit-stack-name CDKToolkit
```

### Lambda Deployment Issues

```bash
# Check Lambda logs
aws logs tail /aws/lambda/request-manager-create --follow
aws logs tail /aws/lambda/request-manager-list --follow
```

### Frontend Not Loading

```bash
# Verify S3 bucket contents
aws s3 ls s3://YOUR_BUCKET_NAME/ --recursive

# Check CloudFront distribution status
aws cloudfront get-distribution --id YOUR_DISTRIBUTION_ID
```

### API Gateway Issues

```bash
# Test API endpoint directly
curl -v https://YOUR_API_URL/requests

# Check API Gateway logs
aws logs tail /aws/apigateway/RequestManagerApi --follow
```

### Cognito Authentication Issues

```bash
# Verify user exists
aws cognito-idp list-users --user-pool-id YOUR_USER_POOL_ID

# Reset user password
aws cognito-idp admin-set-user-password \
  --user-pool-id YOUR_USER_POOL_ID \
  --username admin \
  --password NewPassword123! \
  --permanent
```

## Performance Optimization

### Enable Lambda SnapStart

```typescript
// In request-manager-stack.ts
const createRequestFunction = new lambda.Function(this, 'CreateRequestFunction', {
  // ... other config
  snapStart: lambda.SnapStartConf.ON_PUBLISHED_VERSIONS,
});
```

### Enable API Gateway Caching

```typescript
// In request-manager-stack.ts
api.deployOptions = {
  stageName: 'prod',
  cachingEnabled: true,
  cacheClusterSize: '0.5',
  cacheTtl: cdk.Duration.minutes(5),
};
```

### Enable DynamoDB Auto Scaling

```typescript
// In request-manager-stack.ts
const table = new dynamodb.Table(this, 'RequestsTable', {
  // ... other config
  billingMode: dynamodb.BillingMode.PROVISIONED,
  readCapacity: 5,
  writeCapacity: 5,
});

table.autoScaleReadCapacity({
  minCapacity: 1,
  maxCapacity: 10,
}).scaleOnUtilization({ targetUtilizationPercent: 75 });
```

## Monitoring

### Set Up CloudWatch Alarms

```bash
# Lambda error rate alarm
aws cloudwatch put-metric-alarm \
  --alarm-name request-manager-lambda-errors \
  --alarm-description "Alert when Lambda error rate is high" \
  --metric-name Errors \
  --namespace AWS/Lambda \
  --statistic Sum \
  --period 300 \
  --threshold 10 \
  --comparison-operator GreaterThanThreshold
```

### View Logs

```bash
# Lambda logs
aws logs tail /aws/lambda/request-manager-create --follow
aws logs tail /aws/lambda/request-manager-list --follow

# API Gateway logs (if enabled)
aws logs tail /aws/apigateway/RequestManagerApi --follow
```