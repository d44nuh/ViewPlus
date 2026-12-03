import { Op } from 'sequelize';
import { Auditorium, Showtime } from '../models/index.ts';
import { HttpError } from './http.error.ts';

export interface AuditoriumData {
  name: string;
  capacity: number;
}

export class AuditoriumService {
  public async create(data: AuditoriumData) {
    return Auditorium.create(data);
  }

  public async findAll() {
    return Auditorium.findAll(); 
  }

  public async findById(id: number) {
    return Auditorium.findByPk(id);
  }

  public async update(id: number, data: AuditoriumData) {
    const auditorium = await Auditorium.findByPk(id);
    if (!auditorium) {
      return null;
    }
    // The capacity cannot be changed if there are upcoming showtimes
    if (data.capacity !== auditorium.capacity) {
      const futureShowtimes = await Showtime.count({
        where: { auditoriumId: auditorium.id, endTime: { [Op.gt]: new Date() } },
      });
      if (futureShowtimes > 0) {
        throw new HttpError(
          409,
          'Cannot change capacity of an auditorium with active or future showtimes',
        );
      }
    }
    return auditorium.update(data);
  }

  public async delete(id: number) {
    const auditorium = await Auditorium.findByPk(id);
    if (!auditorium) {
      return false;
    }
    // Past showtimes also have associated sales (RESTRICT foreign key)
    const showtimes = await Showtime.count({ where: { auditoriumId: auditorium.id } });
    if (showtimes > 0) {
      throw new HttpError(409, 'Auditorium has showtimes and cannot be deleted');
    }
    await auditorium.destroy();
    return true;
  }
}