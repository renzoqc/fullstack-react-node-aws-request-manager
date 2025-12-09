import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { v4 as uuidv4 } from 'uuid';
import { Request, validateCreateRequestInput } from '../models/request';
import { successResponse, errorResponse } from '../utils/response';
import { mockDb } from '../mock-db';

export const handler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
  console.log('[MOCK] Event:', JSON.stringify(event, null, 2));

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
      console.warn('[MOCK] reCAPTCHA token missing, but continuing in mock mode');
    } else {
      console.log('[MOCK] reCAPTCHA verification skipped (mock mode)');
    }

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

    await mockDb.putItem(newRequest);

    console.log('[MOCK] Request created successfully:', newRequest.id);

    return successResponse(newRequest, 201);
  } catch (error) {
    console.error('[MOCK] Error creating request:', error);
    return errorResponse('Internal server error', 500);
  }
};

