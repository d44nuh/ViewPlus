import { Router } from 'express';
import { login } from '../controllers/auth.controller.ts';
import { validate } from '../middlewares/validate.middleware.ts';
import { loginValidationRules } from '../validators/auth.validator.ts';

const router = Router();

router.post('/login', loginValidationRules, validate, login);

export default router;
