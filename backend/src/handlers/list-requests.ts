import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, ScanCommand } from '@aws-sdk/lib-dynamodb';
import { Request } from '../models/request';
import { successResponse, errorResponse } from '../utils/response';

const clientConfig: any = {
  region: process.env.AWS_REGION || 'us-east-1',
};

if (process.env.AWS_ENDPOINT) {
  clientConfig.endpoint = process.env.AWS_ENDPOINT;
}

const client = new DynamoDBClient(clientConfig);
const dynamoDb = DynamoDBDocumentClient.from(client);
const DYNAMO_TABLE_NAME = process.env.DYNAMO_TABLE_NAME!;

export const handler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
  console.log('Event:', JSON.stringify(event, null, 2));

  try {
    const claims = event.requestContext.authorizer?.claims;
    if (!claims) {
      return errorResponse('Unauthorized', 401);
    }

    console.log('Authenticated user:', claims['cognito:username']);

    const command = new ScanCommand({
      TableName: DYNAMO_TABLE_NAME,
    });

    const result = await dynamoDb.send(command);

    const requests = (result.Items || []) as Request[];
    requests.sort((a, b) => {
      return new Date(b.fechaCreacion).getTime() - new Date(a.fechaCreacion).getTime();
    });

    console.log(`Retrieved ${requests.length} requests`);

    return successResponse(requests);
  } catch (error) {
    console.error('Error listing requests:', error);
    return errorResponse('Internal server error', 500);
  }
};

