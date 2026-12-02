import { Sequelize } from 'sequelize';
import { dbConfig } from './env.ts';

// Única conexión para todo el backend (antes cada historia tenía la suya)
export const sequelize = new Sequelize(
  dbConfig.database,
  dbConfig.user,
  dbConfig.password,
  {
    host: dbConfig.host,
    port: dbConfig.port,
    dialect: 'mysql',
    logging: false,
  },
);

export default sequelize;
