.PHONY: help install deploy test clean destroy create-admin

help: ## Show this help message
	@echo 'Usage: make [target]'
	@echo ''
	@echo 'Available targets:'
	@awk 'BEGIN {FS = ":.*?## "} /^[a-zA-Z_-]+:.*?## / {printf "  %-15s %s\n", $$1, $$2}' $(MAKEFILE_LIST)

install: ## Install all dependencies
	@echo "📦 Installing dependencies..."
	@cd infrastructure && npm install
	@cd backend && npm install
	@cd frontend && npm install
	@echo "✅ All dependencies installed"

build: ## Build all components
	@echo "🔨 Building backend..."
	@cd backend && npm run build
	@echo "✅ Backend built"

deploy: ## Deploy the entire application to AWS
	@chmod +x scripts/deploy.sh
	@./scripts/deploy.sh

test: ## Test the API endpoints
	@chmod +x scripts/test-api.sh
	@./scripts/test-api.sh

create-admin: ## Create an admin user in Cognito
	@chmod +x scripts/create-admin.sh
	@./scripts/create-admin.sh

setup-recaptcha: ## Configure reCAPTCHA keys (one-time setup)
	@chmod +x setup-recaptcha.sh
	@./setup-recaptcha.sh

destroy: ## Destroy all AWS resources
	@chmod +x scripts/destroy.sh
	@./scripts/destroy.sh

clean: ## Clean build artifacts and node_modules
	@echo "🧹 Cleaning..."
	@rm -rf infrastructure/node_modules infrastructure/cdk.out infrastructure/dist
	@rm -rf backend/node_modules backend/dist
	@rm -rf frontend/node_modules frontend/build
	@echo "✅ Cleaned"

dev-frontend: ## Start frontend development server
	@cd frontend && npm start

logs-create: ## Tail logs for create-request Lambda function
	@aws logs tail /aws/lambda/request-manager-create --follow

logs-list: ## Tail logs for list-requests Lambda function
	@aws logs tail /aws/lambda/request-manager-list --follow

synth: ## Synthesize CloudFormation template
	@cd infrastructure && cdk synth

diff: ## Show infrastructure changes
	@cd infrastructure && cdk diff

validate: ## Validate CDK code
	@cd infrastructure && npm run build && cdk synth > /dev/null
	@echo "✅ CDK code is valid"

test-backend: ## Run backend tests
	@cd backend && npm test

test-frontend: ## Run frontend tests
	@cd frontend && npm test -- --watchAll=false

test-coverage: ## Run all tests with coverage
	@echo "Running backend tests..."
	@cd backend && npm run test:coverage
	@echo "Running frontend tests..."
	@cd frontend && npm run test:coverage
	@echo "✅ All tests completed"

test: test-backend test-frontend ## Run all tests

swagger: ## Open Swagger UI documentation
	@echo "Opening Swagger documentation..."
	@open docs/swagger-ui.html || xdg-open docs/swagger-ui.html || start docs/swagger-ui.html

