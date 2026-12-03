import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../../src/app.ts';
import { adminToken, customerToken } from '../helpers.ts';

const app = createApp();

describe('US-07 Administration (HTTP)', () => {
  it.each([
    ['post', '/api/admin/movies'],
    ['get', '/api/admin/auditoriums'],
    ['post', '/api/admin/showtimes'],
  ])('%s %s returns 401 without token', async (method, url) => {
    const res = await (request(app) as any)[method](url).send({});
    expect(res.status).toBe(401);
  });

  it.each([
    ['post', '/api/admin/movies'],
    ['delete', '/api/admin/showtimes/1'],
  ])('%s %s returns 403 with customer token', async (method, url) => {
    const res = await (request(app) as any)[method](url)
      .set('Authorization', `Bearer ${customerToken()}`)
      .send({});
    expect(res.status).toBe(403);
  });

  it('400 if the showtime does not include a price', async () => {
    const res = await request(app)
      .post('/api/admin/showtimes')
      .set('Authorization', `Bearer ${adminToken()}`)
      .send({ movieId: 1, auditoriumId: 1, startTime: '2030-01-01T18:00:00.000Z' });
    expect(res.status).toBe(400);
    expect(res.body.errors.some((e: any) => e.path === 'price')).toBe(true);
  });

  it('400 if the movie does not include a title or valid duration', async () => {
    const res = await request(app)
      .post('/api/admin/movies')
      .set('Authorization', `Bearer ${adminToken()}`)
      .send({ durationMinutes: 0 });
    expect(res.status).toBe(400);
  });
});
