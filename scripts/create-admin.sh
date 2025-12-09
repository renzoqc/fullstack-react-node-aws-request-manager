#!/bin/bash

# Script to create an admin user in Cognito

set -e

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

print_message() {
    local color=$1
    local message=$2
    echo -e "${color}${message}${NC}"
}

print_message "$YELLOW" "🔐 Admin User Creation Script"
echo ""

# Get User Pool ID from CloudFormation
print_message "$YELLOW" "Retrieving User Pool ID from CloudFormation..."
USER_POOL_ID=$(aws cloudformation describe-stacks --stack-name RequestManagerStack --query 'Stacks[0].Outputs[?OutputKey==`UserPoolId`].OutputValue' --output text 2>/dev/null)

if [ -z "$USER_POOL_ID" ]; then
    print_message "$RED" "❌ Failed to retrieve User Pool ID. Make sure the stack is deployed."
    exit 1
fi

print_message "$GREEN" "✅ User Pool ID: $USER_POOL_ID"
echo ""

# Prompt for username
read -p "Enter username (default: admin): " USERNAME
USERNAME=${USERNAME:-admin}

# Prompt for email
read -p "Enter email address: " EMAIL

if [ -z "$EMAIL" ]; then
    print_message "$RED" "❌ Email is required"
    exit 1
fi

# Prompt for password
read -sp "Enter password (min 8 chars, must include uppercase, lowercase, number, and symbol): " PASSWORD
echo ""

if [ -z "$PASSWORD" ]; then
    print_message "$RED" "❌ Password is required"
    exit 1
fi

# Create user
print_message "$YELLOW" "Creating user..."

aws cognito-idp admin-create-user \
    --user-pool-id "$USER_POOL_ID" \
    --username "$USERNAME" \
    --user-attributes Name=email,Value="$EMAIL" Name=email_verified,Value=true \
    --message-action SUPPRESS

print_message "$GREEN" "✅ User created"
echo ""

# Set permanent password
print_message "$YELLOW" "Setting permanent password..."

aws cognito-idp admin-set-user-password \
    --user-pool-id "$USER_POOL_ID" \
    --username "$USERNAME" \
    --password "$PASSWORD" \
    --permanent

print_message "$GREEN" "✅ Password set"
echo ""

print_message "$GREEN" "═══════════════════════════════════════════════════════════"
print_message "$GREEN" "✅ Admin user created successfully!"
print_message "$GREEN" "═══════════════════════════════════════════════════════════"
echo ""
print_message "$YELLOW" "Login credentials:"
print_message "$NC" "  Username: $USERNAME"
print_message "$NC" "  Email: $EMAIL"
print_message "$NC" "  Password: [as entered]"
echo ""
print_message "$YELLOW" "You can now log in at:"
CLOUDFRONT_URL=$(aws cloudformation describe-stacks --stack-name RequestManagerStack --query 'Stacks[0].Outputs[?OutputKey==`CloudFrontUrl`].OutputValue' --output text 2>/dev/null)
print_message "$NC" "  $CLOUDFRONT_URL/admin/login"
echo ""

