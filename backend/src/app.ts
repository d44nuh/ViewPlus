import express from 'express';
import { PORT } from './config/env.ts';
import sequelize from './config/database.ts';
import { createDatabaseIfNotExists, explainDbError } from './config/initDb.ts';
import './models/users.ts'; // registers the model so sequelize.sync() creates the table
import healthRoutes from './routes/health.routes.ts';
import userRoutes from './routes/users.routes.ts';
import authRoutes from './routes/auth.routes.ts';

const app = express();

app.use(express.json());
app.use('/api', healthRoutes);
app.use('/api', userRoutes);
app.use('/api/auth', authRoutes);

async function startServer() {
  try {
    await createDatabaseIfNotExists();

    // Connect Sequelize
    await sequelize.authenticate();
    console.log('Database connection established successfully.');

    // Create the tables if they do not exist yet
    await sequelize.sync();
    console.log('Models synchronized.');

    // Start the server
    app.listen(PORT, () => {
      console.log(`Server running at http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Could not start the server:', explainDbError(error));
    process.exit(1);
  }
}

startServer();

export default app;
