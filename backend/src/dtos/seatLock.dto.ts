// The lock owner is no longer provided in the request body; it is taken from the JWT (req.user.id).
export interface SeatLockRequestDTO {
  showtimeId: number;
  seatIds: string[];
}

export interface SeatLockResponseDTO {
  showtimeId: number;
  lockedSeats: string[];
  expiresAt: number; // Timestamp in miliseconds
  remainingSeconds: number;
}
