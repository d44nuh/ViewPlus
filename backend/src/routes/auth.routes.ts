import { Router } from 'express';
import { login, register } from '../controllers/auth.controller.ts';
import { validate } from '../middlewares/validate.middleware.ts';
import { loginValidationRules, registerValidationRules } from '../validators/auth.validator.ts';

const router = Router();

router.post('/login', loginValidationRules, validate, login);
router.post('/register', registerValidationRules, validate, register);

export default router;
