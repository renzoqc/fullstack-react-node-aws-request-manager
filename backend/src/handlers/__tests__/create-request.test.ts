import { APIGatewayProxyEvent } from 'aws-lambda';
import { handler } from '../create-request';
import * as recaptcha from '../../utils/recaptcha';

// Mock dependencies
jest.mock('../../utils/recaptcha');
jest.mock('@aws-sdk/lib-dynamodb', () => ({
  DynamoDBDocumentClient: {
    from: jest.fn(() => ({
      send: jest.fn().mockResolvedValue({}),
    })),
  },
  PutCommand: jest.fn(),
}));
jest.mock('@aws-sdk/client-dynamodb', () => ({
  DynamoDBClient: jest.fn(),
}));

// Set environment variables
process.env.DYNAMO_TABLE_NAME = 'TestTable';
process.env.RECAPTCHA_SECRET_KEY = 'test-secret';
process.env.RECAPTCHA_MIN_SCORE = '0.5';

describe('Create Request Handler', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  const createEvent = (body: any): APIGatewayProxyEvent => ({
    body: JSON.stringify(body),
    headers: {},
    multiValueHeaders: {},
    httpMethod: 'POST',
    isBase64Encoded: false,
    path: '/requests',
    pathParameters: null,
    queryStringParameters: null,
    multiValueQueryStringParameters: null,
    stageVariables: null,
    requestContext: {} as any,
    resource: '',
  });

  it('should create a request successfully', async () => {
    (recaptcha.verifyRecaptcha as jest.Mock).mockResolvedValueOnce({
      valid: true,
      score: 0.9,
    });

    const event = createEvent({
      nombre: 'Juan Pérez',
      email: 'juan@example.com',
      monto: 5000,
      tipo: 'Préstamo Personal',
      comentarios: 'Test',
      recaptchaToken: 'test-token',
    });

    const response = await handler(event);

    expect(response.statusCode).toBe(201);
    
    const body = JSON.parse(response.body);
    expect(body.success).toBe(true);
    expect(body.data).toHaveProperty('id');
    expect(body.data.nombre).toBe('Juan Pérez');
    expect(body.data.email).toBe('juan@example.com');
  });

  it('should fail when reCAPTCHA token is missing', async () => {
    const event = createEvent({
      nombre: 'Juan Pérez',
      email: 'juan@example.com',
      monto: 5000,
      tipo: 'Préstamo Personal',
    });

    const response = await handler(event);

    expect(response.statusCode).toBe(400);
    
    const body = JSON.parse(response.body);
    expect(body.success).toBe(false);
    expect(body.message).toContain('reCAPTCHA token');
  });

  it('should fail when reCAPTCHA verification fails', async () => {
    (recaptcha.verifyRecaptcha as jest.Mock).mockResolvedValueOnce({
      valid: false,
      error: 'Low score',
    });

    const event = createEvent({
      nombre: 'Juan Pérez',
      email: 'juan@example.com',
      monto: 5000,
      tipo: 'Préstamo Personal',
      recaptchaToken: 'test-token',
    });

    const response = await handler(event);

    expect(response.statusCode).toBe(400);
    
    const body = JSON.parse(response.body);
    expect(body.success).toBe(false);
    expect(body.message).toContain('reCAPTCHA verification failed');
  });

  it('should fail validation for invalid input', async () => {
    (recaptcha.verifyRecaptcha as jest.Mock).mockResolvedValueOnce({
      valid: true,
      score: 0.9,
    });

    const event = createEvent({
      nombre: '',
      email: 'invalid-email',
      monto: -100,
      tipo: '',
      recaptchaToken: 'test-token',
    });

    const response = await handler(event);

    expect(response.statusCode).toBe(400);
    
    const body = JSON.parse(response.body);
    expect(body.success).toBe(false);
    expect(body.message).toBe('Validation failed');
    expect(body.errors).toBeDefined();
    expect(body.errors.length).toBeGreaterThan(0);
  });

  it('should fail when request body is missing', async () => {
    const event = createEvent(null);
    event.body = null;

    const response = await handler(event);

    expect(response.statusCode).toBe(400);
    
    const body = JSON.parse(response.body);
    expect(body.message).toBe('Request body is required');
  });

  it('should fail when JSON is invalid', async () => {
    const event = createEvent({});
    event.body = 'invalid json{';

    const response = await handler(event);

    expect(response.statusCode).toBe(400);
    
    const body = JSON.parse(response.body);
    expect(body.message).toBe('Invalid JSON in request body');
  });
});

