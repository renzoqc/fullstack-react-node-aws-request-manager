# Request Manager Backend

AWS Lambda functions for the Request Manager API with local development support.

## 📋 Overview

This backend implements two Lambda functions with comprehensive local development capabilities:

1. **create-request**: Creates a new request (public endpoint with reCAPTCHA)
2. **list-requests**: Lists all requests (protected endpoint)

## 🚀 Technology Stack

- Node.js 18
- TypeScript
- AWS Lambda
- AWS SDK v3
- DynamoDB
- Express.js
- Swagger UI
- Jest
- reCAPTCHA v3

## 📦 Prerequisites

- Node.js 18+
- npm or yarn
- AWS CLI configured (for production deployment)

## 🏃 Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Start Local Development Server

```bash
npm run dev
```

That's it! The server is now running at **http://localhost:3001**

### 3. Access Swagger UI

Open your browser and go to:

```
http://localhost:3001/api-docs
```

**What you can do in Swagger UI:**
- ✅ See all available endpoints
- ✅ View request/response schemas
- ✅ Test endpoints directly in the browser
- ✅ No need for Postman or cURL!

## 🎯 Available Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/health` | Health check | No |
| GET | `/api-docs` | Swagger UI | No |
| POST | `/requests` | Create request | No (reCAPTCHA) |
| GET | `/requests` | List requests | No* |

*In local mode, auth is automatically mocked for easy testing.

## 📂 Project Structure

```
backend/
├── src/
│   ├── handlers/                  # Lambda function handlers
│   │   ├── create-request.ts      # POST /requests
│   │   ├── create-request-mock.ts # Mock mode handler
│   │   ├── list-requests.ts       # GET /requests
│   │   ├── list-requests-mock.ts  # Mock mode handler
│   │   └── __tests__/             # Handler tests
│   ├── models/                    # Data models
│   │   ├── request.ts             # Request model & validation
│   │   └── __tests__/             # Model tests
│   ├── utils/                     # Utilities
│   │   ├── response.ts            # Response formatting
│   │   ├── recaptcha.ts           # reCAPTCHA verification
│   │   └── __tests__/             # Utility tests
│   ├── mock-db.ts                 # In-memory database for testing
│   └── local-server.ts            # Local development server
├── package.json
├── tsconfig.json
├── jest.config.js
└── README.md
```

## 🧪 Testing

### Run Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage

# View coverage report
open coverage/lcov-report/index.html
```

### Test Coverage

Coverage thresholds (enforced):
- ✅ Branches: 70%
- ✅ Functions: 70%
- ✅ Lines: 70%
- ✅ Statements: 70%

Current test files:
- `handlers/__tests__/create-request.test.ts` - Handler tests
- `handlers/__tests__/list-requests.test.ts` - Handler tests
- `models/__tests__/request.test.ts` - Validation tests
- `utils/__tests__/recaptcha.test.ts` - reCAPTCHA tests
- `utils/__tests__/response.test.ts` - Response tests

## 🔧 Development Commands

| Command | Description |
|---------|-------------|
| `npm run dev` | Start local server (manual restart) |
| `npm run dev:watch` | Start with auto-reload on changes |
| `npm run build` | Compile TypeScript to JavaScript |
| `npm start` | Run compiled JavaScript (production-like) |
| `npm test` | Run tests |
| `npm run test:watch` | Run tests in watch mode |
| `npm run test:coverage` | Run tests with coverage report |
| `npm run lint` | Lint TypeScript code |

## ⚙️ Configuration

### Environment Variables

Create a `.env` file in the `backend/` directory:

```env
# DynamoDB Configuration
DYNAMO_TABLE_NAME=RequestsTable-Local
USE_MOCK_DB=true

# reCAPTCHA Configuration
RECAPTCHA_SECRET_KEY=secret-key
RECAPTCHA_MIN_SCORE=0.5

# Server Configuration
PORT=3001

# AWS Configuration (when USE_MOCK_DB=false)
AWS_REGION=us-west-2
AWS_ENDPOINT=  # Optional: for DynamoDB Local
```

### Configuration Options

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `DYNAMO_TABLE_NAME` | Yes | - | DynamoDB table name |
| `USE_MOCK_DB` | No | true | Use in-memory mock database |
| `RECAPTCHA_SECRET_KEY` | Yes | - | Google reCAPTCHA v3 secret key |
| `RECAPTCHA_MIN_SCORE` | No | 0.5 | Minimum acceptable reCAPTCHA score |
| `PORT` | No | 3001 | Local server port |
| `AWS_REGION` | No | - | AWS region (for real DynamoDB) |
| `AWS_ENDPOINT` | No | - | DynamoDB endpoint (for local DynamoDB) |


## 📖 Using Swagger UI

### Accessing Swagger UI

1. Start the dev server: `npm run dev`
2. Open browser: http://localhost:3001/api-docs
3. Explore and test endpoints interactively

### Testing POST /requests

1. Click on **"POST /requests"**
2. Click **"Try it out"**
3. Edit the JSON body:
   ```json
   {
     "nombre": "Juan Pérez",
     "email": "juan@example.com",
     "monto": 5000,
     "tipo": "Préstamo Personal",
     "comentarios": "Test request",
     "recaptchaToken": "test-token"
   }
   ```
4. Click **"Execute"**
5. See the response!

### Testing GET /requests

1. Click on **"GET /requests"**
2. Click **"Try it out"**
3. Click **"Execute"**
4. View all requests (authentication is mocked in local mode)

### Authentication in Swagger UI

For protected endpoints (when testing production-like behavior):

1. Click the **"Authorize"** button
2. Enter: `Bearer your-jwt-token`
3. Click **"Authorize"**
4. Now protected endpoints will include the auth token

## 🔌 Lambda Functions

### create-request

**Trigger:** API Gateway POST `/requests`

**Environment Variables:**
- `DYNAMO_TABLE_NAME`: DynamoDB table name
- `RECAPTCHA_SECRET_KEY`: reCAPTCHA secret key
- `RECAPTCHA_MIN_SCORE`: Minimum score threshold (default: 0.5)

**Functionality:**
1. Validates reCAPTCHA token
2. Validates request body
3. Generates unique ID (UUID v4)
4. Adds timestamp
5. Writes to DynamoDB
6. Returns created request

**Input:**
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

**Output:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "nombre": "string",
    "email": "string",
    "monto": 0,
    "tipo": "string",
    "comentarios": "string",
    "fechaCreacion": "2024-01-01T00:00:00Z"
  }
}
```

### list-requests

**Trigger:** API Gateway GET `/requests`

**Authorization:** Cognito JWT token required (mocked in local mode)

**Environment Variables:**
- `DYNAMO_TABLE_NAME`: DynamoDB table name

**Functionality:**
1. Verifies JWT token (in production via API Gateway)
2. Scans DynamoDB table
3. Sorts by creation date (newest first)
4. Returns all requests

**Output:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "nombre": "string",
      "email": "string",
      "monto": 0,
      "tipo": "string",
      "comentarios": "string",
      "fechaCreacion": "2024-01-01T00:00:00Z"
    }
  ]
}
```

## 📊 Data Model

### Request Interface

```typescript
interface Request {
  id: string;              // UUID v4
  nombre: string;          // Full name (required)
  email: string;           // Email address (required, validated)
  monto: number;           // Amount in USD (required, positive)
  tipo: string;            // Request type (required)
  comentarios: string;     // Comments (optional)
  fechaCreacion: string;   // ISO 8601 timestamp
}
```

### Validation Rules

The `create-request` function validates:

- **nombre**: Required, non-empty string
- **email**: Required, valid email format
- **monto**: Required, positive number
- **tipo**: Required, non-empty string
- **comentarios**: Optional string
- **recaptchaToken**: Required, validated with Google

## ❌ Error Handling

All Lambda functions return standardized error responses:

```json
{
  "success": false,
  "message": "Error message",
  "errors": ["Validation error 1", "Validation error 2"]
}
```

**HTTP Status Codes:**
- `200`: Success (GET)
- `201`: Created (POST)
- `400`: Bad Request (validation error)
- `401`: Unauthorized
- `500`: Internal Server Error

## 🔒 Security

### reCAPTCHA v3

- Verifies token on every POST request
- Configurable score threshold (default: 0.5)
- Protects against bots and spam
- See [RECAPTCHA_SETUP.md](../docs/RECAPTCHA_SETUP.md) for setup

### Input Validation

- All inputs validated before processing
- Type checking with TypeScript
- Email format validation
- Positive number validation
- Detailed error messages

### Least Privilege IAM

Production Lambda functions have minimal permissions:

**create-request:**
```json
{
  "Effect": "Allow",
  "Action": ["dynamodb:PutItem"],
  "Resource": "arn:aws:dynamodb:*:*:table/RequestsTable"
}
```

**list-requests:**
```json
{
  "Effect": "Allow",
  "Action": ["dynamodb:Scan"],
  "Resource": "arn:aws:dynamodb:*:*:table/RequestsTable"
}
```

## 📈 Performance

### Memory

Both functions use 256 MB memory:
- Fast execution
- Low cost
- Good balance

### Timeout

Functions have a 10-second timeout:
- Sufficient for database operations
- Response formatting
- Error handling

### Cold Start

First invocation may take 1-2 seconds:
- Package initialization
- SDK loading
- DynamoDB connection

Subsequent invocations: 100-300ms

### Optimization Tips

1. Use Lambda Layers for dependencies
2. Enable SnapStart for faster cold starts
3. Increase memory if needed
4. Use Provisioned Concurrency for consistent performance

## 🔍 Monitoring

### CloudWatch Logs

View logs in real-time:

```bash
# Create request logs
aws logs tail /aws/lambda/request-manager-create --follow

# List requests logs
aws logs tail /aws/lambda/request-manager-list --follow
```

### CloudWatch Metrics

Monitor:
- Invocation count
- Duration
- Error count
- Throttles
- Concurrent executions

### Local Development Logs

Console logs show:
- Request details
- Validation results
- Database operations
- reCAPTCHA scores
- Response times

## 🚢 Deployment

### To AWS (Production)

Functions are deployed via AWS CDK:

```bash
# From project root
cd infrastructure
cdk deploy

# Or use the automated script
make deploy
```

### Local Testing

Test functions locally without deployment:

```bash
# Start local server
npm run dev

# Access Swagger UI
open http://localhost:3001/api-docs

# Or use cURL
curl http://localhost:3001/requests
```

## 🐛 Troubleshooting

### Server Won't Start

**Issue:** Port already in use

```
Error: listen EADDRINUSE: address already in use :::3001
```

**Solution:** Change port in `.env`:

```env
PORT=3002
```

### DynamoDB Connection Error

**Issue:** Cannot connect to DynamoDB

```
ResourceNotFoundException: Requested resource not found
```

**Solutions:**
1. Switch to mock mode: `USE_MOCK_DB=true`
2. Check `DYNAMO_TABLE_NAME` in `.env`
3. Verify AWS credentials: `aws sts get-caller-identity`
4. Ensure DynamoDB Local is running (if using local DB)

### reCAPTCHA Verification Failing

**Issue:** reCAPTCHA token validation fails

**Solutions:**
1. Get valid secret key from https://www.google.com/recaptcha/admin
2. For local testing, use test key (provided in .env.example)
3. Check CloudWatch logs for detailed error messages

### TypeScript Compilation Errors

**Issue:** TypeScript errors prevent server from starting

**Solution:** Fix TypeScript errors or compile first:

```bash
npm run build
npm start
```

### Tests Failing

**Issue:** Tests fail to run or pass

**Solutions:**
```bash
# Clear Jest cache
npm test -- --clearCache

# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install

# Run tests with verbose output
npm test -- --verbose
```