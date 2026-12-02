import dotenv from 'dotenv';

// Carga .env una sola vez para toda la app (todos los demás archivos importan de aquí)
dotenv.config({ quiet: true });

const required = ['DB_NAME', 'DB_USER'] as const;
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
  // 127.0.0.1 en lugar de "localhost": en Windows + Node 17+, "localhost" puede
  // resolver a ::1 (IPv6) mientras MySQL solo escucha en IPv4 -> ECONNREFUSED
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER as string,
  password: process.env.DB_PASSWORD ?? '',
  database: process.env.DB_NAME as string,
};
