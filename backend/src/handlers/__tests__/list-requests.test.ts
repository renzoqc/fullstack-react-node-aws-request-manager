import { APIGatewayProxyEvent } from 'aws-lambda';
import { handler } from '../list-requests';

// Mock DynamoDB
jest.mock('@aws-sdk/lib-dynamodb', () => ({
  DynamoDBDocumentClient: {
    from: jest.fn(() => ({
      send: jest.fn().mockResolvedValue({
        Items: [
          {
            id: '1',
            nombre: 'Juan Pérez',
            email: 'juan@example.com',
            monto: 5000,
            tipo: 'Préstamo Personal',
            comentarios: 'Test 1',
            fechaCreacion: '2024-01-02T00:00:00Z',
          },
          {
            id: '2',
            nombre: 'María García',
            email: 'maria@example.com',
            monto: 10000,
            tipo: 'Préstamo Hipotecario',
            comentarios: 'Test 2',
            fechaCreacion: '2024-01-01T00:00:00Z',
          },
        ],
      }),
    })),
  },
  ScanCommand: jest.fn(),
}));
jest.mock('@aws-sdk/client-dynamodb', () => ({
  DynamoDBClient: jest.fn(),
}));

process.env.DYNAMO_TABLE_NAME = 'TestTable';

describe('List Requests Handler', () => {
  const createEvent = (): APIGatewayProxyEvent => ({
    body: null,
    headers: {
      Authorization: 'Bearer test-token',
    },
    multiValueHeaders: {},
    httpMethod: 'GET',
    isBase64Encoded: false,
    path: '/requests',
    pathParameters: null,
    queryStringParameters: null,
    multiValueQueryStringParameters: null,
    stageVariables: null,
    requestContext: {
      authorizer: {
        claims: {
          'cognito:username': 'admin',
          email: 'admin@example.com',
        },
      },
    } as any,
    resource: '',
  });

  it('should list all requests successfully', async () => {
    const event = createEvent();
    const response = await handler(event);

    expect(response.statusCode).toBe(200);
    
    const body = JSON.parse(response.body);
    expect(body.success).toBe(true);
    expect(body.data).toHaveLength(2);
    expect(body.data[0].id).toBe('1'); // Sorted by date, newest first
  });

  it('should sort requests by date (newest first)', async () => {
    const event = createEvent();
    const response = await handler(event);

    const body = JSON.parse(response.body);
    const dates = body.data.map((r: any) => new Date(r.fechaCreacion).getTime());
    
    for (let i = 1; i < dates.length; i++) {
      expect(dates[i-1]).toBeGreaterThanOrEqual(dates[i]);
    }
  });

  it('should fail when user is not authenticated', async () => {
    const event = createEvent();
    delete event.requestContext.authorizer;

    const response = await handler(event);

    expect(response.statusCode).toBe(401);
    
    const body = JSON.parse(response.body);
    expect(body.success).toBe(false);
    expect(body.message).toBe('Unauthorized');
  });

  it('should handle empty results', async () => {
    // Re-mock for empty results
    const { DynamoDBDocumentClient } = require('@aws-sdk/lib-dynamodb');
    DynamoDBDocumentClient.from = jest.fn(() => ({
      send: jest.fn().mockResolvedValue({ Items: [] }),
    }));

    const event = createEvent();
    const response = await handler(event);

    expect(response.statusCode).toBe(200);
    
    const body = JSON.parse(response.body);
    expect(body.success).toBe(true);
    expect(body.data).toEqual([]);
  });
});

