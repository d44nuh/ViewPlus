import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../../src/app.ts';
import { customerToken } from '../helpers.ts';

const app = createApp();

describe('US-05 Payments (HTTP)', () => {
  it.each([
    ['post', '/api/payments/create-intent'],
    ['post', '/api/payments/confirm'],
    ['get', '/api/payments/history'],
  ])('%s %s requires session', async (method, url) => {
    expect((await (request(app) as any)[method](url).send({})).status).toBe(401);
  });

  it('400 without seats or with invalid paymentIntentId', async () => {
    const auth = { Authorization: `Bearer ${customerToken()}` };
    expect((await request(app).post('/api/payments/create-intent').set(auth).send({ showtimeId: 1, seatIds: [] })).status).toBe(400);
    expect((await request(app).post('/api/payments/confirm').set(auth).send({ reservationId: 1, paymentIntentId: 'abc' })).status).toBe(400);
  });
});