export interface SeatHold {
  showtimeId: string;
  seatId: string;
  sessionId: string;
  expiresAt: number;
  timeoutId: NodeJS.Timeout;
}

// Estructura: Map< showtimeId, seatId, SeatHold>
export const activeLocksStore = new Map<string, SeatHold>();