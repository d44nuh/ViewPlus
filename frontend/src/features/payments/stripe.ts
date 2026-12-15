// '/pure' downloads Stripe.js only when loadStripe is called, not when the app opens
import { loadStripe } from '@stripe/stripe-js/pure'
import type { Appearance } from '@stripe/stripe-js'

// US-05: the publishable key goes in the frontend .env; the secret one only exists
// in the backend. Card data goes straight to Stripe, never to our server.
export const PUBLISHABLE_KEY = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY as string | undefined

// Stripe.js is loaded once, when this file is first imported (only the checkout uses it)
export const stripePromise = PUBLISHABLE_KEY ? loadStripe(PUBLISHABLE_KEY) : null

// Stripe's card form takes the colors of the Stitch design (it lives in an iframe)
export const APPEARANCE: Appearance = {
  theme: 'night',
  variables: {
    colorPrimary: '#E50914',
    colorBackground: '#23232D',
    colorText: '#F5F5F7',
    colorTextSecondary: '#A8A6B3',
    colorDanger: '#FF5449',
    fontFamily: 'Inter, system-ui, sans-serif',
    borderRadius: '6px',
  },
  rules: { '.Input': { border: '1px solid #3A3A48' }, '.Input:focus': { borderColor: '#E50914' } },
}
