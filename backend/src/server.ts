import app from './app.ts';
import { sequelize } from './config/database.ts';
import { PORT } from './config/env.ts';
import { createDatabaseIfNotExists, explainDbError } from './config/initDb.ts';

async function startServer() {
  try {
    await createDatabaseIfNotExists();

    await sequelize.authenticate();
    console.log('Database connection established successfully.');

    // Crea las tablas que no existan (no modifica las existentes)
    await sequelize.sync();
    console.log('Models synchronized.');

    app.listen(PORT, () => {
      console.log(`Server running at http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Could not start the server:', explainDbError(error));
    process.exit(1);
  }
}

startServer();
