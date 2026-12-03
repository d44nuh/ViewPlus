import { Router } from 'express';
import { SeatMapController } from '../controllers/seatMap.controller.ts';
import { optionalAuthenticateJWT } from '../middlewares/auth.middleware.ts';
import { validate } from '../middlewares/validate.middleware.ts';
import { idParamValidator } from '../validators/id.validator.ts';

const router = Router();
const seatMapController = new SeatMapController();

router.get('/:id/seats', optionalAuthenticateJWT, idParamValidator, validate, seatMapController.getSeatMap);

export default router;
