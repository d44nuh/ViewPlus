import { Auditorium, Movie, Seat, Showtime, SoldSeat } from '../models/index.ts';
import type { SeatType } from '../models/seat.model.ts';
import type { SeatMapResponseDTO, SeatMapRowDTO, SeatMapSummaryDTO, SeatStatus } from '../dtos/seatMap.dto.ts';
import { HttpError } from './http.error.ts';
import { seatLockService, type ActiveSeatLock } from './seatLock.service.ts';

export interface SeatInput {
  id: number;
  row: string;
  number: number;
  label: string;
  type: SeatType;
  isActive: boolean;
}

// Priority: UNAVAILABLE > SOLD > SELECTED/LOCKED > AVAILABLE
export function resolveSeatStatus( seat: SeatInput, sold: Set<string>, locks: Map<string, number>, userId?: number ): SeatStatus {
  if (!seat.isActive) return 'UNAVAILABLE';
  if (sold.has(seat.label)) return 'SOLD';
  const lockOwner = locks.get(seat.label);
  if (lockOwner !== undefined) {
    return userId !== undefined && lockOwner === userId ? 'SELECTED' : 'LOCKED';
  }
  return 'AVAILABLE';
}

export function buildSeatMap( seats: SeatInput[], soldLabels: string[], activeLocks: ActiveSeatLock[], userId?: number ): { summary: SeatMapSummaryDTO; rows: SeatMapRowDTO[] } {
  const sold = new Set(soldLabels);
  const locks = new Map(activeLocks.map((lock) => [lock.seatId, lock.userId]));

  const summary: SeatMapSummaryDTO = {
    total: seats.length,
    available: 0,
    locked: 0,
    selected: 0,
    sold: 0,
    unavailable: 0,
  };

  const rowsMap = new Map<string, SeatMapRowDTO>();
  const sorted = [...seats].sort(
    (a, b) => a.row.localeCompare(b.row) || a.number - b.number,
  );

  for (const seat of sorted) {
    const status = resolveSeatStatus(seat, sold, locks, userId);
    const key = status.toLowerCase() as keyof Omit<SeatMapSummaryDTO, 'total'>;
    summary[key]++;

    let row = rowsMap.get(seat.row);
    if (!row) {
      row = { row: seat.row, seats: [] };
      rowsMap.set(seat.row, row);
    }
    row.seats.push({
      id: seat.id,
      label: seat.label,
      number: seat.number,
      type: seat.type,
      status,
    });
  }

  return { summary, rows: [...rowsMap.values()] };
}

export class SeatMapService {
  // userId (optional) comes from the JWT: their locked seats appear as SELECTED
  public async getSeatMap(showtimeId: number, userId?: number): Promise<SeatMapResponseDTO> {
    const showtime = await Showtime.findByPk(showtimeId);
    if (!showtime) {
      throw new HttpError(404, 'Showtime not found');
    }
    if (showtime.startTime <= new Date()) {
      throw new HttpError(409, 'Showtime has already started');
    }

    const [movie, auditorium] = await Promise.all([
      Movie.findByPk(showtime.movieId),
      Auditorium.findByPk(showtime.auditoriumId),
    ]);
    if (!movie || !auditorium) {
      throw new HttpError(404, 'Movie or auditorium not found');
    }

    const seats = await Seat.findAll({ where: { auditoriumId: auditorium.id }, raw: true });
    if (seats.length === 0) {
      throw new HttpError(409, 'Auditorium has no seat layout');
    }

    // Sold: sold_seats table (US-05). Locked: seat_locks table (US-04).
    const [soldSeats, activeLocks] = await Promise.all([
      SoldSeat.findAll({ where: { showtimeId: showtime.id }, attributes: ['seatLabel'], raw: true }),
      seatLockService.getActiveLocks(showtime.id),
    ]);

    const { summary, rows } = buildSeatMap(
      seats as SeatInput[],
      soldSeats.map((seat) => seat.seatLabel),
      activeLocks,
      userId,
    );

    return {
      showtime: {
        id: showtime.id,
        movieId: movie.id,
        movieTitle: movie.title,
        auditoriumId: auditorium.id,
        auditoriumName: auditorium.name,
        startTime: showtime.startTime,
        price: Number(showtime.price),
      },
      summary,
      rows,
    };
  }
}