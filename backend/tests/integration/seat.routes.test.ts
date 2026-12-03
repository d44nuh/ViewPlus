import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../../src/app.ts';
import { adminToken, customerToken } from '../helpers.ts';

const app = createApp();

describe('US-03 Layout and seating map (HTTP)', () => {
  it('distribution requires an administrator role.', async () => {
    expect((await request(app).post('/api/admin/auditoriums/1/seats').send({})).status).toBe(401);
    const res = await request(app)
      .post('/api/admin/auditoriums/1/seats')
      .set('Authorization', `Bearer ${customerToken()}`)
      .send({ rows: 5, seatsPerRow: 10 });
    expect(res.status).toBe(403);
  });

  it('400 if there are more than 26 invalid rows or labels', async () => {
    const auth = { Authorization: `Bearer ${adminToken()}` };
    expect((await request(app).post('/api/admin/auditoriums/1/seats').set(auth).send({ rows: 27, seatsPerRow: 10 })).status).toBe(400);
    expect((await request(app).post('/api/admin/auditoriums/1/seats').set(auth).send({ rows: 5, seatsPerRow: 10, disabledSeats: ['fila1'] })).status).toBe(400);
  });

  it('map: 400 if the function ID is not an integer', async () => {
    expect((await request(app).get('/api/showtimes/abc/seats')).status).toBe(400);
  });
});
