import { Router } from 'express';
import { SeatAdminController } from '../controllers/seat.admin.controller.ts';
import { validate } from '../middlewares/validate.middleware.ts';
import { idParamValidator } from '../validators/id.validator.ts';
import { seatLayoutValidator } from '../validators/seat.validator.ts';


const router = Router();
const seatController = new SeatAdminController();

router.post(
  '/:id/seats',
  idParamValidator,
  seatLayoutValidator,
  validate,
  seatController.createLayout,
);
router.get('/:id/seats', idParamValidator, validate, seatController.getLayout);

export default router;
