//main API router, mounts every route
import { Router } from 'express';
import authRoutes from './auth.routes.ts';
import healthRoutes from './health.routes.ts';
import userRoutes from './users.routes.ts';


const router = Router();

router.use('/', healthRoutes); //api/health
router.use('/', userRoutes); ///api/users (just for admin)
router.use('/auth', authRoutes); 

export default router;
