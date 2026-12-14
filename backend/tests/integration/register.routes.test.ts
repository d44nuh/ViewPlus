import { describe, it, expect, vi, afterEach } from 'vitest';
import request from 'supertest';
import { createApp } from '../../src/app.ts';
import { User } from '../../src/models/user.model.ts';

const app = createApp();

describe('POST /api/auth/register (HTTP)', () => {
  afterEach(() => vi.restoreAllMocks());

  it('returns 400 for an invalid email, a short password or a weak password', async () => {
    const send = (body: object) => request(app).post('/api/auth/register').send(body);

    expect((await send({ email: 'not-an-email', password: 'Secret123' })).status).toBe(400);
    expect((await send({ email: 'a@b.com' })).status).toBe(400);
    expect((await send({ email: 'a@b.com', password: 'Ab1' })).status).toBe(400);
    expect((await send({ email: 'a@b.com', password: 'onlyletters' })).status).toBe(400);
    expect((await send({ email: 'a@b.com', password: '12345678' })).status).toBe(400);
    expect((await send({ email: 'a@b.com', password: `Ab1${'x'.repeat(80)}` })).status).toBe(400);
  });

  it('returns 201 with a token and ignores a "role" sent by the client', async () => {
    vi.spyOn(User, 'findOne').mockResolvedValue(null);
    const create = vi.spyOn(User, 'create').mockImplementation(
      async (values: any) => ({ id: 9, ...values }) as any,
    );

    const res = await request(app)
      .post('/api/auth/register')
      .send({ email: 'Fan@Cinema.com', password: 'Secret123', role: 'ADMINISTRATOR' });

    expect(res.status).toBe(201);
    expect(res.body.token).toBeTypeOf('string');
    expect(res.body.user).toEqual({ id: 9, email: 'fan@cinema.com', role: 'CUSTOMER' });
    expect((create.mock.calls[0]![0] as any).role).toBe('CUSTOMER');
  });

  it('returns 409 when the email already exists', async () => {
    vi.spyOn(User, 'findOne').mockResolvedValue({ id: 1 } as any);

    const res = await request(app)
      .post('/api/auth/register')
      .send({ email: 'taken@cinema.com', password: 'Secret123' });

    expect(res.status).toBe(409);
    expect(res.body.message).toBe('Email is already registered');
  });
});
