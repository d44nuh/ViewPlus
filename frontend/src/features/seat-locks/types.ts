// US-04: temporary seat hold (10 minutes) and real-time updates

export type LockResult = {
  showtimeId: number
  lockedSeats: string[]
  expiresAt: number // milliseconds
  remainingSeconds: number
}

export type SeatLock = {
  seatId: string
  expiresAt: number
}

export type SeatUpdateEvent = {
  type: 'INITIAL_STATE' | 'SEAT_UPDATE'
  seatIds?: string[]
  status?: 'LOCKED' | 'AVAILABLE' | 'EXPIRED' | 'SOLD'
}
