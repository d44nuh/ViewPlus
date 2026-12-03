import { Op } from 'sequelize';
import { sequelize } from '../config/database.ts';
import { Auditorium, Seat, Showtime } from '../models/index.ts';
import type { SeatType } from '../models/seat.model.ts';
import type { SeatLayoutRequestDTO } from '../dtos/seatMap.dto.ts';
import { HttpError } from './http.error.ts';

export const MAX_ROWS = 26; // A-Z
export const MAX_SEATS_PER_ROW = 40;

export interface SeatLayoutItem {
  auditoriumId: number;
  row: string;
  number: number;
  label: string;
  type: SeatType;
  isActive: boolean;
}

export function rowLabel(index: number): string {
  return String.fromCharCode(65 + index);
}

export function generateLayout(
  auditoriumId: number,
  data: SeatLayoutRequestDTO,
): SeatLayoutItem[] {
  const accessible = new Set(data.accessibleSeats ?? []);
  const disabled = new Set(data.disabledSeats ?? []);

  const seats: SeatLayoutItem[] = [];
  for (let r = 0; r < data.rows; r++) {
    const row = rowLabel(r);
    for (let n = 1; n <= data.seatsPerRow; n++) {
      const label = `${row}${n}`;
      seats.push({
        auditoriumId,
        row,
        number: n,
        label,
        type: accessible.has(label) ? 'accessible' : 'standard',
        isActive: !disabled.has(label),
      });
    }
  }

  const validLabels = new Set(seats.map((seat) => seat.label));
  const unknown = [...accessible, ...disabled].filter(
    (label) => !validLabels.has(label),
  );
  if (unknown.length > 0) {
    throw new HttpError(
      400,
      `Seats outside the layout: ${[...new Set(unknown)].join(', ')}`,
    );
  }

  const overlap = [...accessible].filter((label) => disabled.has(label));
  if (overlap.length > 0) {
    throw new HttpError(
      400,
      `Seats cannot be accessible and disabled: ${overlap.join(', ')}`,
    );
  }

  return seats;
}

export class SeatService {
  public async createLayout(auditoriumId: number, data: SeatLayoutRequestDTO) {
    const auditorium = await Auditorium.findByPk(auditoriumId);
    if (!auditorium) {
      throw new HttpError(404, 'Auditorium not found');
    }

    const layout = generateLayout(auditorium.id, data);
    const activeSeats = layout.filter((seat) => seat.isActive).length;
    if (activeSeats !== auditorium.capacity) {
      throw new HttpError(
        409,
        `Layout has ${activeSeats} active seats but auditorium capacity is ${auditorium.capacity}`,
      );
    }

    const futureShowtimes = await Showtime.count({
      where: { auditoriumId: auditorium.id, endTime: { [Op.gt]: new Date() } },
    });
    if (futureShowtimes > 0) {
      throw new HttpError(409, 'Auditorium has active or future showtimes');
    }

    return sequelize.transaction(async (transaction) => {
      await Seat.destroy({ where: { auditoriumId: auditorium.id }, transaction });
      return Seat.bulkCreate(layout, { transaction });
    });
  }

  public async findByAuditorium(auditoriumId: number) {
    const auditorium = await Auditorium.findByPk(auditoriumId);
    if (!auditorium) {
      throw new HttpError(404, 'Auditorium not found');
    }
    return Seat.findAll({
      where: { auditoriumId: auditorium.id },
      order: [
        ['row', 'ASC'],
        ['number', 'ASC'],
      ],
    });
  }
}
