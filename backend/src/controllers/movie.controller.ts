import type { Request, Response } from 'express';
import { matchedData } from 'express-validator';
import type { GetMoviesFilterDto } from '../dtos/movie.dto.ts';
import { sendError } from '../services/http.error.ts';
import { MovieService } from '../services/movie.service.ts';

export class MovieController {
  private movieService: MovieService;

  constructor() {
    this.movieService = new MovieService();
  }

  public getFilteredMovies = async (req: Request, res: Response): Promise<void> => {
    try {
      // matchedData: solo los filtros que pasaron la validación
      const filters = matchedData(req, { locations: ['query'] }) as GetMoviesFilterDto;
      const movies = await this.movieService.getFilteredMovies(filters);

      res.status(200).json({
        success: true,
        message: 'Billboard retrieved successfully',
        total: movies.length,
        data: movies,
      });
    } catch (error) {
      sendError(res, error);
    }
  };

  public getById = async (req: Request, res: Response): Promise<void> => {
    try {
      const movie = await this.movieService.findById(Number(req.params.id));
      if (!movie) {
        res.status(404).json({ success: false, message: 'Movie not found' });
        return;
      }
      res.status(200).json({
        success: true,
        message: 'Movie retrieved successfully',
        data: movie,
      });
    } catch (error) {
      sendError(res, error);
    }
  };
}
