import Stripe from 'stripe';
import { stripeConfig } from './env.ts';

export const isStripeConfigured = stripeConfig.secretKey.length > 0;

if (!isStripeConfigured) {
  console.warn(
    '[Stripe Config] STRIPE_SECRET_KEY is not defined: payments will respond with 503.',
  );
}

// If there is no key, the client is created but the payment service does not use it (503)
export const stripe = new Stripe(stripeConfig.secretKey || 'sk_test_not_configured', {
  typescript: true,
});

export const STRIPE_WEBHOOK_SECRET = stripeConfig.webhookSecret;
export const THEATER_CURRENCY = stripeConfig.currency;