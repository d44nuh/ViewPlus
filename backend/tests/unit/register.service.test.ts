import { describe, it, expect, vi, afterEach } from 'vitest';
import jwt from 'jsonwebtoken';
import { UniqueConstraintError } from 'sequelize';
import { User } from '../../src/models/user.model.ts';
import { registerUser } from '../../src/services/auth.service.ts';
import { comparePassword } from '../../src/utils/password.util.ts';

describe('Register', () => {
  afterEach(() => vi.restoreAllMocks());

  it('creates a CUSTOMER with a hashed password and returns a valid JWT', async () => {
    vi.spyOn(User, 'findOne').mockResolvedValue(null);
    const create = vi.spyOn(User, 'create').mockImplementation(
      async (values: any) => ({ id: 7, ...values }) as any,
    );

    const result = await registerUser({ email: '  New.User@Mail.com ', password: 'Secret123' });

    const saved = create.mock.calls[0]![0] as any;
    expect(saved.email).toBe('new.user@mail.com');
    expect(saved.role).toBe('CUSTOMER');
    // The plain password is never stored, only its bcrypt hash
    expect(saved.password).not.toBe('Secret123');
    expect(await comparePassword('Secret123', saved.password)).toBe(true);

    const decoded = jwt.verify(result.token, process.env.JWT_SECRET!) as jwt.JwtPayload;
    expect(decoded).toMatchObject({ id: 7, role: 'CUSTOMER' });
    expect(result.user).toEqual({ id: 7, email: 'new.user@mail.com', role: 'CUSTOMER' });
    expect(result.user).not.toHaveProperty('password');
  });

  it('responds 409 when the email is already registered', async () => {
    vi.spyOn(User, 'findOne').mockResolvedValue({ id: 1 } as any);
    const create = vi.spyOn(User, 'create');

    await expect(
      registerUser({ email: 'taken@mail.com', password: 'Secret123' }),
    ).rejects.toMatchObject({ status: 409, message: 'Email is already registered' });
    expect(create).not.toHaveBeenCalled();
  });

  it('responds 409 when the UNIQUE index rejects a concurrent duplicate', async () => {
    vi.spyOn(User, 'findOne').mockResolvedValue(null);
    vi.spyOn(User, 'create').mockRejectedValue(new UniqueConstraintError({}));

    await expect(
      registerUser({ email: 'race@mail.com', password: 'Secret123' }),
    ).rejects.toMatchObject({ status: 409 });
  });

  it('does not hide unexpected database errors', async () => {
    vi.spyOn(User, 'findOne').mockResolvedValue(null);
    vi.spyOn(User, 'create').mockRejectedValue(new Error('connection lost'));

    await expect(
      registerUser({ email: 'a@mail.com', password: 'Secret123' }),
    ).rejects.toThrow('connection lost');
  });
});
