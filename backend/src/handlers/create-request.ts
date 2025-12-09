import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, PutCommand } from '@aws-sdk/lib-dynamodb';
import { v4 as uuidv4 } from 'uuid';
import { Request, CreateRequestInput, validateCreateRequestInput } from '../models/request';
import { successResponse, errorResponse } from '../utils/response';
import { verifyRecaptcha } from '../utils/recaptcha';

const clientConfig: any = {
  region: process.env.AWS_REGION || 'us-east-1',
};

if (process.env.AWS_ENDPOINT) {
  clientConfig.endpoint = process.env.AWS_ENDPOINT;
}

const client = new DynamoDBClient(clientConfig);
const dynamoDb = DynamoDBDocumentClient.from(client);
const DYNAMO_TABLE_NAME = process.env.DYNAMO_TABLE_NAME!;
const RECAPTCHA_SECRET_KEY = process.env.RECAPTCHA_SECRET_KEY!;
const RECAPTCHA_MIN_SCORE = parseFloat(process.env.RECAPTCHA_MIN_SCORE || '0.5');

export const handler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
  console.log('Event:', JSON.stringify(event, null, 2));

  try {
    if (!event.body) {
      return errorResponse('Request body is required', 400);
    }

    let requestBody: any;
    try {
      requestBody = JSON.parse(event.body);
    } catch (error) {
      return errorResponse('Invalid JSON in request body', 400);
    }

    const { recaptchaToken, ...input } = requestBody;

    if (!recaptchaToken || typeof recaptchaToken !== 'string') {
      return errorResponse('reCAPTCHA token is required', 400);
    }

    console.log('Verifying reCAPTCHA token...');
    const recaptchaResult = await verifyRecaptcha(
      recaptchaToken,
      RECAPTCHA_SECRET_KEY,
      RECAPTCHA_MIN_SCORE
    );

    if (!recaptchaResult.valid) {
      console.warn('reCAPTCHA verification failed:', recaptchaResult.error);
      return errorResponse(
        'reCAPTCHA verification failed. Please try again.',
        400,
        [recaptchaResult.error || 'Invalid reCAPTCHA token']
      );
    }

    console.log('reCAPTCHA verified successfully. Score:', recaptchaResult.score);

    const validation = validateCreateRequestInput(input);
    if (!validation.valid) {
      return errorResponse('Validation failed', 400, validation.errors);
    }

    const newRequest: Request = {
      id: uuidv4(),
      nombre: input.nombre.trim(),
      email: input.email.trim().toLowerCase(),
      monto: input.monto,
      tipo: input.tipo.trim(),
      comentarios: input.comentarios?.trim() || '',
      fechaCreacion: new Date().toISOString(),
    };

    const command = new PutCommand({
      TableName: DYNAMO_TABLE_NAME,
      Item: newRequest,
    });

    await dynamoDb.send(command);

    console.log('Request created successfully:', newRequest.id);

    return successResponse(newRequest, 201);
  } catch (error) {
    console.error('Error creating request:', error);
    return errorResponse('Internal server error', 500);
  }
};

