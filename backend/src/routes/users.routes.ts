import { Router } from 'express';
import { getUsuarios } from '../controllers/users.controller.ts';
import { authenticateJWT, authorizeRoles } from '../middlewares/auth.middleware.ts';
import { ROLES } from '../models/user.model.ts';

const router = Router();

router.get('/usuarios', authenticateJWT, authorizeRoles(ROLES.ADMINISTRATOR), getUsuarios);

export default router;
