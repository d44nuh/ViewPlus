import { query } from 'express-validator';

export const MOVIE_STATUSES = ['cartelera', 'proximamente', 'finalizada'];

export const billboardFilterValidator = [
  query('genre')
    .optional()
    .isString()
    .trim()
    .isLength({ min: 1, max: 60 })
    .withMessage('Genre must be a string of up to 60 characters'),

  query('date')
    .optional()
    .isDate({ format: 'YYYY-MM-DD', strictMode: true })
    .withMessage('Invalid date format. Must be YYYY-MM-DD'),

  query('status')
    .optional()
    .isIn(MOVIE_STATUSES)
    .withMessage('Status must be: cartelera, proximamente, or finalizada'),

  query('search')
    .optional()
    .isString()
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Search term must be a string of up to 100 characters'),
];
