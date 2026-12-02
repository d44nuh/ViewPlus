import type { Request, Response } from 'express';
import { authenticateUser } from '../services/auth.service.ts';
import { sendError } from '../services/http.error.ts';

export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;
    const result = await authenticateUser({ email, password });
    res.status(200).json(result);
  } catch (error) {
    sendError(res, error);
  }
};
