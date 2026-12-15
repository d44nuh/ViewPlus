import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../../src/app.ts';
import jwt from 'jsonwebtoken';
import { adminToken, customerToken } from '../helpers.ts';

const app = createApp();

describe('US-01 Login y usuarios (HTTP)', () => {
  it('login: 400 con correo inválido o sin contraseña', async () => {
    expect((await request(app).post('/api/auth/login').send({ email: 'no-es-correo', password: 'x' })).status).toBe(400);
    expect((await request(app).post('/api/auth/login').send({ email: 'a@b.com' })).status).toBe(400);
  });

  it('GET /api/usuarios: 401 sin token y 403 con token de cliente', async () => {
    expect((await request(app).get('/api/usuarios')).status).toBe(401);
    const res = await request(app).get('/api/usuarios').set('Authorization', `Bearer ${customerToken()}`);
    expect(res.status).toBe(403);
  });

  it('rechaza tokens firmados con otro secreto', async () => {
    const forged = jwt.sign({ id: 2, role: 'ADMINISTRATOR' }, 'secret');
    const res = await request(app).get('/api/usuarios').set('Authorization', `Bearer ${forged}`);
    expect(res.status).toBe(401);
  });

  it('rechaza un token con formato inválido', async () => {
    const res = await request(app).get('/api/usuarios').set('Authorization', 'Bearer no-es-un-jwt');
    expect(res.status).toBe(401);
    expect(adminToken()).toBeTypeOf('string');
  });
});
