import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../../src/app.ts';

const app = createApp();

describe('US-02 Cartelera (HTTP)', () => {
  it('400 with invalid date', async () => {
    expect((await request(app).get('/api/movies?date=2026-13-45')).status).toBe(400);
    expect((await request(app).get('/api/movies?date=01-12-2026')).status).toBe(400);
  });

  it('400 with status outside the catalog', async () => {
    expect((await request(app).get('/api/movies?status=otro')).status).toBe(400);
  });

  it('400 if the movie id is not integer', async () => {
    expect((await request(app).get('/api/movies/abc')).status).toBe(400);
  });
});
