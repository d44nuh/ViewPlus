import { body } from 'express-validator';

export const showtimeBodyValidator = [
  body('movieId').isInt({ min: 1 }).withMessage('Invalid movieId').toInt(),
  body('auditoriumId').isInt({ min: 1 }).withMessage('Invalid auditoriumId').toInt(),
  body('startTime').isISO8601().withMessage('Invalid startTime'),
  body('price')
    .isFloat({ gt: 0, max: 10000 })
    .withMessage('Price must be greater than 0')
    .toFloat(),
]; 