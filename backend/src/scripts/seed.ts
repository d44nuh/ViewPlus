// Creates (or resets the password of) the administrator and, optionally, a demo
// customer. Regular customers can register themselves (POST /api/auth/register),
// but administrator accounts can only be created with this seed.
// Usage: npm run seed   (reads ADMIN_EMAIL / ADMIN_PASSWORD and DEMO_CUSTOMER_* from .env)
import { sequelize } from '../config/database.ts';
import { createDatabaseIfNotExists, explainDbError } from '../config/initDb.ts';
import { ROLES, User } from '../models/index.ts';
import type { Role } from '../models/user.model.ts';
import { hashPassword } from '../utils/password.util.ts';

const MIN_PASSWORD_LENGTH = 8;

async function upsertUser(email: string, password: string, role: Role) {
  if (password.length < MIN_PASSWORD_LENGTH) {
    throw new Error(`Password for ${email} must have at least ${MIN_PASSWORD_LENGTH} characters`);
  }
  const hashed = await hashPassword(password);
  const normalized = email.trim().toLowerCase();
  const [user, created] = await User.findOrCreate({
    where: { email: normalized },
    defaults: { email: normalized, password: hashed, role },
  });
  if (!created) {
    await user.update({ password: hashed, role, failedAttempts: 0, lockUntil: null });
  }
  console.log(`${created ? 'Created' : 'Updated'} ${role}: ${normalized}`);
}

async function main() {
  const { ADMIN_EMAIL, ADMIN_PASSWORD, DEMO_CUSTOMER_EMAIL, DEMO_CUSTOMER_PASSWORD } = process.env;
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
    throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD in .env to run the seed');
  }

  await createDatabaseIfNotExists();
  await sequelize.sync();

  await upsertUser(ADMIN_EMAIL, ADMIN_PASSWORD, ROLES.ADMINISTRATOR);
  if (DEMO_CUSTOMER_EMAIL && DEMO_CUSTOMER_PASSWORD) {
    await upsertUser(DEMO_CUSTOMER_EMAIL, DEMO_CUSTOMER_PASSWORD, ROLES.CUSTOMER);
  }
}

main()
  .catch((error) => {
    console.error('Seed failed:', error instanceof Error && 'parent' in error ? explainDbError(error) : error);
    process.exitCode = 1;
  })
  .finally(() => sequelize.close());
