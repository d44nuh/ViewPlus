import { Op } from 'sequelize';
import type { WhereOptions } from 'sequelize';
import { Movie, Showtime } from '../models/index.ts';
import type { GetMoviesFilterDto } from '../dtos/movie.dto.ts';

function escapeLike(value: string): string {
  return value.replace(/[\\%_]/g, (char) => `\\${char}`);
}

// Range [00:00, 24:00) Day in the server
export function dayRange(date: string): { start: Date; end: Date } {
  const start = new Date(`${date}T00:00:00`);
  const end = new Date(start);
  end.setDate(end.getDate() + 1);
  return { start, end };
}

export class MovieService {
  public async getFilteredMovies(filters: GetMoviesFilterDto) {
    const movieWhere: WhereOptions = {};
    if (filters.genre) movieWhere.genre = filters.genre;
    if (filters.status) movieWhere.status = filters.status;
    if (filters.search) {
      movieWhere.title = { [Op.like]: `%${escapeLike(filters.search)}%` };
    }

    const now = new Date();
    let showtimeWhere: WhereOptions = { startTime: { [Op.gt]: now } };
    if (filters.date) {
      const { start, end } = dayRange(filters.date);
      const from = start > now ? start : now;
      showtimeWhere = { startTime: { [Op.gte]: from, [Op.lt]: end } };
    }

    return Movie.findAll({
      where: movieWhere,
      include: [
        {
          model: Showtime,
          as: 'showtimes',
          attributes: ['id', 'auditoriumId', 'startTime', 'price'],
          where: showtimeWhere,
          // Con filtro de fecha solo salen películas que tienen funciones ese día
          required: Boolean(filters.date),
        },
      ],
      order: [
        ['title', 'ASC'],
        [{ model: Showtime, as: 'showtimes' }, 'startTime', 'ASC'],
      ],
    });
  }

  public async findById(id: number) {
    return Movie.findByPk(id, {
      include: [
        {
          model: Showtime,
          as: 'showtimes',
          attributes: ['id', 'auditoriumId', 'startTime', 'price'],
          where: { startTime: { [Op.gt]: new Date() } },
          required: false,
        },
      ],
      order: [[{ model: Showtime, as: 'showtimes' }, 'startTime', 'ASC']],
    });
  }
}