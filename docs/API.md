# API Documentation

## Base URL

```
https://YOUR_API_GATEWAY_ID.execute-api.us-east-1.amazonaws.com/prod
```

## Authentication

Protected endpoints require a JWT token from AWS Cognito. Include the token in the Authorization header:

```
Authorization: Bearer YOUR_ID_TOKEN
```

## Endpoints

### POST /requests

Creates a new request. This endpoint is public and doesn't require authentication.

**Request Body:**

```json
{
  "nombre": "string (required, non-empty)",
  "email": "string (required, valid email format)",
  "monto": "number (required, >= 0)",
  "tipo": "string (required, non-empty)",
  "comentarios": "string (optional)",
  "recaptchaToken": "string (required, reCAPTCHA v3 token)"
}
```

**Note**: The `recaptchaToken` is obtained automatically by the frontend using Google reCAPTCHA v3.

**Example Request:**

```bash
curl -X POST https://your-api-url/requests \
  -H "Content-Type: application/json" \
  -d '{
    "nombre": "Juan Pérez",
    "email": "juan@example.com",
    "monto": 5000,
    "tipo": "Préstamo Personal",
    "comentarios": "Necesito el préstamo urgente",
    "recaptchaToken": "03AGdBq24..."
  }'
```

**Note**: When using the frontend, the reCAPTCHA token is added automatically. For manual testing, you'll need to obtain a valid token first.

**Success Response (201 Created):**

```json
{
  "success": true,
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "nombre": "Juan Pérez",
    "email": "juan@example.com",
    "monto": 5000,
    "tipo": "Préstamo Personal",
    "comentarios": "Necesito el préstamo urgente",
    "fechaCreacion": "2024-01-15T10:30:00.000Z"
  }
}
```

**Error Response (400 Bad Request):**

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    "nombre is required and must be a non-empty string",
    "email must be a valid email address"
  ]
}
```

**Error Response (500 Internal Server Error):**

```json
{
  "success": false,
  "message": "Internal server error"
}
```

---

### GET /requests

Returns all requests. This endpoint requires authentication.

**Headers:**

```
Authorization: Bearer YOUR_ID_TOKEN
```

**Example Request:**

```bash
curl -X GET https://your-api-url/requests \
  -H "Authorization: Bearer eyJraWQiOiI..."
```

**Success Response (200 OK):**

```json
{
  "success": true,
  "data": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "nombre": "Juan Pérez",
      "email": "juan@example.com",
      "monto": 5000,
      "tipo": "Préstamo Personal",
      "comentarios": "Necesito el préstamo urgente",
      "fechaCreacion": "2024-01-15T10:30:00.000Z"
    },
    {
      "id": "550e8400-e29b-41d4-a716-446655440001",
      "nombre": "María García",
      "email": "maria@example.com",
      "monto": 10000,
      "tipo": "Préstamo Hipotecario",
      "comentarios": "Para compra de vivienda",
      "fechaCreacion": "2024-01-14T15:20:00.000Z"
    }
  ]
}
```

**Error Response (401 Unauthorized):**

```json
{
  "message": "Unauthorized"
}
```

**Error Response (500 Internal Server Error):**

```json
{
  "success": false,
  "message": "Internal server error"
}
```

---

## Request Types

The following request types are supported:

- `Préstamo Personal`
- `Préstamo Hipotecario`
- `Préstamo Automotriz`
- `Línea de Crédito`
- `Otro`

## Data Model

### Request Object

```typescript
interface Request {
  id: string;              // UUID v4
  nombre: string;          // Full name
  email: string;           // Valid email address
  monto: number;           // Amount requested (USD)
  tipo: string;            // Request type
  comentarios: string;     // Additional comments
  fechaCreacion: string;   // ISO 8601 timestamp
}
```

## CORS

The API is configured with CORS to allow requests from any origin. The following headers are included in all responses:

```
Access-Control-Allow-Origin: *
Access-Control-Allow-Methods: GET, POST, OPTIONS
Access-Control-Allow-Headers: Content-Type, Authorization
```

## Rate Limiting

The API Gateway is configured with the following rate limits:

- **Rate Limit:** 100 requests per second
- **Burst Limit:** 200 requests

## Error Codes

| Status Code | Description |
|------------|-------------|
| 200 | Success (GET request) |
| 201 | Created (POST request) |
| 400 | Bad Request (validation error) |
| 401 | Unauthorized (missing or invalid token) |
| 403 | Forbidden (access denied) |
| 500 | Internal Server Error |

## Authentication Flow

To access protected endpoints:

1. **Log in through the web interface** at `/admin/login`
2. The frontend will authenticate with AWS Cognito
3. Cognito returns JWT tokens (ID token, access token, refresh token)
4. The ID token is used for API authentication
5. Include the ID token in the `Authorization` header as `Bearer YOUR_ID_TOKEN`

### Getting Your ID Token

From the browser (after logging in):

1. Open DevTools (F12)
2. Go to Application/Storage > Local Storage
3. Find the Cognito tokens
4. Copy the `idToken` value

Or programmatically:

```javascript
import { fetchAuthSession } from 'aws-amplify/auth';

const session = await fetchAuthSession();
const idToken = session.tokens?.idToken?.toString();
```

## Testing with cURL

### Create a request (public):

```bash
curl -X POST https://your-api-url/requests \
  -H "Content-Type: application/json" \
  -d '{
    "nombre": "Test User",
    "email": "test@example.com",
    "monto": 5000,
    "tipo": "Préstamo Personal",
    "comentarios": "Test request"
  }'
```

### List requests (protected):

```bash
# First, get your ID token from the web app
curl -X GET https://your-api-url/requests \
  -H "Authorization: Bearer YOUR_ID_TOKEN"
```

## Testing with Postman

Import the provided `postman-collection.json` file:

1. Open Postman
2. Click Import
3. Select the `postman-collection.json` file from the project root
4. Update the `api_url` variable with your API Gateway URL
5. For protected endpoints, update the `id_token` variable
