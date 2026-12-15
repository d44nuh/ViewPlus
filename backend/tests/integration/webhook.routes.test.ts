import { describe, it, expect, vi, afterEach } from 'vitest';
import request from 'supertest';
import { createApp } from '../../src/app.ts';
import { stripe } from '../../src/config/stripe.ts';
import { Payment } from '../../src/models/index.ts';
import { paymentService } from '../../src/services/payment.service.ts';

const app = createApp();

function signedRequest(event: object) {
  const payload = JSON.stringify(event);
  const signature = stripe.webhooks.generateTestHeaderString({
    payload,
    secret: process.env.STRIPE_WEBHOOK_SECRET!,
  });
  return request(app)
    .post('/api/payments/webhook')
    .set('Content-Type', 'application/json')
    .set('stripe-signature', signature)
    .send(payload);
}

describe('Stripe Webhook (US-05)', () => {
  afterEach(() => vi.restoreAllMocks());

  it('accepts a valid signature even when express.json() is active for other routes', async () => {
    vi.spyOn(Payment, 'findOne').mockResolvedValue(null);
    const res = await signedRequest({
      id: 'evt_1',
      object: 'event',
      type: 'payment_intent.payment_failed',
      data: { object: { id: 'pi_unknown', object: 'payment_intent' } },
    });
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ received: true });
  });

  it('confirms the sale when payment_intent.succeeded arrives', async () => {
    vi.spyOn(Payment, 'findOne').mockResolvedValue({ id: 202, reservationId: 101 } as any);
    const finalize = vi.spyOn(paymentService, 'finalizeSuccessfulPayment').mockResolvedValue();

    const res = await signedRequest({
      id: 'evt_2',
      object: 'event',
      type: 'payment_intent.succeeded',
      data: { object: { id: 'pi_ok', object: 'payment_intent', amount: 9000 } },
    });
    expect(res.status).toBe(200);
    expect(finalize).toHaveBeenCalledWith(101, 202, expect.objectContaining({ id: 'pi_ok' }), null, null);
  });

  it('rejects a forged signature', async () => {
    const res = await request(app)
      .post('/api/payments/webhook')
      .set('Content-Type', 'application/json')
      .set('stripe-signature', 't=1,v1=falsa')
      .send('{"type":"payment_intent.succeeded"}');
    expect(res.status).toBe(400);
  });
});