import type { Request, Response } from 'express';
import { sendError } from '../services/http.error.ts';
import { paymentService } from '../services/payment.service.ts';

export class PaymentController {
  // POST /api/payments/create-intent
  public createPaymentIntent = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = req.user!.id;
      const { showtimeId, seatIds } = req.body;
      const result = await paymentService.createPaymentIntent(userId, { showtimeId, seatIds });

      res.status(201).json({
        success: true,
        message: 'Payment intent created successfully.',
        data: result,
      });
    } catch (error) {
      sendError(res, error);
    }
  };

  // POST /api/payments/confirm
  public confirmPayment = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = req.user!.id;
      const { reservationId, paymentIntentId } = req.body;
      const receipt = await paymentService.confirmPayment(userId, { reservationId, paymentIntentId });

      res.status(200).json({
        success: true,
        message: 'Payment confirmed and reservation completed successfully.',
        data: receipt,
      });
    } catch (error) {
      sendError(res, error);
    }
  };

  // POST /api/payments/webhook
  public handleWebhook = async (req: Request, res: Response): Promise<void> => {
    try {
      const signature = req.headers['stripe-signature'];
      if (!signature || typeof signature !== 'string') {
        res.status(400).json({
          success: false,
          message: 'Missing stripe-signature header.',
        });
        return;
      }

      const rawBody = req.body as Buffer;
      const result = await paymentService.handleStripeWebhook(rawBody, signature);

      res.status(200).json(result);
    } catch (error) {
      sendError(res, error);
    }
  };

  // GET /api/payments/receipt/:reservationId
  public getReceipt = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = req.user!.id;
      const reservationId = Number(req.params.reservationId);
      const receipt = await paymentService.getReceiptByReservation(userId, reservationId);

      res.status(200).json({
        success: true,
        data: receipt,
      });
    } catch (error) {
      sendError(res, error);
    }
  };

  // GET /api/payments/history
  public getHistory = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = req.user!.id;
      const history = await paymentService.getUserPaymentHistory(userId);

      res.status(200).json({
        success: true,
        total: history.length,
        data: history,
      });
    } catch (error) {
      sendError(res, error);
    }
  };
}

export const paymentController = new PaymentController();