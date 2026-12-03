import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { UniqueConstraintError } from 'sequelize';
import { sequelize } from '../../src/config/database.ts';
import { stripe } from '../../src/config/stripe.ts';
import { Payment, Reservation, Showtime, SoldSeat } from '../../src/models/index.ts';
import { calculateTotal, PaymentService, toCents } from '../../src/services/payment.service.ts';
import { seatLockService } from '../../src/services/seatLock.service.ts';

const future = () => new Date(Date.now() + 24 * 60 * 60 * 1000);

describe('Amount calculation (US-05)', () => {
  it('multiplies price by seats and rounds to cents', () => {
    expect(calculateTotal(85.5, 3)).toBe(256.5);
    expect(calculateTotal(0.1, 3)).toBe(0.3);
    expect(toCents(256.5)).toBe(25650);
  });
});

describe('PaymentService (US-05)', () => {
  let service: PaymentService;

  beforeEach(() => {
    service = new PaymentService();
    // The transaction executes the callback with a mock object (no DB)
    vi.spyOn(sequelize, 'transaction').mockImplementation((async (cb: any) =>
      cb({ LOCK: { UPDATE: 'UPDATE' } })) as any);
  });
  afterEach(() => vi.restoreAllMocks());

  describe('createPaymentIntent', () => {
    it('calculates the amount on the server using the showtime price', async () => {
      vi.spyOn(Showtime, 'findByPk').mockResolvedValue({ id: 10, price: 90, startTime: future() } as any);
      const expiry = new Date(Date.now() + 300_000);
      vi.spyOn(seatLockService, 'getValidLockExpiry').mockResolvedValue(expiry);
      vi.spyOn(Reservation, 'findAll').mockResolvedValue([]);
      vi.spyOn(Reservation, 'create').mockResolvedValue({ id: 101, update: vi.fn() } as any);
      vi.spyOn(Payment, 'create').mockResolvedValue({ id: 202 } as any);
      const create = vi
        .spyOn(stripe.paymentIntents, 'create')
        .mockResolvedValue({ id: 'pi_123', client_secret: 'pi_123_secret' } as any);

      const result = await service.createPaymentIntent(1, { showtimeId: 10, seatIds: ['A1', 'A2', 'A1'] });

      // Duplicate A1 counts once: 2 seats x $90
      expect(create).toHaveBeenCalledWith(
        expect.objectContaining({ amount: 18000, currency: 'mxn' }),
      );
      expect(result).toMatchObject({ reservationId: 101, paymentId: 202, amount: 180 });
      expect(result.expiresAt).toBe(expiry.toISOString());
    });

    it('cancels the previous pending payment intent in Stripe', async () => {
      vi.spyOn(Showtime, 'findByPk').mockResolvedValue({ id: 10, price: 90, startTime: future() } as any);
      vi.spyOn(seatLockService, 'getValidLockExpiry').mockResolvedValue(new Date(Date.now() + 1000));
      vi.spyOn(Reservation, 'findAll').mockResolvedValue([{ id: 50 }] as any);
      const oldPayment = { stripePaymentIntentId: 'pi_old', update: vi.fn() };
      vi.spyOn(Payment, 'findAll').mockResolvedValue([oldPayment] as any);
      const cancel = vi.spyOn(stripe.paymentIntents, 'cancel').mockResolvedValue({} as any);
      const cancelReservations = vi.spyOn(Reservation, 'update').mockResolvedValue([1] as any);
      vi.spyOn(Reservation, 'create').mockResolvedValue({ id: 101, update: vi.fn() } as any);
      vi.spyOn(Payment, 'create').mockResolvedValue({ id: 202 } as any);
      vi.spyOn(stripe.paymentIntents, 'create').mockResolvedValue({ id: 'pi_new', client_secret: 's' } as any);

      await service.createPaymentIntent(1, { showtimeId: 10, seatIds: ['A1'] });

      expect(cancel).toHaveBeenCalledWith('pi_old');
      expect(oldPayment.update).toHaveBeenCalledWith(expect.objectContaining({ status: 'FAILED' }));
      expect(cancelReservations).toHaveBeenCalledWith({ status: 'CANCELLED' }, expect.anything());
    });

    it('responds with 410 if seats are not locked by the user', async () => {
      vi.spyOn(Showtime, 'findByPk').mockResolvedValue({ id: 10, price: 90, startTime: future() } as any);
      vi.spyOn(seatLockService, 'getValidLockExpiry').mockResolvedValue(null);
      await expect(
        service.createPaymentIntent(1, { showtimeId: 10, seatIds: ['A1'] }),
      ).rejects.toMatchObject({ status: 410 });
    });

    it('responds with 404 if showtime does not exist', async () => {
      vi.spyOn(Showtime, 'findByPk').mockResolvedValue(null);
      await expect(
        service.createPaymentIntent(1, { showtimeId: 99, seatIds: ['A1'] }),
      ).rejects.toMatchObject({ status: 404 });
    });

    it('cancels the reservation and responds with 402 if Stripe declines', async () => {
      vi.spyOn(Showtime, 'findByPk').mockResolvedValue({ id: 10, price: 90, startTime: future() } as any);
      vi.spyOn(seatLockService, 'getValidLockExpiry').mockResolvedValue(new Date(Date.now() + 1000));
      vi.spyOn(Reservation, 'findAll').mockResolvedValue([]);
      const update = vi.fn();
      vi.spyOn(Reservation, 'create').mockResolvedValue({ id: 101, update } as any);
      vi.spyOn(stripe.paymentIntents, 'create').mockRejectedValue({ code: 'card_declined' });

      await expect(
        service.createPaymentIntent(1, { showtimeId: 10, seatIds: ['A1'] }),
      ).rejects.toMatchObject({ status: 402 });
      expect(update).toHaveBeenCalledWith({ status: 'CANCELLED' });
    });
  });

  describe('confirmPayment', () => {
    const reservationData = () => ({
      id: 101,
      userId: 1,
      showtimeId: 10,
      seatIds: ['A1'],
      status: 'PENDING',
      expiresAt: new Date(Date.now() - 1000), // already expired
      update: vi.fn(),
      reload: vi.fn(),
    });

    it('does not allow confirming another user\'s reservations (403)', async () => {
      vi.spyOn(Reservation, 'findByPk').mockResolvedValue({ ...reservationData(), userId: 2 } as any);
      await expect(
        service.confirmPayment(1, { reservationId: 101, paymentIntentId: 'pi_1' }),
      ).rejects.toMatchObject({ status: 403 });
    });

    it('if payment already succeeded, sells even if lock expired (does not charge without tickets)', async () => {
      const reservation = reservationData();
      const payment = { id: 202, amount: 90, status: 'PENDING', update: vi.fn(), reload: vi.fn() };
      vi.spyOn(Reservation, 'findByPk').mockResolvedValue(reservation as any);
      vi.spyOn(Payment, 'findOne').mockResolvedValue(payment as any);
      vi.spyOn(stripe.paymentIntents, 'retrieve').mockResolvedValue({
        id: 'pi_1',
        status: 'succeeded',
        amount: 9000,
        payment_method: { card: { brand: 'visa', last4: '4242' } },
      } as any);
      const finalize = vi.spyOn(service, 'finalizeSuccessfulPayment').mockResolvedValue();

      await service.confirmPayment(1, { reservationId: 101, paymentIntentId: 'pi_1' });

      expect(finalize).toHaveBeenCalledWith(101, 202, expect.anything(), 'visa', '4242');
      expect(reservation.update).not.toHaveBeenCalledWith({ status: 'EXPIRED' });
    });

    it('marks EXPIRED (410) if not charged and 10 minutes have passed', async () => {
      const reservation = reservationData();
      vi.spyOn(Reservation, 'findByPk').mockResolvedValue(reservation as any);
      vi.spyOn(Payment, 'findOne').mockResolvedValue({ id: 202, status: 'PENDING', update: vi.fn() } as any);
      vi.spyOn(stripe.paymentIntents, 'retrieve').mockResolvedValue({
        id: 'pi_1',
        status: 'requires_payment_method',
      } as any);

      await expect(
        service.confirmPayment(1, { reservationId: 101, paymentIntentId: 'pi_1' }),
      ).rejects.toMatchObject({ status: 410 });
      expect(reservation.update).toHaveBeenCalledWith({ status: 'EXPIRED' });
    });
  });

  describe('finalizeSuccessfulPayment', () => {
    const intent = { id: 'pi_1', amount: 9000 } as any;

    it('registers sold seats and confirms', async () => {
      const reservation = { id: 101, showtimeId: 10, seatIds: ['A1'], status: 'PENDING', update: vi.fn() };
      const payment = { id: 202, amount: 90, update: vi.fn() };
      vi.spyOn(Reservation, 'findByPk').mockResolvedValue(reservation as any);
      vi.spyOn(Payment, 'findByPk').mockResolvedValue(payment as any);
      const sold = vi.spyOn(SoldSeat, 'bulkCreate').mockResolvedValue([] as any);
      vi.spyOn(seatLockService, 'removeLocksForSale').mockResolvedValue();

      await service.finalizeSuccessfulPayment(101, 202, intent, 'visa', '4242');

      expect(sold).toHaveBeenCalledWith(
        [{ showtimeId: 10, seatLabel: 'A1', reservationId: 101 }],
        expect.anything(),
      );
      expect(reservation.update).toHaveBeenCalledWith({ status: 'CONFIRMED' }, expect.anything());
    });

    it('is idempotent: if already confirmed it does not sell again', async () => {
      vi.spyOn(Reservation, 'findByPk').mockResolvedValue({ id: 101, status: 'CONFIRMED' } as any);
      vi.spyOn(Payment, 'findByPk').mockResolvedValue({ id: 202 } as any);
      const sold = vi.spyOn(SoldSeat, 'bulkCreate');

      await service.finalizeSuccessfulPayment(101, 202, intent, null, null);
      expect(sold).not.toHaveBeenCalled();
    });

    it('if seat was already sold to someone else, refunds and responds with 409', async () => {
      vi.spyOn(Reservation, 'findByPk').mockResolvedValue({
        id: 101, showtimeId: 10, seatIds: ['A1'], status: 'PENDING', update: vi.fn(),
      } as any);
      vi.spyOn(Payment, 'findByPk').mockResolvedValue({ id: 202, amount: 90, update: vi.fn() } as any);
      vi.spyOn(SoldSeat, 'bulkCreate').mockRejectedValue(new UniqueConstraintError({}));
      const refund = vi.spyOn(stripe.refunds, 'create').mockResolvedValue({} as any);
      vi.spyOn(Payment, 'update').mockResolvedValue([1] as any);
      vi.spyOn(Reservation, 'update').mockResolvedValue([1] as any);

      await expect(
        service.finalizeSuccessfulPayment(101, 202, intent, null, null),
      ).rejects.toMatchObject({ status: 409 });
      expect(refund).toHaveBeenCalledWith({ payment_intent: 'pi_1' });
    });

    it('rejects if charged amount does not match registered amount', async () => {
      vi.spyOn(Reservation, 'findByPk').mockResolvedValue({
        id: 101, showtimeId: 10, seatIds: ['A1'], status: 'PENDING',
      } as any);
      vi.spyOn(Payment, 'findByPk').mockResolvedValue({ id: 202, amount: 90 } as any);

      await expect(
        service.finalizeSuccessfulPayment(101, 202, { id: 'pi_1', amount: 100 } as any, null, null),
      ).rejects.toMatchObject({ status: 409 });
    });
  });
});