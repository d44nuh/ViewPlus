import express from 'express';
import seatLockRoutes from './routes/seatLock.routes.js';

const app = express();

// Middleware para que Express pueda leer el JSON del req.body
app.use(express.json());

// Rutas de US-04: Seat Lock
app.use('/api/seat-locks', seatLockRoutes);

export default app;
