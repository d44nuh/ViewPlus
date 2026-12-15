import bcrypt from 'bcrypt';

const SALT_ROUNDS = 10;

// Archivo que ya probaba tests/password.test.ts de US-06 pero no existía
export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, SALT_ROUNDS);
}

export async function comparePassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}
