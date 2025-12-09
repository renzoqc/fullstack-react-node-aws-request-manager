#!/bin/bash

# Deployment script for Request Manager application
# This script deploys the entire stack to AWS

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Helper function to print colored output
print_message() {
    local color=$1
    local message=$2
    echo -e "${color}${message}${NC}"
}

print_message "$BLUE" "🚀 Starting deployment of Request Manager..."
echo ""

# Check if required tools are installed
print_message "$YELLOW" "🔍 Checking prerequisites..."

if ! command -v node &> /dev/null; then
    print_message "$RED" "❌ Node.js is not installed. Please install Node.js 18+ and try again."
    exit 1
fi

if ! command -v npm &> /dev/null; then
    print_message "$RED" "❌ npm is not installed. Please install npm and try again."
    exit 1
fi

if ! command -v aws &> /dev/null; then
    print_message "$RED" "❌ AWS CLI is not installed. Please install AWS CLI and try again."
    exit 1
fi

if ! command -v cdk &> /dev/null; then
    print_message "$RED" "❌ AWS CDK is not installed. Please run: npm install -g aws-cdk"
    exit 1
fi

print_message "$GREEN" "✅ All prerequisites are installed"
echo ""

# Get project root directory
PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$PROJECT_ROOT"

# Install dependencies if needed
print_message "$YELLOW" "📦 Installing dependencies..."

if [ ! -d "infrastructure/node_modules" ]; then
    print_message "$YELLOW" "Installing infrastructure dependencies..."
    cd infrastructure
    npm install
    cd ..
fi

if [ ! -d "backend/node_modules" ]; then
    print_message "$YELLOW" "Installing backend dependencies..."
    cd backend
    npm install
    cd ..
fi

if [ ! -d "frontend/node_modules" ]; then
    print_message "$YELLOW" "Installing frontend dependencies..."
    cd frontend
    npm install
    cd ..
fi

print_message "$GREEN" "✅ Dependencies installed"
echo ""

# Build backend
print_message "$YELLOW" "🔨 Building backend..."
cd backend
npm run build
cd ..
print_message "$GREEN" "✅ Backend built successfully"
echo ""

# Deploy infrastructure
print_message "$YELLOW" "🏗️  Deploying infrastructure to AWS..."
cd infrastructure

# Check if this is the first deployment
if ! aws cloudformation describe-stacks --stack-name RequestManagerStack &> /dev/null; then
    print_message "$YELLOW" "📋 This appears to be the first deployment. Checking CDK bootstrap..."
    
    # Try to describe the CDK toolkit stack
    if ! aws cloudformation describe-stacks --stack-name CDKToolkit &> /dev/null; then
        print_message "$YELLOW" "🔧 CDK not bootstrapped. Bootstrapping now..."
        cdk bootstrap
    fi
fi

# Check if RECAPTCHA_SECRET_KEY is set
if [ -z "$RECAPTCHA_SECRET_KEY" ]; then
    print_message "$YELLOW" "⚠️  Warning: RECAPTCHA_SECRET_KEY environment variable not set."
    print_message "$YELLOW" "The application will deploy but reCAPTCHA verification will fail."
    print_message "$YELLOW" "Set it with: export RECAPTCHA_SECRET_KEY='your_secret_key'"
    echo ""
fi

cdk deploy --require-approval never
cd ..

print_message "$GREEN" "✅ Infrastructure deployed successfully"
echo ""

# Get stack outputs
print_message "$YELLOW" "📋 Retrieving stack outputs..."

API_URL=$(aws cloudformation describe-stacks --stack-name RequestManagerStack --query 'Stacks[0].Outputs[?OutputKey==`ApiUrl`].OutputValue' --output text 2>/dev/null || echo "")
USER_POOL_ID=$(aws cloudformation describe-stacks --stack-name RequestManagerStack --query 'Stacks[0].Outputs[?OutputKey==`UserPoolId`].OutputValue' --output text 2>/dev/null || echo "")
CLIENT_ID=$(aws cloudformation describe-stacks --stack-name RequestManagerStack --query 'Stacks[0].Outputs[?OutputKey==`UserPoolClientId`].OutputValue' --output text 2>/dev/null || echo "")
BUCKET_NAME=$(aws cloudformation describe-stacks --stack-name RequestManagerStack --query 'Stacks[0].Outputs[?OutputKey==`FrontendBucketName`].OutputValue' --output text 2>/dev/null || echo "")
DISTRIBUTION_ID=$(aws cloudformation describe-stacks --stack-name RequestManagerStack --query 'Stacks[0].Outputs[?OutputKey==`CloudFrontDistributionId`].OutputValue' --output text 2>/dev/null || echo "")
CLOUDFRONT_URL=$(aws cloudformation describe-stacks --stack-name RequestManagerStack --query 'Stacks[0].Outputs[?OutputKey==`CloudFrontUrl`].OutputValue' --output text 2>/dev/null || echo "")
REGION=$(aws cloudformation describe-stacks --stack-name RequestManagerStack --query 'Stacks[0].Outputs[?OutputKey==`Region`].OutputValue' --output text 2>/dev/null || echo "us-east-1")

if [ -z "$API_URL" ]; then
    print_message "$RED" "❌ Failed to retrieve stack outputs. Check CloudFormation stack status."
    exit 1
fi

print_message "$GREEN" "✅ Stack outputs retrieved"
echo ""

# Configure frontend
print_message "$YELLOW" "⚙️  Configuring frontend..."
cd frontend

# Check if .env exists and preserve RECAPTCHA_SITE_KEY
EXISTING_RECAPTCHA_SITE_KEY=""
if [ -f ".env" ]; then
    print_message "$YELLOW" "   Found existing .env file, preserving reCAPTCHA site key..."
    EXISTING_RECAPTCHA_SITE_KEY=$(grep "REACT_APP_RECAPTCHA_SITE_KEY=" .env 2>/dev/null | cut -d'=' -f2- || echo "")
fi

# Use existing site key if found, otherwise use environment variable
FINAL_RECAPTCHA_SITE_KEY="${EXISTING_RECAPTCHA_SITE_KEY:-${RECAPTCHA_SITE_KEY:-}}"

cat > .env << EOF
REACT_APP_API_URL=$API_URL
REACT_APP_COGNITO_USER_POOL_ID=$USER_POOL_ID
REACT_APP_COGNITO_CLIENT_ID=$CLIENT_ID
REACT_APP_AWS_REGION=$REGION
REACT_APP_RECAPTCHA_SITE_KEY=$FINAL_RECAPTCHA_SITE_KEY
EOF

if [ -n "$FINAL_RECAPTCHA_SITE_KEY" ]; then
    print_message "$GREEN" "   ✅ reCAPTCHA site key preserved from existing .env"
elif [ -n "$RECAPTCHA_SITE_KEY" ]; then
    print_message "$GREEN" "   ✅ reCAPTCHA site key set from environment variable"
else
    print_message "$YELLOW" "   ⚠️  No reCAPTCHA site key found (form protection may not work)"
fi

print_message "$GREEN" "✅ Frontend configured"
echo ""

# Build frontend
print_message "$YELLOW" "🔨 Building frontend..."
npm run build

if [ ! -d "build" ]; then
    print_message "$RED" "❌ Frontend build failed. Check the build output above."
    exit 1
fi

print_message "$GREEN" "✅ Frontend built successfully"
echo ""

# Deploy frontend to S3
print_message "$YELLOW" "📤 Uploading frontend to S3..."
aws s3 sync build/ s3://$BUCKET_NAME --delete
print_message "$GREEN" "✅ Frontend uploaded to S3"
echo ""

# CloudFront permissions are now handled by CDK (via OAI)
# The CDK stack automatically:
# - Creates Origin Access Identity
# - Grants OAI read permissions to S3 bucket
# - Configures CloudFront to use OAI
print_message "$GREEN" "✅ CloudFront permissions managed by CDK (Origin Access Identity)"
echo ""

# Invalidate CloudFront cache
print_message "$YELLOW" "🔄 Invalidating CloudFront cache..."
INVALIDATION_ID=$(aws cloudfront create-invalidation --distribution-id $DISTRIBUTION_ID --paths "/*" --query 'Invalidation.Id' --output text)
print_message "$GREEN" "✅ CloudFront invalidation created (ID: $INVALIDATION_ID)"
echo ""

# Wait for CloudFront to start processing and test
print_message "$YELLOW" "⏰ Waiting for CloudFront to process changes (30 seconds)..."
sleep 30

# Test CloudFront access
print_message "$YELLOW" "🧪 Testing CloudFront access..."
HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" "$CLOUDFRONT_URL" 2>/dev/null || echo "000")

if [ "$HTTP_CODE" = "200" ]; then
    print_message "$GREEN" "✅ CloudFront is responding correctly (HTTP 200)"
elif [ "$HTTP_CODE" = "403" ]; then
    print_message "$YELLOW" "⚠️  CloudFront returning 403 - May need more time to propagate"
    print_message "$YELLOW" "   Wait 2-3 more minutes and try accessing the URL"
else
    print_message "$YELLOW" "⚠️  CloudFront returned HTTP $HTTP_CODE"
    print_message "$YELLOW" "   This may be normal during initial deployment"
fi
echo ""

cd ..

# Print summary
print_message "$GREEN" "═══════════════════════════════════════════════════════════"
print_message "$GREEN" "✅ Deployment completed successfully!"
print_message "$GREEN" "═══════════════════════════════════════════════════════════"
echo ""
print_message "$BLUE" "📊 Deployment Summary:"
echo ""
print_message "$YELLOW" "🌐 Application URL:"
print_message "$NC" "   $CLOUDFRONT_URL"
echo ""
print_message "$YELLOW" "🔗 API URL:"
print_message "$NC" "   $API_URL"
echo ""
print_message "$YELLOW" "👤 User Pool ID:"
print_message "$NC" "   $USER_POOL_ID"
echo ""
print_message "$YELLOW" "🔑 User Pool Client ID:"
print_message "$NC" "   $CLIENT_ID"
echo ""
print_message "$YELLOW" "📦 S3 Bucket:"
print_message "$NC" "   $BUCKET_NAME"
echo ""
print_message "$YELLOW" "☁️  CloudFront Distribution:"
print_message "$NC" "   $DISTRIBUTION_ID"
echo ""
print_message "$BLUE" "═══════════════════════════════════════════════════════════"
echo ""
print_message "$YELLOW" "📝 Next Steps:"
echo ""
print_message "$NC" "1. Create an admin user:"
print_message "$NC" "   aws cognito-idp admin-create-user \\"
print_message "$NC" "     --user-pool-id $USER_POOL_ID \\"
print_message "$NC" "     --username admin \\"
print_message "$NC" "     --user-attributes Name=email,Value=admin@example.com \\"
print_message "$NC" "     --temporary-password TempPass123!"
echo ""
print_message "$NC" "2. Set permanent password:"
print_message "$NC" "   aws cognito-idp admin-set-user-password \\"
print_message "$NC" "     --user-pool-id $USER_POOL_ID \\"
print_message "$NC" "     --username admin \\"
print_message "$NC" "     --password YourSecurePassword123! \\"
print_message "$NC" "     --permanent"
echo ""
print_message "$NC" "3. Configure reCAPTCHA (if not done):"
print_message "$NC" "   - Get keys from: https://www.google.com/recaptcha/admin"
print_message "$NC" "   - Update frontend/.env: REACT_APP_RECAPTCHA_SITE_KEY=your_key"
print_message "$NC" "   - Rebuild: cd frontend && npm run build"
print_message "$NC" "   - Redeploy: aws s3 sync build/ s3://$BUCKET_NAME --delete"
print_message "$NC" "   - See docs/RECAPTCHA_SETUP.md for details"
echo ""
print_message "$NC" "4. Access your application:"
print_message "$NC" "   $CLOUDFRONT_URL"
echo ""
print_message "$YELLOW" "⏰ Note: CloudFront may take 2-5 minutes to fully propagate."
print_message "$YELLOW" "   If you get 403, wait a few minutes and refresh."
echo ""
print_message "$GREEN" "═══════════════════════════════════════════════════════════"

