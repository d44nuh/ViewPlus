// US-05: Stripe payment. The backend calculates the amount; only the
// showtime and the seats are sent from here.

export type PaymentIntent = {
  reservationId: number
  paymentId: number
  clientSecret: string
  paymentIntentId: string
  receiptReference: string
  amount: number
  currency: string
  expiresAt: string
}

export type Receipt = {
  paymentId: number
  reservationId: number
  receiptReference: string
  stripePaymentIntentId: string
  amount: number
  currency: string
  status: 'PENDING' | 'SUCCEEDED' | 'FAILED' | 'REFUNDED'
  showtimeId: number
  seatIds: string[]
  paymentMethodBrand: string | null
  cardLast4: string | null
  paidAt: string | null
  bookingId?: string | null
}
