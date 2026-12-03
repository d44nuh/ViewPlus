import { body } from 'express-validator';
import { MAX_ROWS, MAX_SEATS_PER_ROW } from '../services/seat.service.ts';

export const SEAT_LABEL = /^[A-Z][1-9][0-9]?$/;

export const seatLayoutValidator = [
  body('rows')
    .isInt({ min: 1, max: MAX_ROWS })
    .withMessage(`Rows must be between 1 and ${MAX_ROWS}`)
    .toInt(),
  body('seatsPerRow')
    .isInt({ min: 1, max: MAX_SEATS_PER_ROW })
    .withMessage(`Seats per row must be between 1 and ${MAX_SEATS_PER_ROW}`)
    .toInt(),
  body('accessibleSeats').optional().isArray().withMessage('accessibleSeats must be an array'),
  body('accessibleSeats.*').matches(SEAT_LABEL).withMessage('Seat labels must look like A1, B12'),
  body('disabledSeats').optional().isArray().withMessage('disabledSeats must be an array'),
  body('disabledSeats.*').matches(SEAT_LABEL).withMessage('Seat labels must look like A1, B12'),
];
