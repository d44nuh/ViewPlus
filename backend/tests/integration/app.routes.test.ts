import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../../src/app.ts';

const app = createApp();

describe('App base', () => {
  it('returns 404 for routes that do not exist', async () => {
    const res = await request(app).get('/api/no-existe');
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });

  it('respond with 400 if the JSON is malformed', async () => {
    const res = await request(app)
      .post('/api/no-existe')
      .set('Content-Type', 'application/json')
      .send('{"email":');
    expect(res.status).toBe(400);
  });
});
