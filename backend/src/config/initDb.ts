import mysql from 'mysql2/promise';
import { dbConfig } from './env.ts';

// Turns the raw driver/Sequelize error into a message that says what to fix
export function explainDbError(error: unknown): string {
  const err = error as any;
  const code: string | undefined = err?.parent?.code ?? err?.original?.code ?? err?.code;
  const { host, port, user, database } = dbConfig;

  switch (code) {
    case 'ECONNREFUSED':
      return (
        `Connection refused at ${host}:${port}. Make sure the MySQL service is running ` +
        'and that DB_HOST / DB_PORT in your .env match the port MySQL is listening on.'
      );
    case 'ER_ACCESS_DENIED_ERROR':
      return (
        `MySQL rejected the credentials for user '${user}'. ` +
        'Check DB_USER / DB_PASSWORD in your .env.'
      );
    case 'ER_BAD_DB_ERROR':
      return `Database '${database}' does not exist.`;
    case 'ENOTFOUND':
      return `Host '${host}' was not found. Check DB_HOST in your .env.`;
    case 'ETIMEDOUT':
      return `Connection to ${host}:${port} timed out. Check the host, the port and your firewall.`;
    default:
      return `Database error${code ? ` (${code})` : ''}: ${err?.message ?? String(error)}`;
  }
}

export async function createDatabaseIfNotExists(): Promise<void> {
  // Connect WITHOUT selecting a database, because it may not exist yet
  const connection = await mysql.createConnection({
    host: dbConfig.host,
    port: dbConfig.port,
    user: dbConfig.user,
    password: dbConfig.password,
  });

  try {
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbConfig.database}\`;`);
    console.log(`Database '${dbConfig.database}' verified/created successfully.`);
  } finally {
    await connection.end();
  }
}
