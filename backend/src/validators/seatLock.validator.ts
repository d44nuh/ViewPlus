import { body, param } from 'express-validator';
import { MAX_SEATS_PER_USER } from '../services/seatLock.service.ts';
import { SEAT_LABEL } from './seat.validator.ts';

// It used to be a manually written middleware; now it uses express-validator like the rest.
export const seatLockBodyValidator = [
  body('showtimeId')
    .isInt({ min: 1 })
    .withMessage('El showtimeId es obligatorio y debe ser un entero positivo.')
    .toInt(),
  body('seatIds')
    .isArray({ min: 1, max: MAX_SEATS_PER_USER })
    .withMessage(
      `Debes seleccionar entre 1 y ${MAX_SEATS_PER_USER} asientos (regla de negocio).`,
    ),
  body('seatIds.*')
    .isString()
    .matches(SEAT_LABEL)
    .withMessage('Cada asiento debe tener el formato A1, B12.'),
];

export const showtimeIdParamValidator = param('showtimeId')
  .isInt({ min: 1 })
  .withMessage('showtimeId must be a positive integer');
