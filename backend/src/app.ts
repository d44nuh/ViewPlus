import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import { paymentController } from './controllers/payment.controller.ts';
import './models/index.ts'; // registers all models and relationships
import apiRoutes from './routes/index.ts';
import { sendError } from './services/http.error.ts';

// The app is exported without listening on a port: this allows tests to use it directly
// and server.ts handles connecting the DB and starting the server.
export function createApp() {
  const app = express();
  app.disable('x-powered-by');

  // Stripe Webhook: raw body to validate the signature; goes before express.json()
  app.post(
    '/api/payments/webhook',
    express.raw({ type: 'application/json', limit: '1mb' }),
    paymentController.handleWebhook,
  );

  app.use(express.json({ limit: '100kb' }));
  app.use('/api', apiRoutes);

  app.use((_req: Request, res: Response) => {
    res.status(404).json({ success: false, message: 'Route not found' });
  });

  // Malformed JSON or other uncaught errors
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