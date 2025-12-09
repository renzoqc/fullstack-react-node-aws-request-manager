import { successResponse, errorResponse } from '../response';

describe('Response Utils', () => {
  describe('successResponse', () => {
    it('should return success response with default status code', () => {
      const data = { id: '123', name: 'Test' };
      const response = successResponse(data);

      expect(response.statusCode).toBe(200);
      expect(response.headers['Content-Type']).toBe('application/json');
      expect(response.headers['Access-Control-Allow-Origin']).toBe('*');

      const body = JSON.parse(response.body);
      expect(body.success).toBe(true);
      expect(body.data).toEqual(data);
    });

    it('should return success response with custom status code', () => {
      const data = { id: '123' };
      const response = successResponse(data, 201);

      expect(response.statusCode).toBe(201);
    });

    it('should include CORS headers', () => {
      const response = successResponse({ test: true });

      expect(response.headers['Access-Control-Allow-Origin']).toBe('*');
      expect(response.headers['Access-Control-Allow-Credentials']).toBe('true');
    });
  });

  describe('errorResponse', () => {
    it('should return error response with default status code', () => {
      const message = 'Something went wrong';
      const response = errorResponse(message);

      expect(response.statusCode).toBe(400);
      expect(response.headers['Content-Type']).toBe('application/json');

      const body = JSON.parse(response.body);
      expect(body.success).toBe(false);
      expect(body.message).toBe(message);
    });

    it('should return error response with custom status code', () => {
      const response = errorResponse('Not found', 404);

      expect(response.statusCode).toBe(404);
    });

    it('should include error array if provided', () => {
      const errors = ['Error 1', 'Error 2'];
      const response = errorResponse('Validation failed', 400, errors);

      const body = JSON.parse(response.body);
      expect(body.errors).toEqual(errors);
    });

    it('should include CORS headers', () => {
      const response = errorResponse('Error');

      expect(response.headers['Access-Control-Allow-Origin']).toBe('*');
      expect(response.headers['Access-Control-Allow-Credentials']).toBe('true');
    });
  });
});

