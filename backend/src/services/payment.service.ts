import crypto from 'crypto';
import type Stripe from 'stripe';
import { Op, UniqueConstraintError } from 'sequelize';
import { sequelize } from '../config/database.ts';
import { isStripeConfigured, stripe, STRIPE_WEBHOOK_SECRET, THEATER_CURRENCY } from '../config/stripe.ts';
import { Payment, Reservation, Showtime, SoldSeat } from '../models/index.ts';
import type { ConfirmPaymentDTO, CreatePaymentIntentDTO, PaymentIntentResponseDTO, PaymentReceiptDTO } from '../dtos/payment.dto.ts';
import { buildBookingId, ticketService } from './ticket.service.ts';
import { HttpError } from './http.error.ts';
import { seatLockService } from './seatLock.service.ts';

export function toCents(amount: number): number {
  return Math.round(amount * 100);
}

// Total = showtime price x number of seats, rounded to cents
export function calculateTotal(price: number, seatCount: number): number {
  return toCents(price * seatCount) / 100;
}

export class PaymentService {
  private generateReceiptReference(): string {
    const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const randomPart = crypto.randomBytes(4).toString('hex').toUpperCase();
    return `REC-${datePart}-${randomPart}`;
  }

  private mapStripeErrorMessage(error: any): string {
    const code = error?.code || error?.decline_code;
    switch (code) {
      case 'card_declined':
        return 'Your card was declined. Please check your details or try another payment method.';
      case 'insufficient_funds':
        return 'Insufficient funds on the card. Please try another card.';
      case 'expired_card':
        return 'The card has expired. Please use a valid card.';
      case 'incorrect_cvc':
        return 'The security code (CVC/CVV) is incorrect.';
      case 'processing_error':
        return 'A temporary error occurred while processing the card. Please try again.';
      default:
        return error?.message || 'Could not process payment with Stripe.';
    }
  }

  private assertStripeConfigured(): void {
    if (!isStripeConfigured) {
      throw new HttpError(503, 'The payment service is not configured.');
    }
  }

  /**
   * 1. Validates that the seats are still locked by the user (10 min), creates the
   * PENDING reservation and the Stripe PaymentIntent for the amount calculated here.
   */
  public async createPaymentIntent( userId: number, dto: CreatePaymentIntentDTO ): Promise<PaymentIntentResponseDTO> {
    this.assertStripeConfigured();
    const showtimeId = dto.showtimeId;
    const seatIds = [...new Set(dto.seatIds)];

    const showtime = await Showtime.findByPk(showtimeId);
    if (!showtime) {
      throw new HttpError(404, 'The selected movie showtime does not exist.');
    }
    if (showtime.startTime <= new Date()) {
      throw new HttpError(409, 'The showtime has already started.');
    }

    // Rule US-04 / US-05: the 10-min lock must still be active and belong to the user
    const lockExpiry = await seatLockService.getValidLockExpiry(showtimeId, seatIds, userId);
    if (!lockExpiry) {
      throw new HttpError(
        410,
        'The 10-minute reservation time has expired or the seats are not locked by your session.',
      );
    }

    // Previously the amount was sent by the client (one could pay $1 for 8 tickets)
    const amount = calculateTotal(Number(showtime.price), seatIds.length);
    const currency = THEATER_CURRENCY;
    const receiptReference = this.generateReceiptReference();

    await this.cancelPreviousAttempts(userId, showtimeId);

    const reservation = await Reservation.create({
      userId,
      showtimeId,
      seatIds,
      totalAmount: amount,
      currency,
      status: 'PENDING',
      expiresAt: lockExpiry,
    });

    try {
      const paymentIntent = await stripe.paymentIntents.create({
        amount: toCents(amount), // Stripe uses the smallest currency unit (cents)
        currency,
        automatic_payment_methods: { enabled: true },
        metadata: {
          reservationId: String(reservation.id),
          userId: String(userId),
          showtimeId: String(showtimeId),
          // Stripe metadata only accepts text, hence JSON.stringify
          seatIds: JSON.stringify(seatIds),
          receiptReference,
        },
      });

      if (!paymentIntent.client_secret) {
        throw new HttpError(502, 'Stripe did not return a valid client_secret.');
      }

      const payment = await Payment.create({
        reservationId: reservation.id,
        userId,
        stripePaymentIntentId: paymentIntent.id,
        receiptReference,
        amount,
        currency,
        status: 'PENDING',
      });

      return {
        reservationId: reservation.id,
        paymentId: payment.id,
        clientSecret: paymentIntent.client_secret,
        paymentIntentId: paymentIntent.id,
        receiptReference,
        amount,
        currency,
        expiresAt: lockExpiry.toISOString(),
      };
    } catch (error: any) {
      await reservation.update({ status: 'CANCELLED' });
      if (error instanceof HttpError) throw error;
      throw new HttpError(402, this.mapStripeErrorMessage(error));
    }
  }

  /**
   * 2. Confirms the PaymentIntent against the Stripe API, marks the reservation as
   * CONFIRMED, and registers the sold seats.
   */
  public async confirmPayment(userId: number, dto: ConfirmPaymentDTO): Promise<PaymentReceiptDTO> {
    this.assertStripeConfigured();
    const { reservationId, paymentIntentId } = dto;

    const reservation = await Reservation.findByPk(reservationId);
    if (!reservation) {
      throw new HttpError(404, 'Reservation not found.');
    }
    // Security: a user cannot confirm someone else's reservations
    if (reservation.userId !== userId) {
      throw new HttpError(403, 'You are not authorized to manage this reservation.');
    }

    const payment = await Payment.findOne({
      where: { reservationId: reservation.id, stripePaymentIntentId: paymentIntentId },
    });
    if (!payment) {
      throw new HttpError(404, 'Payment record not found for this reservation.');
    }

    // Idempotent: if already confirmed (e.g. via webhook), returns the receipt
    if (reservation.status === 'CONFIRMED' && payment.status === 'SUCCEEDED') {
      return this.buildReceiptDTO(reservation, payment);
    }
    if (reservation.status === 'CANCELLED' || payment.status === 'REFUNDED') {
      throw new HttpError(409, 'This reservation was cancelled.');
    }

    // Stripe is queried BEFORE checking expiration: previously, if the customer paid
    // at minute 9:59 and confirmed at 10:01, they were charged without getting tickets.
    let intent: Stripe.PaymentIntent;
    try {
      intent = await stripe.paymentIntents.retrieve(paymentIntentId, {
        expand: ['payment_method'],
      });
    } catch (error: any) {
      throw new HttpError(502, this.mapStripeErrorMessage(error));
    }

    if (intent.status !== 'succeeded') {
      if (new Date() > new Date(reservation.expiresAt)) {
        await reservation.update({ status: 'EXPIRED' });
        throw new HttpError(
          410,
          'The reservation expired after exceeding the 10-minute limit. Please select your seats again.',
        );
      }
      const reason =
        intent.last_payment_error?.message ||
        `Payment has not been completed yet (status: ${intent.status}).`;
      await payment.update({ status: 'FAILED', failureReason: reason });
      throw new HttpError(
        402,
        this.mapStripeErrorMessage(intent.last_payment_error || { message: reason }),
      );
    }

    // Extract non-sensitive brand and last 4 digits if they exist
    const pm = intent.payment_method as Stripe.PaymentMethod | null;
    await this.finalizeSuccessfulPayment(
      reservation.id,
      payment.id,
      intent,
      pm?.card?.brand ?? null,
      pm?.card?.last4 ?? null,
    );

    await reservation.reload();
    await payment.reload();
    return this.buildReceiptDTO(reservation, payment);
  }

  /**
   * 3. Processes asynchronous events sent by Stripe Webhooks.
   */
  public async handleStripeWebhook( rawBody: Buffer, signature: string ): Promise<{ received: boolean }> {
    if (!STRIPE_WEBHOOK_SECRET) {
      throw new HttpError(500, 'STRIPE_WEBHOOK_SECRET is not configured on the server.');
    }

    let event: Stripe.Event;
    try {
      event = stripe.webhooks.constructEvent(rawBody, signature, STRIPE_WEBHOOK_SECRET);
    } catch (err: any) {
      throw new HttpError(400, `Invalid Webhook signature: ${err.message}`);
    }

    switch (event.type) {
      case 'payment_intent.succeeded': {
        const intent = event.data.object as Stripe.PaymentIntent;
        const payment = await Payment.findOne({ where: { stripePaymentIntentId: intent.id } });
        if (payment) {
          try {
            await this.finalizeSuccessfulPayment(payment.reservationId, payment.id, intent, null, null);
          } catch (error) {
            // 409 = seats already sold (refunded). Stripe should not retry.
            if (!(error instanceof HttpError && error.status === 409)) throw error;
          }
        }
        break;
      }

      case 'payment_intent.payment_failed': {
        const intent = event.data.object as Stripe.PaymentIntent;
        const payment = await Payment.findOne({ where: { stripePaymentIntentId: intent.id } });
        if (payment && payment.status === 'PENDING') {
          await payment.update({
            status: 'FAILED',
            failureReason:
              intent.last_payment_error?.message || 'Payment declined by the card issuer.',
          });
        }
        break;
      }

      default:
        // Other Stripe events are acknowledged with 200 OK without action
        break;
    }

    return { received: true };
  }

  /**
   * 4. Receipt for a reservation belonging to the authenticated user.
   */
  public async getReceiptByReservation( userId: number, reservationId: number ): Promise<PaymentReceiptDTO> {
    const reservation = await Reservation.findByPk(reservationId);
    if (!reservation) {
      throw new HttpError(404, 'Reservation not found.');
    }
    if (reservation.userId !== userId) {
      throw new HttpError(403, 'You do not have permission to view this receipt.');
    }

    const payment = await Payment.findOne({
      where: { reservationId: reservation.id, status: 'SUCCEEDED' },
    });
    if (!payment) {
      throw new HttpError(404, 'No confirmed payment exists for this reservation.');
    }

    return this.buildReceiptDTO(reservation, payment);
  }

  /**
   * 5. Payment/receipt history for the authenticated user.
   */
  public async getUserPaymentHistory(userId: number): Promise<PaymentReceiptDTO[]> {
    const payments = await Payment.findAll({
      where: { userId },
      order: [['createdAt', 'DESC']],
    });
    // Single query for all reservations (previously one per payment)
    const reservations = await Reservation.findAll({
      where: { id: { [Op.in]: payments.map((payment) => payment.reservationId) } },
    });
    const byId = new Map(reservations.map((reservation) => [reservation.id, reservation]));

    return payments.flatMap((payment) => {
      const reservation = byId.get(payment.reservationId);
      return reservation ? [this.buildReceiptDTO(reservation, payment)] : [];
    });
  }

  /**
   * Atomic transaction: payment SUCCEEDED, reservation CONFIRMED, seats in
   * sold_seats, and locks removed.
   */
  public async finalizeSuccessfulPayment( reservationId: number, paymentId: number, intent: Stripe.PaymentIntent, brand: string | null, last4: string | null ): Promise<void> {
    let soldSeats: string[] = [];
    let showtimeId = 0;
    let conflict = false;

    try {
      await sequelize.transaction(async (transaction) => {
        // Row lock: if confirmation and webhook arrive at the same time,
        // the second waits and then sees the reservation already confirmed.
        const reservation = await Reservation.findByPk(reservationId, {
          transaction,
          lock: transaction.LOCK.UPDATE,
        });
        const payment = await Payment.findByPk(paymentId, {
          transaction,
          lock: transaction.LOCK.UPDATE,
        });
        if (!reservation || !payment) {
          throw new HttpError(404, 'Reservation or payment not found.');
        }
        if (reservation.status === 'CONFIRMED') {
          return;
        }

        // The charge must match the exact registered amount
        if (intent.amount !== toCents(Number(payment.amount))) {
          throw new HttpError(409, 'The charged amount does not match the reservation.');
        }

        await SoldSeat.bulkCreate(
          reservation.seatIds.map((seatLabel) => ({
            showtimeId: reservation.showtimeId,
            seatLabel,
            reservationId: reservation.id,
          })),
          { transaction },
        );

        await payment.update(
          {
            status: 'SUCCEEDED',
            paymentMethodBrand: brand ?? payment.paymentMethodBrand,
            cardLast4: last4 ?? payment.cardLast4,
            failureReason: null,
            paidAt: new Date(),
          },
          { transaction },
        );
        await reservation.update({ status: 'CONFIRMED' }, { transaction });
        await seatLockService.removeLocksForSale(
          reservation.showtimeId,
          reservation.seatIds,
          transaction,
        );

        soldSeats = reservation.seatIds;
        showtimeId = reservation.showtimeId;
      });
    } catch (error) {
      // The lock expired and another user bought the seat first: refund is issued
      if (error instanceof UniqueConstraintError) {
        conflict = true;
      } else {
        throw error;
      }
    }

    if (conflict) {
      await this.refundConflictingPayment(reservationId, paymentId, intent.id);
      throw new HttpError(
        409,
        'The seats have already been sold to someone else. Your payment has been refunded.',
      );
    }

    if (soldSeats.length > 0) {
      seatLockService.broadcast(showtimeId, soldSeats, 'SOLD');
      try {
        await ticketService.issueForReservation(reservationId);
      } catch (error) {
        // The payment is already recorded; the ticket can be requested again at
        // GET /api/tickets/reservation/:reservationId
        console.error(`[Payment] Ticket issuance failed for reservation ${reservationId}:`, error);
      }
    }
  }

  // A previous unfinished attempt by the same user for this showtime is cancelled,
  // also in Stripe, so that PaymentIntent can no longer be charged.
  private async cancelPreviousAttempts(userId: number, showtimeId: number): Promise<void> {
    const previous = await Reservation.findAll({
      where: { userId, showtimeId, status: 'PENDING' },
    });
    if (previous.length === 0) return;

    const payments = await Payment.findAll({
      where: {
        reservationId: { [Op.in]: previous.map((reservation) => reservation.id) },
        status: 'PENDING',
      },
    });
    for (const payment of payments) {
      try {
        await stripe.paymentIntents.cancel(payment.stripePaymentIntentId);
      } catch {
        // If it can no longer be cancelled (e.g. already charged), the webhook decides what to do
      }
      await payment.update({ status: 'FAILED', failureReason: 'Replaced by a new payment attempt' });
    }
    await Reservation.update(
      { status: 'CANCELLED' },
      { where: { id: { [Op.in]: previous.map((reservation) => reservation.id) } } },
    );
  }

  private async refundConflictingPayment( reservationId: number, paymentId: number, paymentIntentId: string ): Promise<void> {
    await stripe.refunds.create({ payment_intent: paymentIntentId });
    await Payment.update(
      { status: 'REFUNDED', failureReason: 'Seats already sold; payment refunded' },
      { where: { id: paymentId } },
    );
    await Reservation.update({ status: 'CANCELLED' }, { where: { id: reservationId } });
  }

  private buildReceiptDTO(reservation: Reservation, payment: Payment): PaymentReceiptDTO {
    return {
      paymentId: payment.id,
      reservationId: reservation.id,
      bookingId: payment.status === 'SUCCEEDED' ? buildBookingId(reservation.id) : null,
      receiptReference: payment.receiptReference,
      stripePaymentIntentId: payment.stripePaymentIntentId,
      amount: Number(payment.amount),
      currency: payment.currency,
      status: payment.status,
      showtimeId: reservation.showtimeId,
      seatIds: reservation.seatIds,
      paymentMethodBrand: payment.paymentMethodBrand ?? null,
      cardLast4: payment.cardLast4 ?? null,
      paidAt: payment.paidAt ?? null,
    };
  }
}

export const paymentService = new PaymentService();