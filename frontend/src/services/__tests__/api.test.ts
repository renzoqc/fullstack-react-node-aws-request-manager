import { createRequest, listRequests } from '../api';

// Mock fetch
global.fetch = jest.fn();

describe('API Service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('createRequest', () => {
    it('should create a request successfully', async () => {
      const mockRequest = {
        id: '123',
        nombre: 'Juan Pérez',
        email: 'juan@example.com',
        monto: 5000,
        tipo: 'Préstamo Personal',
        comentarios: 'Test',
        fechaCreacion: '2024-01-01T00:00:00Z',
      };

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          data: mockRequest,
        }),
      });

      const input = {
        nombre: 'Juan Pérez',
        email: 'juan@example.com',
        monto: 5000,
        tipo: 'Préstamo Personal',
        comentarios: 'Test',
      };

      const result = await createRequest(input, 'recaptcha-token');

      expect(result).toEqual(mockRequest);
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('/requests'),
        expect.objectContaining({
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...input, recaptchaToken: 'recaptcha-token' }),
        })
      );
    });

    it('should throw error when request fails', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        json: async () => ({
          success: false,
          message: 'Validation failed',
        }),
      });

      const input = {
        nombre: 'Juan Pérez',
        email: 'juan@example.com',
        monto: 5000,
        tipo: 'Préstamo Personal',
        comentarios: 'Test',
      };

      await expect(createRequest(input, 'token')).rejects.toThrow('Validation failed');
    });
  });

  describe('listRequests', () => {
    it('should list requests successfully', async () => {
      const mockRequests = [
        {
          id: '1',
          nombre: 'Juan',
          email: 'juan@example.com',
          monto: 5000,
          tipo: 'Personal',
          comentarios: 'Test',
          fechaCreacion: '2024-01-01T00:00:00Z',
        },
      ];

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          data: mockRequests,
        }),
      });

      const result = await listRequests('id-token');

      expect(result).toEqual(mockRequests);
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('/requests'),
        expect.objectContaining({
          method: 'GET',
          headers: expect.objectContaining({
            Authorization: 'Bearer id-token',
          }),
        })
      );
    });

    it('should throw error when unauthorized', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        json: async () => ({
          success: false,
          message: 'Unauthorized',
        }),
      });

      await expect(listRequests('invalid-token')).rejects.toThrow('Unauthorized');
    });
  });
});

