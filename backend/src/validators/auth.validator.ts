import { body } from 'express-validator';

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

// bcrypt only uses the first 72 bytes of a password, so longer values are rejected
// instead of being silently truncated.
export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 72;

export const registerValidationRules = [
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required.')
    .isEmail()
    .withMessage('Invalid email format.')
    // The email column is VARCHAR(255)
    .isLength({ max: 254 })
    .withMessage('Email is too long.')
    .toLowerCase(),
  body('password')
    .isString()
    .withMessage('Password is required.')
    .isLength({ min: PASSWORD_MIN_LENGTH, max: PASSWORD_MAX_LENGTH })
    .withMessage(
      `Password must be between ${PASSWORD_MIN_LENGTH} and ${PASSWORD_MAX_LENGTH} characters.`,
    )
    .matches(/[A-Za-z]/)
    .withMessage('Password must contain at least one letter.')
    .matches(/\d/)
    .withMessage('Password must contain at least one number.'),
];
