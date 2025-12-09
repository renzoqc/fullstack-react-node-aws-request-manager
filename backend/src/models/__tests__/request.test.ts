import { validateCreateRequestInput } from '../request';

describe('Request Model Validation', () => {
  describe('validateCreateRequestInput', () => {
    it('should validate a valid request', () => {
      const input = {
        nombre: 'Juan Pérez',
        email: 'juan@example.com',
        monto: 5000,
        tipo: 'Préstamo Personal',
        comentarios: 'Test comment',
      };

      const result = validateCreateRequestInput(input);

      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should fail when nombre is missing', () => {
      const input = {
        nombre: '',
        email: 'juan@example.com',
        monto: 5000,
        tipo: 'Préstamo Personal',
        comentarios: '',
      };

      const result = validateCreateRequestInput(input);

      expect(result.valid).toBe(false);
      expect(result.errors).toContain('nombre is required and must be a non-empty string');
    });

    it('should fail when email is invalid', () => {
      const input = {
        nombre: 'Juan Pérez',
        email: 'invalid-email',
        monto: 5000,
        tipo: 'Préstamo Personal',
        comentarios: '',
      };

      const result = validateCreateRequestInput(input);

      expect(result.valid).toBe(false);
      expect(result.errors).toContain('email must be a valid email address');
    });

    it('should fail when monto is negative', () => {
      const input = {
        nombre: 'Juan Pérez',
        email: 'juan@example.com',
        monto: -100,
        tipo: 'Préstamo Personal',
        comentarios: '',
      };

      const result = validateCreateRequestInput(input);

      expect(result.valid).toBe(false);
      expect(result.errors).toContain('monto must be a positive number');
    });

    it('should fail when tipo is missing', () => {
      const input = {
        nombre: 'Juan Pérez',
        email: 'juan@example.com',
        monto: 5000,
        tipo: '',
        comentarios: '',
      };

      const result = validateCreateRequestInput(input);

      expect(result.valid).toBe(false);
      expect(result.errors).toContain('tipo is required and must be a non-empty string');
    });

    it('should accept optional comentarios', () => {
      const input = {
        nombre: 'Juan Pérez',
        email: 'juan@example.com',
        monto: 5000,
        tipo: 'Préstamo Personal',
      };

      const result = validateCreateRequestInput(input);

      expect(result.valid).toBe(true);
    });

    it('should accumulate multiple errors', () => {
      const input = {
        nombre: '',
        email: 'invalid',
        monto: -100,
        tipo: '',
        comentarios: '',
      };

      const result = validateCreateRequestInput(input);

      expect(result.valid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(3);
    });
  });
});

