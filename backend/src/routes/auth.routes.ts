import { Router } from 'express';
import { login } from '../controllers/auth.controller.ts';
import { loginValidationRules } from '../validators/auth.validators.ts';
import { validateRequest } from '../middlewares/validateRequest.ts';

const router = Router();

router.post('/login', loginValidationRules, validateRequest, login);

export default router;