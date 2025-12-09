# Infrastructure

AWS CDK infrastructure code for Request Manager application.

## Overview

This directory contains the AWS CDK code that defines all infrastructure resources:

- DynamoDB table for storing requests
- Lambda functions for API logic
- API Gateway for RESTful endpoints
- Cognito User Pool for authentication
- S3 bucket for frontend hosting
- CloudFront distribution for CDN
- IAM roles and policies

## Prerequisites

- Node.js 18+
- AWS CLI configured
- AWS CDK CLI: `npm install -g aws-cdk`

## Installation

```bash
npm install
```

## CDK Commands

### Bootstrap (First Time Only)

```bash
cdk bootstrap
```

This sets up the CDK toolkit stack in your AWS account.

### Synthesize CloudFormation Template

```bash
cdk synth
```

Generates the CloudFormation template without deploying.

### Show Differences

```bash
cdk diff
```

Shows what changes will be made to your deployed stack.

### Deploy

```bash
cdk deploy
```

Deploys the stack to AWS. You'll be prompted to confirm changes.

### Deploy Without Confirmation

```bash
cdk deploy --require-approval never
```

### Destroy

```bash
cdk destroy
```

Deletes all resources from AWS.

## Project Structure

```
infrastructure/
├── bin/
│   └── infrastructure.ts    # CDK app entry point
├── lib/
│   └── request-manager-stack.ts  # Main stack definition
├── cdk.json                 # CDK configuration
├── package.json
└── tsconfig.json
```

## Stack Resources

### DynamoDB

**Table Name:** RequestsTable

```typescript
new dynamodb.Table(this, 'RequestsTable', {
  partitionKey: { name: 'id', type: dynamodb.AttributeType.STRING },
  sortKey: { name: 'fechaCreacion', type: dynamodb.AttributeType.STRING },
  billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
});
```

### Lambda Functions

**create-request:**
- Runtime: Node.js 18
- Memory: 256 MB
- Timeout: 10 seconds
- Permissions: DynamoDB PutItem

**list-requests:**
- Runtime: Node.js 18
- Memory: 256 MB
- Timeout: 10 seconds
- Permissions: DynamoDB Scan

### API Gateway

**Type:** REST API

**Endpoints:**
- `POST /requests` - Public
- `GET /requests` - Protected (Cognito)

**Features:**
- CORS enabled
- Rate limiting: 100 req/s
- Burst: 200 req

### Cognito

**User Pool:**
- Self sign-up: Disabled
- Sign in: Username or Email
- Password policy: Strong
- MFA: Optional

### S3 + CloudFront

**S3 Bucket:**
- Website hosting enabled
- Public read blocked
- Versioning enabled

**CloudFront:**
- HTTPS only
- Global edge locations
- Error handling for SPA

## Stack Outputs

After deployment, the following values are exported:

- `ApiUrl` - API Gateway endpoint
- `UserPoolId` - Cognito User Pool ID
- `UserPoolClientId` - Cognito Client ID
- `FrontendBucketName` - S3 bucket name
- `CloudFrontUrl` - Frontend URL
- `CloudFrontDistributionId` - Distribution ID
- `DynamoDBTableName` - Table name
- `Region` - AWS region

Access outputs:

```bash
aws cloudformation describe-stacks \
  --stack-name RequestManagerStack \
  --query 'Stacks[0].Outputs'
```

## Environment Variables

### Development

```bash
export CDK_DEFAULT_ACCOUNT=123456789012
export CDK_DEFAULT_REGION=us-east-1
cdk deploy
```

### Production

Add context values in `cdk.json` or pass via CLI:

```bash
cdk deploy --context environment=prod
```

## Cost Estimation

Use AWS Cost Calculator or:

```bash
# View stack cost
aws cloudformation estimate-template-cost \
  --template-body file://cdk.out/RequestManagerStack.template.json
```

## Security

### IAM Roles

Lambda functions use least-privilege IAM roles:

```typescript
// Create request - only needs PutItem
requestsTable.grantWriteData(createRequestFunction);

// List requests - only needs Scan
requestsTable.grantReadData(listRequestsFunction);
```

### Resource Policies

S3 bucket blocks all public access. CloudFront uses Origin Access Identity.

## Customization

### Change Region

Edit `bin/infrastructure.ts`:

```typescript
new RequestManagerStack(app, 'RequestManagerStack', {
  env: {
    region: 'us-west-2',  // Change region
  },
});
```

### Change Lambda Memory

Edit `lib/request-manager-stack.ts`:

```typescript
const createRequestFunction = new lambda.Function(this, 'CreateRequestFunction', {
  memorySize: 512,  // Increase memory
  // ...
});
```

### Add VPC

```typescript
import * as ec2 from 'aws-cdk-lib/aws-ec2';

const vpc = new ec2.Vpc(this, 'VPC', {
  maxAzs: 2,
});

const createRequestFunction = new lambda.Function(this, 'CreateRequestFunction', {
  vpc,
  // ...
});
```

### Enable WAF

```typescript
import * as wafv2 from 'aws-cdk-lib/aws-wafv2';

const webAcl = new wafv2.CfnWebACL(this, 'WebACL', {
  // ... WAF configuration
});

// Associate with API Gateway or CloudFront
```

## Troubleshooting

### Bootstrap Error

```bash
# Specify toolkit stack name
cdk bootstrap --toolkit-stack-name CDKToolkit
```

### Deployment Timeout

```bash
# Increase timeout
cdk deploy --timeout 30
```

### Permission Denied

```bash
# Check AWS credentials
aws sts get-caller-identity

# Ensure CDK has permissions
aws iam get-user
```

### Stack Rollback

```bash
# View events
aws cloudformation describe-stack-events \
  --stack-name RequestManagerStack \
  --max-items 20

# Delete failed stack
cdk destroy
```

## Advanced Usage

### Multiple Stacks

```typescript
const backendStack = new BackendStack(app, 'Backend');
const frontendStack = new FrontendStack(app, 'Frontend', {
  apiUrl: backendStack.apiUrl,
});
```

### Cross-Stack References

```typescript
// Export from stack A
this.apiUrl = api.url;
new cdk.CfnOutput(this, 'ApiUrl', {
  value: this.apiUrl,
  exportName: 'RequestManagerApiUrl',
});

// Import in stack B
const apiUrl = cdk.Fn.importValue('RequestManagerApiUrl');
```

### Custom Resource

```typescript
import * as cr from 'aws-cdk-lib/custom-resources';

new cr.AwsCustomResource(this, 'MyCustomResource', {
  // ... custom resource configuration
});
```

## Testing

### Validate Template

```bash
npm run build
cdk synth > /dev/null
echo "Template is valid!"
```

### Unit Tests

Add to `package.json`:

```json
{
  "scripts": {
    "test": "jest"
  }
}
```

Create `test/stack.test.ts`:

```typescript
import * as cdk from 'aws-cdk-lib';
import { Template } from 'aws-cdk-lib/assertions';
import { RequestManagerStack } from '../lib/request-manager-stack';

test('DynamoDB Table Created', () => {
  const app = new cdk.App();
  const stack = new RequestManagerStack(app, 'TestStack');
  const template = Template.fromStack(stack);

  template.hasResourceProperties('AWS::DynamoDB::Table', {
    BillingMode: 'PAY_PER_REQUEST',
  });
});
```

## Monitoring

### CloudWatch Dashboard

Add to stack:

```typescript
import * as cloudwatch from 'aws-cdk-lib/aws-cloudwatch';

new cloudwatch.Dashboard(this, 'Dashboard', {
  dashboardName: 'RequestManager',
  widgets: [
    [new cloudwatch.GraphWidget({
      title: 'Lambda Invocations',
      left: [createRequestFunction.metricInvocations()],
    })],
  ],
});
```

### Alarms

```typescript
createRequestFunction.metricErrors().createAlarm(this, 'ErrorAlarm', {
  threshold: 10,
  evaluationPeriods: 2,
});
```

## Updates

### Update CDK Version

```bash
npm update aws-cdk-lib
cdk diff  # Check changes
cdk deploy
```

### Update Node Runtime

Change in stack:

```typescript
runtime: lambda.Runtime.NODEJS_20_X,
```

## Best Practices

✅ **Use CDK Constructs** - Leverage high-level constructs
✅ **Separate Stacks** - Use multiple stacks for complex apps
✅ **Tag Resources** - Add tags for organization
✅ **Use Removal Policies** - Specify RETAIN for production data
✅ **Version Control** - Keep CDK code in Git
✅ **CI/CD** - Automate deployments
✅ **Security** - Follow least-privilege principle
✅ **Testing** - Write CDK tests

## Resources

- [AWS CDK Documentation](https://docs.aws.amazon.com/cdk/)
- [CDK Workshop](https://cdkworkshop.com/)
- [CDK Patterns](https://cdkpatterns.com/)
- [CDK Examples](https://github.com/aws-samples/aws-cdk-examples)

## License

MIT

