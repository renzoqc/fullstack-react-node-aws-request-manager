#!/bin/bash

# Script to destroy all AWS resources

set -e

# Colors for output
RED='\033[0;31m'
YELLOW='\033[1;33m'
GREEN='\033[0;32m'
NC='\033[0m'

print_message() {
    local color=$1
    local message=$2
    echo -e "${color}${message}${NC}"
}

print_message "$RED" "⚠️  WARNING: This will destroy all AWS resources!"
print_message "$YELLOW" "This includes:"
echo "  - Lambda functions"
echo "  - API Gateway"
echo "  - DynamoDB table (ALL DATA WILL BE LOST)"
echo "  - Cognito User Pool"
echo "  - S3 bucket and all files"
echo "  - CloudFront distribution"
echo "  - All IAM roles and policies"
echo ""

read -p "Are you sure you want to continue? (type 'yes' to confirm): " CONFIRMATION

if [ "$CONFIRMATION" != "yes" ]; then
    print_message "$GREEN" "Aborted. No resources were deleted."
    exit 0
fi

print_message "$YELLOW" "🗑️  Starting resource cleanup..."
echo ""

# Get project root
PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$PROJECT_ROOT/infrastructure"

# Destroy stack
print_message "$YELLOW" "Destroying CloudFormation stack..."
cdk destroy --force

print_message "$GREEN" "✅ All resources have been deleted"
echo ""
print_message "$YELLOW" "Note: It may take several minutes for CloudFront distribution to be fully deleted."

