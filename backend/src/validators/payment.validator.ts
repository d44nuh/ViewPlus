import { body, param } from 'express-validator';
import { MAX_SEATS_PER_USER } from '../services/seatLock.service.ts';
import { SEAT_LABEL } from './seat.validator.ts';

export const createPaymentIntentValidator = [
  body('showtimeId')
    .isInt({ min: 1 })
    .withMessage('showtimeId must be a positive integer.')
    .toInt(),
  body('seatIds')
    .isArray({ min: 1, max: MAX_SEATS_PER_USER })
    .withMessage(`seatIds must be an array of 1 to ${MAX_SEATS_PER_USER} seats.`),
  body('seatIds.*')
    .isString()
    .matches(SEAT_LABEL)
    .withMessage('Each seat must follow the format A1, B12.'),
];

export const confirmPaymentValidator = [
  body('reservationId')
    .isInt({ min: 1 })
    .withMessage('reservationId must be a positive integer.')
    .toInt(),
  body('paymentIntentId')
    .isString()
    .trim()
    .matches(/^pi_[A-Za-z0-9_]+$/)
    .withMessage('Invalid paymentIntentId.'),
];

export const reservationIdParamValidator = [
  param('reservationId')
    .isInt({ min: 1 })
    .withMessage('reservationId must be a positive integer.'),
];