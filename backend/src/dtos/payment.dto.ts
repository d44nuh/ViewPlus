// The client no longer sends amount, currency, or sessionId:
// the amount is calculated using the showtime price and the owner comes from the JWT.
export interface CreatePaymentIntentDTO {
  showtimeId: number;
  seatIds: string[];
}

export interface ConfirmPaymentDTO {
  reservationId: number;
  paymentIntentId: string;
}

export interface PaymentIntentResponseDTO {
  reservationId: number;
  paymentId: number;
  clientSecret: string;
  paymentIntentId: string;
  receiptReference: string;
  amount: number;
  currency: string;
  expiresAt: string;
}

export interface PaymentReceiptDTO {
  paymentId: number;
  reservationId: number;
  bookingId: string | null;
  receiptReference: string;
  stripePaymentIntentId: string;
  amount: number;
  currency: string;
  status: string;
  showtimeId: number;
  seatIds: string[];
  paymentMethodBrand: string | null;
  cardLast4: string | null;
  paidAt: Date | null;
}