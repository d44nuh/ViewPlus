import type { Request, Response } from 'express';
import { sequelize } from '../config/database.ts';

export const getHealthStatus = async (_req: Request, res: Response): Promise<void> => {
  try {
    // Real query against the database to validate actual connectivity
    await sequelize.authenticate();

    res.status(200).json({
      status: 'success',
      message: 'ViewPlus backend system running correctly',
      timestamp: new Date().toISOString(),
      services: {
        database: 'connected',
        server: 'online',
      },
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Database connection failed',
      services: {
        database: 'disconnected',
        server: 'online',
      },
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
};
