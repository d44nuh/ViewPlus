// US-06: digital tickets with QR (the backend issues them when the payment is confirmed)

export type Ticket = {
  id: number
  reservationId: number
  bookingId: string
  transactionId: string
  movieTitle: string
  auditorium: string
  date: string
  showtime: string
  seats: string[]
  qrCode: string
  qrImage: string
  status: 'ISSUED' | 'USED'
  usedAt: string | null
}

export type ValidationResult = {
  message: string
  data: Ticket
}
