import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../../src/app.ts';
import { customerToken } from '../helpers.ts';

const app = createApp();

describe('US-06 Boletos (HTTP)', () => {
  it('GET /api/tickets/mine exige sesión', async () => {
    expect((await request(app).get('/api/tickets/mine')).status).toBe(401);
  });

  it('validar un QR es solo para administrador', async () => {
    const res = await request(app)
      .post('/api/tickets/validate')
      .set('Authorization', `Bearer ${customerToken()}`)
      .send({ qrCode: 'x'.repeat(20) });
    expect(res.status).toBe(403);
  });

  it('no existe un endpoint para crear boletos sin pagar', async () => {
    const res = await request(app)
      .post('/api/tickets')
      .set('Authorization', `Bearer ${customerToken()}`)
      .send({ paymentStatus: 'COMPLETED' });
    expect(res.status).toBe(404);
  });

  it('400 con un bookingId con formato inválido', async () => {
    const res = await request(app)
      .get('/api/tickets/abc')
      .set('Authorization', `Bearer ${customerToken()}`);
    expect(res.status).toBe(400);
  });
});
