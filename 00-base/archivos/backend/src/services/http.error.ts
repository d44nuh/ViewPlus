import type { Response } from 'express';
import { IS_PRODUCTION } from '../config/env.ts';

// Único tipo de error HTTP del backend (antes: HttpError, PaymentHttpError y objetos sueltos)
export class HttpError extends Error {
  public status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export function sendError(res: Response, error: unknown): void {
  if (error instanceof HttpError) {
    res.status(error.status).json({ success: false, message: error.message });
    return;
  }
  // En producción no se expone el detalle interno del error
  console.error(error);
  res.status(500).json({
    success: false,
    message: 'Error processing request',
    ...(IS_PRODUCTION
      ? {}
      : { error: error instanceof Error ? error.message : 'Unknown error' }),
  });
}
