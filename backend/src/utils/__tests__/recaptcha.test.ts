import { verifyRecaptcha } from '../recaptcha';

// Mock fetch
global.fetch = jest.fn();

describe('reCAPTCHA Verification', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('verifyRecaptcha', () => {
    it('should return valid for successful verification with good score', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        json: async () => ({
          success: true,
          score: 0.9,
          challenge_ts: '2024-01-01T00:00:00Z',
          hostname: 'localhost',
        }),
      });

      const result = await verifyRecaptcha('test-token', 'test-secret', 0.5);

      expect(result.valid).toBe(true);
      expect(result.score).toBe(0.9);
      expect(result.error).toBeUndefined();
    });

    it('should return invalid for low score', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        json: async () => ({
          success: true,
          score: 0.3,
          challenge_ts: '2024-01-01T00:00:00Z',
          hostname: 'localhost',
        }),
      });

      const result = await verifyRecaptcha('test-token', 'test-secret', 0.5);

      expect(result.valid).toBe(false);
      expect(result.score).toBe(0.3);
      expect(result.error).toContain('score too low');
    });

    it('should return invalid for failed verification', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        json: async () => ({
          success: false,
          'error-codes': ['invalid-input-secret'],
        }),
      });

      const result = await verifyRecaptcha('test-token', 'test-secret', 0.5);

      expect(result.valid).toBe(false);
      expect(result.error).toContain('verification failed');
    });

    it('should handle network errors', async () => {
      (global.fetch as jest.Mock).mockRejectedValueOnce(new Error('Network error'));

      const result = await verifyRecaptcha('test-token', 'test-secret', 0.5);

      expect(result.valid).toBe(false);
      expect(result.error).toContain('Failed to verify');
    });

    it('should use custom minimum score', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        json: async () => ({
          success: true,
          score: 0.6,
        }),
      });

      const result = await verifyRecaptcha('test-token', 'test-secret', 0.7);

      expect(result.valid).toBe(false);
      expect(result.score).toBe(0.6);
    });
  });
});

