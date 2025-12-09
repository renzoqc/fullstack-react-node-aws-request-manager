const API_URL = process.env.REACT_APP_API_URL || '';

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

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  errors?: string[];
}

export const createRequest = async (input: CreateRequestInput, recaptchaToken: string): Promise<Request> => {
  const response = await fetch(`${API_URL}/requests`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      ...input,
      recaptchaToken,
    }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to create request');
  }

  const result: ApiResponse<Request> = await response.json();
  if (!result.success || !result.data) {
    throw new Error('Invalid response from server');
  }

  return result.data;
};

export const listRequests = async (idToken: string): Promise<Request[]> => {
  const response = await fetch(`${API_URL}/requests`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${idToken}`,
    },
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to fetch requests');
  }

  const result: ApiResponse<Request[]> = await response.json();
  if (!result.success || !result.data) {
    throw new Error('Invalid response from server');
  }

  return result.data;
};

