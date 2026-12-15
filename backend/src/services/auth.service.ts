import jwt from 'jsonwebtoken';
import { UniqueConstraintError } from 'sequelize';
import { jwtConfig } from '../config/env.ts';
import { ROLES, User } from '../models/user.model.ts';
import type { LoginDto, LoginResponseDto } from '../dtos/login.dto.ts';
import type { RegisterDto } from '../dtos/register.dto.ts';
import { comparePassword, hashPassword } from '../utils/password.util.ts';
import { HttpError } from './http.error.ts';

export const MAX_ATTEMPTS = 5;
export const LOCK_MINUTES = 15;

// Builds the JWT and the public user data returned by login and register.
// The password hash is never included.
const buildSession = (user: User): LoginResponseDto => {
  const token = jwt.sign({ id: user.id, role: user.role }, jwtConfig.secret, {
    expiresIn: jwtConfig.expiresIn as NonNullable<jwt.SignOptions['expiresIn']>,
  });

  return { token, user: { id: user.id, email: user.email, role: user.role } };
};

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
      // The counter is reset so that, once the lock ends, the user gets 5 new attempts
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

  return buildSession(user);
};

// Creates a new CUSTOMER account and signs the user in right away.
export const registerUser = async ({
  email,
  password,
}: RegisterDto): Promise<LoginResponseDto> => {
  // The validator already lowercases the email; this keeps the service safe
  // when it is called from somewhere else (tests, scripts).
  const normalizedEmail = email.trim().toLowerCase();

  const existing = await User.findOne({ where: { email: normalizedEmail } });
  if (existing) throw new HttpError(409, 'Email is already registered');

  // Only the bcrypt hash is stored, never the plain password
  const hashedPassword = await hashPassword(password);

  try {
    const user = await User.create({
      email: normalizedEmail,
      password: hashedPassword,
      // Fixed on purpose: the role is never read from the request body
      role: ROLES.CUSTOMER,
    });
    return buildSession(user);
  } catch (error) {
    // Two requests with the same email can pass the check above at the same time;
    // the UNIQUE index on users.email stops the second one.
    if (error instanceof UniqueConstraintError) {
      throw new HttpError(409, 'Email is already registered');
    }
    throw error;
  }
};
