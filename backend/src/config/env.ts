import dotenv from 'dotenv';

// Load .env only once for the whole app (every other file imports from here)
dotenv.config({ quiet: true });

const required = ['DB_NAME', 'DB_USER'] as const;
const missing = required.filter((key) => !process.env[key]);
if (missing.length > 0) {
  throw new Error(
    `Missing environment variables: ${missing.join(', ')}. ` +
      'Create a .env file next to package.json (see .env.example).'
  );
}

export const PORT = Number(process.env.PORT) || 3000;

export const dbConfig = {
  // 127.0.0.1 instead of "localhost": on Windows + Node 17+, "localhost" can
  // resolve to ::1 (IPv6) while MySQL only listens on IPv4 -> ECONNREFUSED
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER as string,
  password: process.env.DB_PASSWORD ?? '',
  database: process.env.DB_NAME as string,
};
