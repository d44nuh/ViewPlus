export interface LockSeatsRequestDTO {
  showtimeId: string;
  seatIds: string[];
  sessionId: string; // Puede venir del token JWT (userId) o de una cookie/header de sesión
}

export interface ReleaseSeatsRequestDTO {
  showtimeId: string;
  seatIds: string[];
  sessionId: string;
}

export interface ExtendLockRequestDTO {
  showtimeId: string;
  seatIds: string[];
  sessionId: string;
}

export interface SeatLockResponseDTO {
  showtimeId: string;
  lockedSeats: string[];
  expiresAt: number; // Timestamp en milisegundos
  remainingSeconds: number;
}