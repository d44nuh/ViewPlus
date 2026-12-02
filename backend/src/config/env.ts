import dotenv from 'dotenv';

//loads .env
dotenv.config({ quiet: true });

//asks for variables needed to start up the app, mainly for security purposes
const required = ['DB_NAME', 'DB_USER', 'JWT_SECRET'] as const;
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
