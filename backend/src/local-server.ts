import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.join(__dirname, '../.env') });

console.log('=== Environment Variables Loaded ===');
console.log('AWS_REGION:', process.env.AWS_REGION);
console.log('DYNAMO_TABLE_NAME:', process.env.DYNAMO_TABLE_NAME);
console.log('USE_MOCK_DB:', process.env.USE_MOCK_DB);
console.log('====================================\n');

import express, { Request, Response } from 'express';
import cors from 'cors';
import swaggerUi from 'swagger-ui-express';
import YAML from 'yamljs';
import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { handler as createRequestHandler } from './handlers/create-request';
import { handler as listRequestsHandler } from './handlers/list-requests';
import { handler as createRequestMockHandler } from './handlers/create-request-mock';
import { handler as listRequestsMockHandler } from './handlers/list-requests-mock';
import { seedMockData } from './mock-db';

const USE_MOCK_DB = process.env.USE_MOCK_DB === 'true';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

const swaggerDocument = YAML.load(path.join(__dirname, '../../docs/swagger.yaml'));

swaggerDocument.servers = [
  {
    url: `http://localhost:${PORT}`,
    description: 'Local development server'
  },
  ...swaggerDocument.servers.filter((s: any) => s.description !== 'Local development server')
];

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument, {
  customCss: '.swagger-ui .topbar { display: none }',
  customSiteTitle: 'Request Manager API Docs',
  swaggerOptions: {
    persistAuthorization: true,
  }
}));

/**
 * Converts an Express request to an API Gateway event
 */
function expressToLambdaEvent(req: Request): APIGatewayProxyEvent {  
  const mockClaims = {
    'cognito:username': 'local-dev-user',
    email: 'dev@localhost.com',
    sub: 'local-dev-uuid',
    name: 'Local Dev User'
  };

  return {
    httpMethod: req.method,
    path: req.path,
    pathParameters: req.params,
    queryStringParameters: req.query as { [key: string]: string },
    headers: req.headers as { [key: string]: string },
    body: req.body ? JSON.stringify(req.body) : null,
    isBase64Encoded: false,
    requestContext: {
      authorizer: {
        claims: mockClaims
      }
    } as any,
  } as APIGatewayProxyEvent;
}

/**
 * Converts Lambda response to Express response
 */
function lambdaToExpressResponse(lambdaResult: APIGatewayProxyResult, res: Response) {  
  if (lambdaResult.headers) {
    Object.entries(lambdaResult.headers).forEach(([key, value]) => {
      res.setHeader(key, value as string);
    });
  }

  let body = lambdaResult.body;
  try {
    body = JSON.parse(lambdaResult.body);
  } catch (e) {
  }

  res.status(lambdaResult.statusCode).send(body);
}

/**
* Wrapper to convert Lambda handler to Express handler
 */
function lambdaHandlerWrapper(handler: (event: APIGatewayProxyEvent) => Promise<APIGatewayProxyResult>) {
  return async (req: Request, res: Response) => {
    try {
      const event = expressToLambdaEvent(req);
      console.log(`[${req.method}] ${req.path}`);
      console.log('Request body:', req.body);
      
      const result = await handler(event);
      lambdaToExpressResponse(result, res);
    } catch (error) {
      console.error('Error handling request:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  };
}

// ============================================
// Routes
// ============================================

// Health check
app.get('/health', (req: Request, res: Response) => {
  res.json({
    success: true,
    message: 'Server is running',
    timestamp: new Date().toISOString(),
    environment: {
      DYNAMO_TABLE_NAME: process.env.DYNAMO_TABLE_NAME || 'Not set',
      RECAPTCHA_CONFIGURED: !!process.env.RECAPTCHA_SECRET_KEY,
      PORT: PORT
    }
  });
});

// Redirect root to Swagger UI
app.get('/', (req: Request, res: Response) => {
  res.redirect('/api-docs');
});

// API Routes - Use mock handlers if USE_MOCK_DB is enabled
app.post('/requests', lambdaHandlerWrapper(
  USE_MOCK_DB ? createRequestMockHandler : createRequestHandler
));
app.get('/requests', lambdaHandlerWrapper(
  USE_MOCK_DB ? listRequestsMockHandler : listRequestsHandler
));

// 404 handler
app.use((req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    message: 'Endpoint not found',
    path: req.path
  });
});

// Start server
app.listen(PORT, () => {
  console.log('🚀 Server is running!');
  console.log(`📝 Swagger UI: http://localhost:${PORT}/api-docs`);
  console.log(`🔍 Health check: http://localhost:${PORT}/health`);
  console.log(`📊 API endpoints:`);
  console.log(`   POST http://localhost:${PORT}/requests`);
  console.log(`   GET  http://localhost:${PORT}/requests`);
  console.log('\n⚙️  Environment:');
  console.log(`   DYNAMO_TABLE_NAME: ${process.env.DYNAMO_TABLE_NAME || '⚠️  Not set'}`);
  console.log(`   RECAPTCHA_SECRET_KEY: ${process.env.RECAPTCHA_SECRET_KEY ? '✓ Set' : '⚠️  Not set'}`);
  console.log(`   RECAPTCHA_MIN_SCORE: ${process.env.RECAPTCHA_MIN_SCORE || '0.5 (default)'}`);
  console.log(`   USE_MOCK_DB: ${USE_MOCK_DB ? '✓ Enabled (in-memory database)' : '✗ Disabled (using DynamoDB)'}`);
  
  if (USE_MOCK_DB) {
    console.log('\n🎭 MOCK MODE ENABLED');
    console.log('   Using in-memory database for testing');
    console.log('   Seeding test data...');
    seedMockData();
    console.log('   ✓ Ready to test without DynamoDB!');
  }
  
  console.log('\n💡 Tip: Set USE_MOCK_DB=true in .env to test without DynamoDB');
});

export default app;

