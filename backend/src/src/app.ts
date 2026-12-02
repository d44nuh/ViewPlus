import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import './models/index.ts'; //registers all models and relationships
import apiRoutes from './routes/index.ts';
import { sendError } from './services/http.error.ts';

//server.ts connects the database and runs the program
export function createApp() {
  const app = express();
  app.disable('x-powered-by');

  app.use(express.json({ limit: '100kb' }));
  app.use('/api', apiRoutes);

  app.use((_req: Request, res: Response) => {
    res.status(404).json({ success: false, message: 'Route not found' });
  });

  //its for JSON errors 
  app.use((error: any, _req: Request, res: Response, _next: NextFunction) => {
    if (error?.type === 'entity.parse.failed') {
      res.status(400).json({ success: false, message: 'Invalid JSON body' });
      return;
    }
    sendError(res, error);
  });

  return app;
}

export default createApp();
