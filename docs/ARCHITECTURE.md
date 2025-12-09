# Architecture Documentation

## System Overview

This application implements a **serverless architecture** on AWS, designed for scalability, cost-efficiency, and minimal operational overhead.

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                         FRONTEND LAYER                          │
│                                                                 │
│  ┌─────────────┐      ┌──────────────┐      ┌──────────────┐    │
│  │   React     │─────▶│  CloudFront  │─────▶│      S3      │    │
│  │ Application │      │     (CDN)    │      │   (Static)   │    │
│  └─────────────┘      └──────────────┘      └──────────────┘    │
│         │                                                       │
│         │ HTTPS                                                 │
│         ▼                                                       │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                      AUTHENTICATION LAYER                       │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │               AWS Cognito User Pool                      │   │
│  │  - User Management                                       │   │
│  │  - JWT Token Generation                                  │   │
│  │  - Password Policies                                     │   │
│  └──────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
                              │
                              │ JWT Token
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                         API GATEWAY LAYER                       │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │              AWS API Gateway (REST)                      │   │
│  │                                                          │   │
│  │  POST /requests  (Public)                                │   │
│  │  GET  /requests  (Protected - Cognito Authorizer)        │   │
│  │                                                          │   │
│  │  - CORS Configuration                                    │   │
│  │  - Request Validation                                    │   │
│  │  - Rate Limiting                                         │   │
│  └──────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
                              │
                              │ Lambda Integration
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                       COMPUTE LAYER (Serverless)                │
│                                                                 │
│  ┌────────────────────┐            ┌────────────────────┐       │
│  │  Lambda Function   │            │  Lambda Function   │       │
│  │                    │            │                    │       │
│  │  create-request    │            │  list-requests     │       │
│  │  - Validate input  │            │  - Query DynamoDB  │       │
│  │  - Write to DB     │            │  - Return results  │       │
│  │  - Return response │            │  - Sort by date    │       │
│  └────────────────────┘            └────────────────────┘       │
│           │                                  │                  │
└───────────│──────────────────────────────────│──────────────────┘
            │                                  │
            │ DynamoDB API                     │
            ▼                                  ▼
┌─────────────────────────────────────────────────────────────────┐
│                         DATA LAYER                              │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │                    DynamoDB Table                        │   │
│  │                                                          │   │
│  │  Table: RequestsTable                                    │   │
│  │  Partition Key: id (String)                              │   │
│  │  Sort Key: fechaCreacion (String)                        │   │
│  │  Billing: Pay-per-request                                │   │
│  │  Features: Point-in-time recovery enabled                │   │
│  └──────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                    INFRASTRUCTURE AS CODE                       │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │                      AWS CDK (TypeScript)                │   │
│  │  - All resources defined as code                         │   │
│  │  - Version controlled                                    │   │
│  │  - Repeatable deployments                                │   │
│  └──────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
```

## Data Flow

### Anonymous User - Create Request Flow

1. User accesses the application via CloudFront URL
2. CloudFront serves the React SPA from S3
3. User fills out the request form
4. Frontend sends POST request to `/requests` endpoint
5. API Gateway receives the request (no authentication required)
6. API Gateway invokes `create-request` Lambda function
7. Lambda validates the input data
8. Lambda generates a unique ID and timestamp
9. Lambda writes the request to DynamoDB
10. Lambda returns success response to frontend
11. User sees confirmation message

### Admin User - View Requests Flow

1. Admin navigates to `/admin/login`
2. Admin enters credentials
3. Frontend calls Cognito authentication API
4. Cognito validates credentials and returns JWT tokens
5. Frontend stores the ID token
6. Admin navigates to dashboard
7. Frontend sends GET request to `/requests` with Authorization header
8. API Gateway validates the JWT token with Cognito Authorizer
9. If valid, API Gateway invokes `list-requests` Lambda function
10. Lambda scans DynamoDB table for all requests
11. Lambda sorts requests by creation date
12. Lambda returns the list to frontend
13. Frontend displays requests in a table

## Technology Justification

### Why Serverless Architecture?

#### 1. **Cost Efficiency**
- **Pay-per-use pricing**: Only charged for actual Lambda invocations and DynamoDB operations
- **No idle costs**: Unlike EC2 instances, no costs when the application is not in use
- **Free tier**: AWS Free Tier includes 1M Lambda requests per month
- **Estimated cost**: For low to medium traffic, monthly costs < $5

#### 2. **Scalability**
- **Automatic scaling**: Lambda scales from 0 to thousands of concurrent executions
- **No capacity planning**: AWS handles all infrastructure scaling
- **DynamoDB auto-scaling**: Automatically adjusts capacity based on traffic
- **Global availability**: CloudFront provides low-latency access worldwide

#### 3. **Operational Simplicity**
- **No server management**: AWS manages all underlying infrastructure
- **Automatic patching**: AWS handles OS and runtime updates
- **Built-in monitoring**: CloudWatch provides logs and metrics out of the box
- **High availability**: Built-in redundancy across multiple availability zones

#### 4. **Development Speed**
- **Quick deployment**: Deploy entire stack in minutes with CDK
- **Easy testing**: Lambda functions are isolated and easy to test
- **Fast iteration**: Make changes and deploy quickly
- **Infrastructure as Code**: Reproducible environments

#### 5. **Security**
- **IAM roles**: Fine-grained permissions for each Lambda function
- **Cognito**: Managed authentication service with enterprise features
- **API Gateway**: Built-in DDoS protection and rate limiting
- **VPC isolation**: Can be deployed in VPC if needed (optional)

### Technology Stack Decisions

#### Frontend: React with TypeScript
- **Pros**: Popular, mature ecosystem, TypeScript for type safety, excellent developer experience
- **Use case**: Single-page application with dynamic UI
- **Deployment**: S3 + CloudFront for fast, global delivery

#### API: AWS API Gateway (REST API)
- **Pros**: Native Lambda integration, built-in authorization, CORS support, request validation
- **Alternatives considered**:
  - HTTP API: Cheaper but less features (no request validation, limited authorization)
  - Application Load Balancer: More expensive, requires VPC

#### Compute: AWS Lambda (Node.js)
- **Pros**: Serverless, auto-scaling, Node.js for consistency with frontend
- **Alternatives considered**:
  - ECS Fargate: More expensive, requires container management
  - EKS: Overkill for this application, high complexity and cost

#### Database: Amazon DynamoDB
- **Pros**: Serverless, fast, simple key-value operations, auto-scaling
- **Use case**: Simple CRUD operations, no complex queries needed
- **Alternatives considered**:
  - Aurora Serverless v2: More expensive, SQL features not needed
  - RDS: Requires capacity planning, not truly serverless

#### Authentication: AWS Cognito
- **Pros**: Managed service, JWT tokens, password policies, easy integration
- **Alternatives considered**:
  - Custom JWT: Would require implementing token generation, validation, and refresh
  - Third-party (Auth0): Additional cost, external dependency

#### IaC: AWS CDK (TypeScript)
- **Pros**: Type-safe, powerful abstractions, generates CloudFormation
- **Alternatives considered**:
  - Terraform: Multi-cloud but more verbose for AWS
  - CloudFormation: Too verbose, less developer-friendly

## Security Considerations

### Authentication & Authorization
- Cognito User Pool for secure user management
- JWT tokens with expiration
- API Gateway Cognito Authorizer for protected endpoints
- Password policies enforced (8+ characters, mixed case, numbers, symbols)

### Network Security
- HTTPS only (CloudFront and API Gateway)
- CORS properly configured to prevent unauthorized access
- API Gateway rate limiting to prevent abuse

### Data Security
- DynamoDB encryption at rest (enabled by default)
- Lambda environment variables for configuration
- IAM roles follow principle of least privilege
- No hardcoded credentials

### Application Security
- Input validation on all user inputs
- SQL injection not applicable (NoSQL database)
- XSS protection through React's automatic escaping
- Email validation using regex

## Performance Characteristics

### Expected Latency
- CloudFront cache hit: < 50ms
- API Gateway + Lambda (cold start): 1-2s first request
- API Gateway + Lambda (warm): 100-300ms
- DynamoDB read/write: < 10ms

### Throughput
- Lambda: Up to 1000 concurrent executions (can be increased)
- DynamoDB: Scales automatically based on traffic
- API Gateway: 10,000 requests per second default limit

### Cold Start Mitigation
- Lambda layers for dependencies (reduce package size)
- Provisioned concurrency option available if needed
- Warm-up strategies can be implemented

## Monitoring & Observability

### CloudWatch Metrics
- Lambda invocation count, duration, errors
- API Gateway request count, latency, 4xx/5xx errors
- DynamoDB read/write capacity units

### CloudWatch Logs
- Lambda function logs with structured logging
- API Gateway access logs
- Error tracking and debugging

### Alarms
- Lambda error rate threshold
- API Gateway 5xx error rate
- DynamoDB throttling events

## Scalability Analysis

### Vertical Scaling
- Lambda memory: 256MB (can be increased to 10GB)
- Lambda timeout: 10s (can be increased to 15 minutes)

### Horizontal Scaling
- Lambda: Automatic based on concurrent requests
- DynamoDB: Automatic with on-demand billing
- API Gateway: Automatic scaling built-in

### Bottlenecks
- DynamoDB scan operation for listing requests (could be optimized with indexes)
- Lambda cold starts (mitigated with warm-up strategies if needed)

## Cost Estimation

### Monthly Cost (Low Traffic - 10,000 requests)
- Lambda: $0.20
- API Gateway: $0.35
- DynamoDB: $2.50
- CloudFront: $0.50
- S3: $0.02
- Cognito: Free (< 50,000 MAU)
- **Total: ~$3.50/month**

### Monthly Cost (Medium Traffic - 1M requests)
- Lambda: $20
- API Gateway: $35
- DynamoDB: $100
- CloudFront: $20
- S3: $0.50
- Cognito: $27.50 (additional users)
- **Total: ~$200/month**

## Disaster Recovery

### Backup Strategy
- DynamoDB: Point-in-time recovery enabled (35 days retention)
- S3: Versioning enabled for frontend assets
- CDK code in version control (Git)

### Recovery Time Objective (RTO)
- DynamoDB restoration: < 5 minutes
- Complete stack redeployment: < 10 minutes

### High Availability
- Multi-AZ deployment by default
- CloudFront global edge locations
- DynamoDB automatic replication
