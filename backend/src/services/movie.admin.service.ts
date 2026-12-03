import { Op } from 'sequelize';
import { Movie } from '../models/movie.model.ts';
import { Showtime } from '../models/showtime.model.ts';
import { HttpError } from './http.error.ts';

export interface MovieData {
  title: string;
  synopsis: string;
  durationMinutes: number;
  genre: string;
  rating: string;
  status: 'cartelera' | 'proximamente' | 'finalizada';
  releaseDate: string | null;
  posterUrl: string | null;
}

export class MovieAdminService {
  public async create(data: MovieData) {
    return Movie.create(data);
  }

  public async findAll() {
    return Movie.findAll();
  }

  public async findById(id: number) {
    return Movie.findByPk(id);
  }

  public async update(id: number, data: MovieData) {
    const movie = await Movie.findByPk(id);
    if (!movie) {
      return null;
    }
    // Changing the duration would cause the endTime of already scheduled showtimes to be calculated incorrectly
    if (data.durationMinutes !== movie.durationMinutes) {
      const futureShowtimes = await Showtime.count({
        where: { movieId: movie.id, endTime: { [Op.gt]: new Date() } },
      });
      if (futureShowtimes > 0) {
        throw new HttpError(
          409,
          'Cannot change duration of a movie with active or future showtimes',
        );
      }
    }
    return movie.update(data);
  }

  public async delete(id: number) {
    const movie = await Movie.findByPk(id);
    if (!movie) {
      return false;
    }
    // Every showtime (including past ones) has associated sales and history.
    // To remove it from the lineup, use status = 'completed'.
    const showtimes = await Showtime.count({ where: { movieId: movie.id } });
    if (showtimes > 0) {
      throw new HttpError(
        409,
        'Movie has showtimes; set its status to "finalizada" instead of deleting it',
      );
    }
    await movie.destroy();
    return true;
  }
}