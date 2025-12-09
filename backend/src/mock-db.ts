/**
 * Simple in-memory mock database for local testing without DynamoDB
 * This is useful for testing the API without setting up DynamoDB Local or AWS
 */

import { Request } from './models/request';

class MockDatabase {
  private requests: Map<string, Request> = new Map();

  async putItem(item: Request): Promise<void> {
    console.log('[MockDB] Saving request:', item.id);
    this.requests.set(item.id, { ...item });
  }

  async scan(): Promise<Request[]> {
    console.log('[MockDB] Scanning all requests');
    const items = Array.from(this.requests.values());
    console.log(`[MockDB] Found ${items.length} requests`);
    return items;
  }

  async getItem(id: string): Promise<Request | undefined> {
    console.log('[MockDB] Getting request:', id);
    return this.requests.get(id);
  }

  clear(): void {
    console.log('[MockDB] Clearing all data');
    this.requests.clear();
  }

  size(): number {
    return this.requests.size;
  }
}

export const mockDb = new MockDatabase();

export function shouldUseMockDb(): boolean {
  return process.env.USE_MOCK_DB === 'true';
}

export function seedMockData(): void {
  console.log('[MockDB] Seeding test data...');
  
  const testRequests: Request[] = [
    {
      id: '550e8400-e29b-41d4-a716-446655440000',
      nombre: 'Juan Pérez',
      email: 'juan@example.com',
      monto: 5000,
      tipo: 'Préstamo Personal',
      comentarios: 'Test request 1',
      fechaCreacion: new Date('2024-01-15T10:30:00Z').toISOString(),
    },
    {
      id: '550e8400-e29b-41d4-a716-446655440001',
      nombre: 'María García',
      email: 'maria@example.com',
      monto: 150000,
      tipo: 'Préstamo Hipotecario',
      comentarios: 'Compra de primera vivienda',
      fechaCreacion: new Date('2024-01-14T15:20:00Z').toISOString(),
    },
    {
      id: '550e8400-e29b-41d4-a716-446655440002',
      nombre: 'Carlos López',
      email: 'carlos@example.com',
      monto: 25000,
      tipo: 'Préstamo Automotriz',
      comentarios: 'Para compra de vehículo nuevo',
      fechaCreacion: new Date('2024-01-13T09:15:00Z').toISOString(),
    },
  ];

  testRequests.forEach(req => {
    mockDb.putItem(req);
  });

  console.log(`[MockDB] Seeded ${testRequests.length} test requests`);
}

