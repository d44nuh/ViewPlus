import { describe, it, expect, vi, afterEach } from 'vitest';
import jwt from 'jsonwebtoken';
import { User } from '../../src/models/user.model.ts';
import { authenticateUser, LOCK_MINUTES, MAX_ATTEMPTS } from '../../src/services/auth.service.ts';
import { hashPassword } from '../../src/utils/password.util.ts';

const hash = await hashPassword('Correcta123!');

function fakeUser(overrides: Record<string, unknown> = {}) {
  const user: any = {
    id: 1,
    email: 'cliente@viewplus.com',
    password: hash,
    role: 'CUSTOMER',
    isActive: true,
    failedAttempts: 0,
    lockUntil: null,
    ...overrides,
  };
  user.update = vi.fn(async (data: Record<string, unknown>) => Object.assign(user, data));
  return user;
}

describe('Login (US-01)', () => {
  afterEach(() => vi.restoreAllMocks());

  it('emite un JWT con id y rol si las credenciales son correctas', async () => {
    vi.spyOn(User, 'findOne').mockResolvedValue(fakeUser());
    const result = await authenticateUser({ email: 'cliente@viewplus.com', password: 'Correcta123!' });

    const decoded = jwt.verify(result.token, process.env.JWT_SECRET!) as jwt.JwtPayload;
    expect(decoded).toMatchObject({ id: 1, role: 'CUSTOMER' });
    expect(result.user).toEqual({ id: 1, email: 'cliente@viewplus.com', role: 'CUSTOMER' });
  });

  it('responde 401 con el mismo mensaje si el correo no existe o la contraseña es incorrecta', async () => {
    vi.spyOn(User, 'findOne').mockResolvedValueOnce(null).mockResolvedValueOnce(fakeUser());
    await expect(authenticateUser({ email: 'x@x.com', password: 'a' })).rejects.toMatchObject({
      status: 401,
      message: 'Email or password is incorrect',
    });
    await expect(
      authenticateUser({ email: 'cliente@viewplus.com', password: 'mala' }),
    ).rejects.toMatchObject({ status: 401, message: 'Email or password is incorrect' });
  });

  it(`bloquea la cuenta ${LOCK_MINUTES} min al llegar a ${MAX_ATTEMPTS} intentos fallidos`, async () => {
    const user = fakeUser({ failedAttempts: MAX_ATTEMPTS - 1 });
    vi.spyOn(User, 'findOne').mockResolvedValue(user);

    await expect(
      authenticateUser({ email: user.email, password: 'mala' }),
    ).rejects.toMatchObject({ status: 423 });
    expect(user.lockUntil).toBeInstanceOf(Date);
    // El contador se reinicia: al terminar el bloqueo vuelve a tener 5 intentos
    expect(user.failedAttempts).toBe(0);
  });

  it('rechaza el login mientras la cuenta está bloqueada, aun con la contraseña correcta', async () => {
    vi.spyOn(User, 'findOne').mockResolvedValue(
      fakeUser({ lockUntil: new Date(Date.now() + 60_000) }),
    );
    await expect(
      authenticateUser({ email: 'cliente@viewplus.com', password: 'Correcta123!' }),
    ).rejects.toMatchObject({ status: 423 });
  });

  it('responde 403 si la cuenta está desactivada', async () => {
    vi.spyOn(User, 'findOne').mockResolvedValue(fakeUser({ isActive: false }));
    await expect(
      authenticateUser({ email: 'cliente@viewplus.com', password: 'Correcta123!' }),
    ).rejects.toMatchObject({ status: 403 });
  });
});
