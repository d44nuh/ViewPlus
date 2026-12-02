import { body } from 'express-validator';
//validators for mail format and password
export const loginValidationRules = [
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required.')
    .isEmail()
    .withMessage('Invalid email format.')
    .toLowerCase(),
  body('password').isString().notEmpty().withMessage('Password is required.'),
];
