export interface Request {
  id: string;
  nombre: string;
  email: string;
  monto: number;
  tipo: string;
  comentarios: string;
  fechaCreacion: string;
}

export interface CreateRequestInput {
  nombre: string;
  email: string;
  monto: number;
  tipo: string;
  comentarios: string;
}

export function validateCreateRequestInput(input: any): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!input.nombre || typeof input.nombre !== 'string' || input.nombre.trim().length === 0) {
    errors.push('nombre is required and must be a non-empty string');
  }

  if (!input.email || typeof input.email !== 'string') {
    errors.push('email is required and must be a string');
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email)) {
    errors.push('email must be a valid email address');
  }

  if (input.monto === undefined || input.monto === null) {
    errors.push('monto is required');
  } else if (typeof input.monto !== 'number' || input.monto < 0) {
    errors.push('monto must be a positive number');
  }

  if (!input.tipo || typeof input.tipo !== 'string' || input.tipo.trim().length === 0) {
    errors.push('tipo is required and must be a non-empty string');
  }

  if (input.comentarios !== undefined && typeof input.comentarios !== 'string') {
    errors.push('comentarios must be a string if provided');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

