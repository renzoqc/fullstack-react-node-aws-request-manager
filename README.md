# Serverless Request Manager

A production-ready fullstack serverless application built with React, AWS Lambda, API Gateway, DynamoDB, and Cognito, deployed using AWS CDK.

## 🌐 Live Demo

**Production URL**: [https://d2u6hmmgif8dd.cloudfront.net/](https://d2u6hmmgif8dd.cloudfront.net/)

- 📝 **Request Form**: [https://d2u6hmmgif8dd.cloudfront.net/](https://d2u6hmmgif8dd.cloudfront.net/)
- 🔐 **Admin Dashboard**: [https://d2u6hmmgif8dd.cloudfront.net/admin/dashboard](https://d2u6hmmgif8dd.cloudfront.net/admin/dashboard)

## 🏗️ Architecture Overview

This solution implements a **serverless architecture** on AWS with the following components:

- **Frontend**: React 18 + TypeScript + Tailwind CSS + i18n (English/Spanish)
- **API**: AWS API Gateway (REST API)
- **Backend**: AWS Lambda functions (Node.js 18/TypeScript)
- **Database**: Amazon DynamoDB
- **Authentication**: AWS Cognito User Pool
- **Security**: Google reCAPTCHA v3
- **Infrastructure**: AWS CDK (TypeScript)
- **Hosting**: S3 + CloudFront CDN

### Why Serverless?

1. **Cost-Effective**: Pay only for actual usage (~$3-5/month for low traffic)
2. **Auto-Scaling**: Automatically handles traffic spikes without configuration
3. **Low Maintenance**: No server management, AWS handles infrastructure
4. **High Availability**: Built-in redundancy across multiple AZs
5. **Fast Development**: Quick to develop and deploy

## 📋 Project Structure

```
serverless-request-manager/
├── backend/                 # Lambda functions
│   ├── src/
│   │   ├── handlers/       # Lambda handlers
│   │   ├── models/         # Data models
│   │   └── utils/          # Utilities
│   └── package.json
├── frontend/                # React application
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── pages/          # Page components
│   │   ├── services/       # API services
│   │   └── i18n/           # Internationalization
│   └── package.json
├── infrastructure/          # AWS CDK
│   ├── lib/                # Stack definitions
│   │   └── request-manager-stack.ts
│   └── package.json
├── docs/                    # Documentation
│   ├── API.md
│   ├── ARCHITECTURE.md
│   ├── DEPLOYMENT.md
│   ├── RECAPTCHA_SETUP.md
│   ├── SECURITY.md
│   ├── swagger.yaml
│   └── swagger-ui.html
├── scripts/                 # Deployment scripts
│   ├── deploy.sh           # Main deployment script
│   ├── create-admin.sh     # Create admin user
│   ├── destroy.sh          # Stack teardown
│   └── test-api.sh         # API testing
├── Makefile                 # Common commands
└── README.md
```

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ and npm
- AWS CLI configured with credentials
- AWS CDK CLI: `npm install -g aws-cdk`
- Google reCAPTCHA keys (get from https://www.google.com/recaptcha/admin/create)

### One Command Deployment

```bash
# 1. Set environment variables
export RECAPTCHA_SECRET_KEY="your_secret_key"
export RECAPTCHA_SITE_KEY="your_site_key"

# 2. Deploy everything
make deploy

# The script handles:
# ✅ Installing all dependencies
# ✅ Building backend and frontend
# ✅ Deploying AWS infrastructure
# ✅ Configuring frontend
# ✅ Fixing CloudFront permissions
# ✅ Testing deployment

# 3. Create admin user
make create-admin

# Done! Access via CloudFront URL from output
```

### Alternative: Step-by-Step Setup

<details>
<summary>Click to expand manual deployment steps</summary>

#### 1. Install Dependencies

```bash
# Install infrastructure dependencies
cd infrastructure && npm install

# Install backend dependencies
cd ../backend && npm install

# Install frontend dependencies
cd ../frontend && npm install
```

#### 2. Setup reCAPTCHA

1. Go to [Google reCAPTCHA Admin](https://www.google.com/recaptcha/admin/create)
2. Register a new site (select reCAPTCHA v3)
3. Add domains: `localhost` and your CloudFront domain
4. Copy your **Site Key** and **Secret Key**

```bash
# Run the setup script
./setup-recaptcha.sh
```

#### 3. Deploy Infrastructure

```bash
cd infrastructure

# Bootstrap CDK (first time only)
cdk bootstrap

# Set reCAPTCHA secret key
export RECAPTCHA_SECRET_KEY="your_secret_key_here"

# Deploy to AWS
cdk deploy
```

#### 4. Configure and Build Frontend

```bash
cd frontend

# The deploy script creates .env automatically, but you can also do it manually:
cat > .env << EOF
REACT_APP_API_URL=<your-api-url>
REACT_APP_COGNITO_USER_POOL_ID=<your-user-pool-id>
REACT_APP_COGNITO_CLIENT_ID=<your-client-id>
REACT_APP_AWS_REGION=us-west-2
REACT_APP_RECAPTCHA_SITE_KEY=<your-site-key>
EOF

# Build
npm run build

# Upload to S3
aws s3 sync build/ s3://<bucket-name>/ --delete
```

#### 5. Create Admin User

```bash
aws cognito-idp admin-create-user \
  --user-pool-id <USER_POOL_ID> \
  --username admin \
  --user-attributes Name=email,Value=admin@example.com \
  --temporary-password TempPass123!

# Set permanent password
aws cognito-idp admin-set-user-password \
  --user-pool-id <USER_POOL_ID> \
  --username admin \
  --password YourSecurePassword123! \
  --permanent
```

</details>

## 📝 API Endpoints

### POST /requests
Creates a new request (public, requires reCAPTCHA)

**Request Body**:
```json
{
  "nombre": "string",
  "email": "string",
  "monto": 0,
  "tipo": "string",
  "comentarios": "string",
  "recaptchaToken": "string"
}
```

### GET /requests
Lists all requests (requires Cognito authentication)

**Headers**:
```
Authorization: Bearer <ID_TOKEN>
```

For detailed API documentation, see [docs/API.md](./docs/API.md) or open [docs/swagger-ui.html](./docs/swagger-ui.html).

## 🧪 Testing

### Run All Tests

```bash
# Backend tests
make test-backend

# Frontend tests
make test-frontend

# Both
make test
```

### Test Coverage

Both backend and frontend have >70% test coverage with Jest.

### API Testing

```bash
# Use the automated test script
make test

# Or manually test endpoints
curl -X POST https://your-api-url/requests \
  -H "Content-Type: application/json" \
  -d '{"nombre":"Test","email":"test@example.com","monto":5000,"tipo":"Test","comentarios":"Test","recaptchaToken":"token"}'
```

## 🔧 Local Development

### Backend

```bash
cd backend

# Start local development server with Swagger UI
npm run dev

# Access Swagger UI
open http://localhost:3001/api-docs
```

See [backend/README.md](./backend/README.md) for detailed backend development guide.

### Frontend

```bash
cd frontend

# Start development server
npm start

# Opens http://localhost:3000
```

## 🎨 Features

### Frontend Features
- ✅ **Multi-language Support**: English and Spanish (i18n)
- ✅ **Modern UI**: Tailwind CSS with responsive design
- ✅ **Dark Mode Ready**: Easy to implement
- ✅ **Language Switcher**: Toggle between languages
- ✅ **Theme Support**: Customizable themes
- ✅ **Mobile-First**: Responsive on all devices
- ✅ **Accessibility**: ARIA labels, keyboard navigation

### Backend Features
- ✅ **Input Validation**: Comprehensive validation with detailed errors
- ✅ **reCAPTCHA v3**: Bot protection for public endpoints
- ✅ **Error Handling**: Structured error responses
- ✅ **Logging**: CloudWatch integration
- ✅ **TypeScript**: Full type safety
- ✅ **Testing**: Jest unit tests with >70% coverage

### Infrastructure Features
- ✅ **Infrastructure as Code**: AWS CDK in TypeScript
- ✅ **Auto-deployment**: Single command deployment
- ✅ **CloudFront CDN**: Global content delivery
- ✅ **Cognito Auth**: Secure user authentication
- ✅ **DynamoDB**: Serverless NoSQL database
- ✅ **IAM Roles**: Least-privilege permissions
- ✅ **HTTPS Only**: Secure connections

## 🔒 Security Features

- **reCAPTCHA v3**: Protects public form from spam and bots
- **CORS**: Properly configured
- **Cognito**: JWT token-based authentication
- **Least Privilege**: Lambda functions have minimal IAM permissions
- **Input Validation**: All inputs validated on backend
- **HTTPS Only**: CloudFront and API Gateway enforce HTTPS
- **No Hardcoded Secrets**: Environment variables for configuration
- **DynamoDB Encryption**: Encryption at rest enabled

See [docs/SECURITY.md](./docs/SECURITY.md) for detailed security documentation.

## 💰 Cost Estimate

### Low Traffic (10,000 requests/month)
- Lambda: $0.20
- API Gateway: $0.35
- DynamoDB: $2.50
- CloudFront: $0.50
- S3: $0.02
- **Total: ~$3.50/month**

### Medium Traffic (1M requests/month)
- Lambda: $20
- API Gateway: $35
- DynamoDB: $100
- CloudFront: $20
- S3: $0.50
- **Total: ~$175/month**

Most costs covered by AWS Free Tier for the first 12 months!

See [docs/COST_ANALYSIS.md](./docs/COST_ANALYSIS.md) for detailed breakdown.

## 📊 Available Commands

```bash
# Deployment
make deploy              # Deploy everything
make destroy             # Delete all AWS resources

# Development
make dev-frontend        # Start frontend dev server
make dev-backend         # Start backend dev server

# Testing
make test                # Run all tests
make test-backend        # Run backend tests
make test-frontend       # Run frontend tests
make test-coverage       # Run tests with coverage

# Admin
make create-admin        # Create admin user
make swagger             # Open Swagger UI

# Monitoring
make logs-create         # View create Lambda logs
make logs-list           # View list Lambda logs

# Help
make help                # Show all commands
```

## 🏗️ Infrastructure Details

The CDK stack creates:

- **DynamoDB Table**: `RequestsTable` with on-demand billing
- **Lambda Functions**: 
  - `CreateRequestFunction`: Handles POST /requests
  - `ListRequestsFunction`: Handles GET /requests
- **API Gateway**: REST API with CORS and rate limiting
- **Cognito User Pool**: Admin authentication
- **S3 Bucket**: Frontend hosting with versioning
- **CloudFront Distribution**: Global CDN with HTTPS
- **IAM Roles**: Least-privilege permissions

See [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) for detailed architecture.

## 📚 Documentation

### Quick Guides
- [QUICKSTART.md](./QUICKSTART.md) - 10-minute deployment guide (deprecated, use this README)
- [backend/README.md](./backend/README.md) - Backend development guide
- [frontend/README.md](./frontend/README.md) - Frontend development guide
- [infrastructure/README.md](./infrastructure/README.md) - Infrastructure guide

### Detailed Documentation
- [docs/API.md](./docs/API.md) - API documentation
- [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) - Architecture details
- [docs/DEPLOYMENT.md](./docs/DEPLOYMENT.md) - Deployment guide
- [docs/RECAPTCHA_SETUP.md](./docs/RECAPTCHA_SETUP.md) - reCAPTCHA configuration
- [docs/SECURITY.md](./docs/SECURITY.md) - Security best practices
- [docs/TESTING.md](./docs/TESTING.md) - Testing guide
- [docs/swagger-ui.html](./docs/swagger-ui.html) - Interactive API docs

## 🔄 Recent Updates

### Latest Features
- ✅ **Tailwind CSS Integration**: Modern utility-first CSS framework
- ✅ **Internationalization (i18n)**: Support for English and Spanish
- ✅ **Language Switcher**: Easy language toggle
- ✅ **Comprehensive Testing**: Jest tests for backend and frontend (>70% coverage)
- ✅ **Swagger Documentation**: Interactive API documentation
- ✅ **Local Development Server**: Backend with Swagger UI for testing
- ✅ **Mock Database Mode**: Test without AWS dependencies
- ✅ **Real Database Support**: Connect to AWS DynamoDB for development
- ✅ **Automated CloudFront Fix**: One-command deployment handles everything
- ✅ **reCAPTCHA v3**: Bot protection for public form

### Deployment Improvements
- ✅ Single deployment script handles everything
- ✅ Automatic CloudFront permission configuration
- ✅ Environment variable preservation
- ✅ Automatic cache invalidation
- ✅ Post-deployment testing
- ✅ Comprehensive error handling

## 🗑️ Cleanup

To remove all AWS resources:

```bash
make destroy

# Or manually:
cd infrastructure
cdk destroy
```

**⚠️ Warning:** This deletes all data! There is no undo.

## 🐛 Troubleshooting

### CloudFront 403 Access Denied

The deployment script automatically fixes this! Just run:

```bash
make deploy
```

If issues persist:
1. Wait 2-5 minutes for CloudFront propagation
2. Run deploy again: `make deploy`
3. Check files in S3: `aws s3 ls s3://YOUR_BUCKET_NAME/`

### Deployment Failed

```bash
# Check CloudFormation status
aws cloudformation describe-stacks --stack-name RequestManagerStack

# Check logs
cd infrastructure
cdk synth  # Validate template
```

### API Not Working

```bash
# Test API directly
curl https://your-api-url/requests

# Check Lambda logs
aws logs tail /aws/lambda/request-manager-create --follow
```

### Frontend Not Loading

```bash
# Check S3 bucket
aws s3 ls s3://YOUR_BUCKET_NAME/

# Check CloudFront distribution
aws cloudfront get-distribution --id YOUR_DISTRIBUTION_ID

# Invalidate cache
aws cloudfront create-invalidation --distribution-id YOUR_ID --paths "/*"
```

## 🎓 Learning Resources

### AWS Documentation
- [AWS CDK Documentation](https://docs.aws.amazon.com/cdk/)
- [AWS Lambda Best Practices](https://docs.aws.amazon.com/lambda/latest/dg/best-practices.html)
- [DynamoDB Best Practices](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/best-practices.html)

### Frontend
- [React Documentation](https://react.dev/)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [react-i18next Documentation](https://react.i18next.com/)

### Testing
- [Jest Documentation](https://jestjs.io/)
- [React Testing Library](https://testing-library.com/react)

## 🔮 Future Enhancements

Potential features to add:

- [ ] Request status updates (pending, approved, rejected)
- [ ] Email notifications with AWS SES
- [ ] Pagination for large datasets
- [ ] Search and filter functionality
- [ ] Request editing capabilities
- [ ] File uploads with S3
- [ ] Real-time updates with WebSockets (AppSync)
- [ ] Advanced analytics dashboard
- [ ] Export data to CSV/PDF
- [ ] More languages (French, Portuguese, etc.)
- [ ] Dark mode toggle
- [ ] Custom domain with Route 53
- [ ] CI/CD with GitHub Actions
- [ ] WAF for additional security
- [ ] CloudWatch dashboards and alarms

## 👤 Author

Renzo Quispe(renzoqc.p@gmail.com)