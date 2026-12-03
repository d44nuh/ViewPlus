import jwt from 'jsonwebtoken';
import { jwtConfig } from '../config/env.ts';
import { User } from '../models/user.model.ts';
import type { LoginDto, LoginResponseDto } from '../dtos/login.dto.ts';
import { comparePassword } from '../utils/password.util.ts';
import { HttpError } from './http.error.ts';

export const MAX_ATTEMPTS = 5;
export const LOCK_MINUTES = 15;

export const authenticateUser = async ({
  email,
  password,
}: LoginDto): Promise<LoginResponseDto> => {
  const user = await User.findOne({ where: { email } });

  if (!user) throw new HttpError(401, 'Email or password is incorrect');
  if (!user.isActive) throw new HttpError(403, 'Account deactivated');

  if (user.lockUntil && new Date(user.lockUntil) > new Date()) {
    throw new HttpError(423, 'Account temporarily locked');
  }

  const isMatch = await comparePassword(password, user.password);

  if (!isMatch) {
    const attempts = (user.failedAttempts || 0) + 1;
    if (attempts >= MAX_ATTEMPTS) {
      const lockTime = new Date(Date.now() + LOCK_MINUTES * 60000);
      // Se reinicia el contador para que, al terminar el bloqueo, vuelva a tener 5 intentos
      await user.update({ failedAttempts: 0, lockUntil: lockTime });
      throw new HttpError(
        423,
        `Attempt limit reached. Your account is locked for ${LOCK_MINUTES} minutes.`,
      );
    }
    await user.update({ failedAttempts: attempts });
    throw new HttpError(401, 'Email or password is incorrect');
  }

  if (user.failedAttempts > 0 || user.lockUntil) {
    await user.update({ failedAttempts: 0, lockUntil: null });
  }

  const token = jwt.sign({ id: user.id, role: user.role }, jwtConfig.secret, {
    expiresIn: jwtConfig.expiresIn as NonNullable<jwt.SignOptions['expiresIn']>,
  });

  return { token, user: { id: user.id, email: user.email, role: user.role } };
};
