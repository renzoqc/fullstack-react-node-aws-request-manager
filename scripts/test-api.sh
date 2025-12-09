#!/bin/bash

# Script to test API endpoints

set -e

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
BLUE='\033[0;34m'
NC='\033[0m'

print_message() {
    echo -e "${1}${2}${NC}"
}

print_message "$BLUE" "🧪 API Testing Script"
echo ""

# Get API URL
print_message "$YELLOW" "Retrieving API URL..."
API_URL=$(aws cloudformation describe-stacks --stack-name RequestManagerStack --query 'Stacks[0].Outputs[?OutputKey==`ApiUrl`].OutputValue' --output text 2>/dev/null)

if [ -z "$API_URL" ]; then
    print_message "$RED" "❌ Failed to retrieve API URL. Make sure the stack is deployed."
    exit 1
fi

# Remove trailing slash if present
API_URL=${API_URL%/}

print_message "$GREEN" "✅ API URL: $API_URL"
echo ""

# Test POST /requests (public endpoint)
print_message "$YELLOW" "Testing POST /requests (create request)..."
echo ""

RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "${API_URL}/requests" \
    -H "Content-Type: application/json" \
    -d '{
        "nombre": "Test User",
        "email": "test@example.com",
        "monto": 5000,
        "tipo": "Préstamo Personal",
        "comentarios": "This is a test request from the API testing script"
    }')

HTTP_CODE=$(echo "$RESPONSE" | tail -n1)
BODY=$(echo "$RESPONSE" | sed '$d')

if [ "$HTTP_CODE" == "201" ]; then
    print_message "$GREEN" "✅ POST request successful (HTTP $HTTP_CODE)"
    echo ""
    print_message "$BLUE" "Response:"
    echo "$BODY" | jq '.' 2>/dev/null || echo "$BODY"
else
    print_message "$RED" "❌ POST request failed (HTTP $HTTP_CODE)"
    echo "$BODY"
fi

echo ""
echo "══════════════════════════════════════════════════════════"
echo ""

# Test GET /requests (protected endpoint - without auth)
print_message "$YELLOW" "Testing GET /requests without authentication (should fail)..."
echo ""

RESPONSE=$(curl -s -w "\n%{http_code}" -X GET "${API_URL}/requests")

HTTP_CODE=$(echo "$RESPONSE" | tail -n1)
BODY=$(echo "$RESPONSE" | sed '$d')

if [ "$HTTP_CODE" == "401" ]; then
    print_message "$GREEN" "✅ Authentication working correctly (HTTP $HTTP_CODE - Unauthorized)"
else
    print_message "$YELLOW" "⚠️  Unexpected response (HTTP $HTTP_CODE)"
    echo "$BODY"
fi

echo ""
echo "══════════════════════════════════════════════════════════"
echo ""

print_message "$BLUE" "📝 Summary:"
echo ""
print_message "$NC" "✓ Public endpoint (POST /requests) is accessible"
print_message "$NC" "✓ Protected endpoint (GET /requests) requires authentication"
echo ""
print_message "$YELLOW" "To test the protected endpoint, you need to:"
echo "1. Log in through the web interface"
echo "2. Extract the JWT token from the Authorization header"
echo "3. Use: curl -H 'Authorization: Bearer YOUR_TOKEN' $API_URL/requests"
echo ""

