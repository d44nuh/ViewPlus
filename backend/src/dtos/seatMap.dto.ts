import type { SeatType } from '../models/seat.model.ts';

// UNAVAILABLE: damaged seat or aisle (isActive = false)
// SOLD: sold (sold_seats table; populated upon confirmation of payment)
// LOCKED: blocked by another user (US-04)
// SELECTED: blocked by the user viewing the map (requiere token)
export type SeatStatus = 'AVAILABLE' | 'LOCKED' | 'SELECTED' | 'SOLD' | 'UNAVAILABLE';

export interface SeatMapSeatDTO {
  id: number;
  label: string;
  number: number;
  type: SeatType;
  status: SeatStatus;
}

export interface SeatMapRowDTO {
  row: string;
  seats: SeatMapSeatDTO[];
}

export interface SeatMapSummaryDTO {
  total: number;
  available: number;
  locked: number;
  selected: number;
  sold: number;
  unavailable: number;
}

export interface SeatMapResponseDTO {
  showtime: {
    id: number;
    movieId: number;
    movieTitle: string;
    auditoriumId: number;
    auditoriumName: string;
    startTime: Date;
    price: number;
  };
  summary: SeatMapSummaryDTO;
  rows: SeatMapRowDTO[];
}

export interface SeatLayoutRequestDTO {
  rows: number;
  seatsPerRow: number;
  accessibleSeats?: string[];
  disabledSeats?: string[];
}
