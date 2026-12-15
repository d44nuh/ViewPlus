import { body, param } from 'express-validator';

export const validateQrValidator = [
  body('qrCode')
    .isString()
    .trim()
    .isLength({ min: 10, max: 512 })
    .withMessage('qrCode is required'),
];

export const bookingIdParamValidator = param('bookingId')
  .matches(/^VP-\d{6,}$/)
  .withMessage('Invalid bookingId');

export const reservationIdParamValidator = param('reservationId')
  .isInt({ min: 1 })
  .withMessage('reservationId must be a positive integer');
