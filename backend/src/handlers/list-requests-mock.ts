import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { Request } from '../models/request';
import { successResponse, errorResponse } from '../utils/response';
import { mockDb } from '../mock-db';

export const handler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
  console.log('[MOCK] Event:', JSON.stringify(event, null, 2));

    try {
    const claims = event.requestContext.authorizer?.claims;
    if (!claims) {
      return errorResponse('Unauthorized', 401);
    }

    console.log('[MOCK] Authenticated user:', claims['cognito:username']);

    const requests = await mockDb.scan();

    requests.sort((a, b) => {
      return new Date(b.fechaCreacion).getTime() - new Date(a.fechaCreacion).getTime();
    });

    console.log(`[MOCK] Retrieved ${requests.length} requests`);

    return successResponse(requests);
  } catch (error) {
    console.error('[MOCK] Error listing requests:', error);
    return errorResponse('Internal server error', 500);
  }
};

