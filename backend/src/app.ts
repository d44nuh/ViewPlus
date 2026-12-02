import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import './models/index.ts'; // registra todos los modelos y relaciones
import apiRoutes from './routes/index.ts';
import { sendError } from './services/http.error.ts';

// La app se exporta sin escuchar en un puerto: así las pruebas la usan directo
// y server.ts se encarga de conectar la BD y arrancar.
export function createApp() {
  const app = express();
  app.disable('x-powered-by');

  app.use(express.json({ limit: '100kb' }));
  app.use('/api', apiRoutes);

  app.use((_req: Request, res: Response) => {
    res.status(404).json({ success: false, message: 'Route not found' });
  });

  // JSON mal formado u otros errores no capturados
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
