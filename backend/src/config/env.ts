import dotenv from 'dotenv';

// Loads .env once for the entire app (all other files import from here)
dotenv.config({ quiet: true });

// Without these variables, the app must not start: JWT_SECRET and QR_SECRET have no
// default value: with a known one ("secret"), anyone could forge tokens and QR codes.
const required = ['DB_NAME', 'DB_USER', 'JWT_SECRET', 'QR_SECRET'] as const;
const missing = required.filter((key) => !process.env[key]);
if (missing.length > 0) {
  throw new Error(
    `Missing environment variables: ${missing.join(', ')}. ` +
      'Create a .env file next to package.json (see .env.example).',
  );
}

export const PORT = Number(process.env.PORT) || 3000;
export const IS_PRODUCTION = process.env.ENVIRONMENT === 'PRODUCTION';

export const dbConfig = {
  // 127.0.0.1 instead of "localhost": on Windows + Node 17+, "localhost" may
  // resolve to ::1 (IPv6) while MySQL only listens on IPv4 -> ECONNREFUSED
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER as string,
  password: process.env.DB_PASSWORD ?? '',
  database: process.env.DB_NAME as string,
};

export const jwtConfig = {
  secret: process.env.JWT_SECRET as string,
  expiresIn: process.env.JWT_EXPIRES_IN || '24h',
};

export const QR_SECRET = process.env.QR_SECRET as string;

export const stripeConfig = {
  secretKey: process.env.STRIPE_SECRET_KEY || '',
  webhookSecret: process.env.STRIPE_WEBHOOK_SECRET || '',
  currency: (process.env.THEATER_CURRENCY || 'mxn').toLowerCase(),
};

export const smtpConfig = {
  host: process.env.SMTP_HOST || '',
  port: Number(process.env.SMTP_PORT) || 587,
  user: process.env.SMTP_USER || '',
  pass: process.env.SMTP_PASS || '',
  from: process.env.SMTP_FROM || '"ViewPlus" <no-reply@viewplus.local>',
};
