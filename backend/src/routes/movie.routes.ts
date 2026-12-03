import { Router } from 'express';
import { MovieController } from '../controllers/movie.controller.ts';
import { validate } from '../middlewares/validate.middleware.ts';
import { idParamValidator } from '../validators/id.validator.ts';
import { billboardFilterValidator } from '../validators/movie.validator.ts';

const router = Router();
const movieController = new MovieController();

router.get('/', billboardFilterValidator, validate, movieController.getFilteredMovies);
router.get('/:id', idParamValidator, validate, movieController.getById);

export default router;