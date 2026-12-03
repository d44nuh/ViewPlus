import type { Request, Response } from 'express';
import { sendError } from '../services/http.error.ts';
import { UserService } from '../services/user.service.ts';

const userService = new UserService();

// Antes regresaba [] fijo; ahora lista los usuarios reales (solo administrador)
export const getUsuarios = async (_req: Request, res: Response): Promise<void> => {
  try {
    const users = await userService.findAll();
    res.status(200).json({
      success: true,
      message: 'Users retrieved successfully',
      total: users.length,
      data: users,
    });
  } catch (error) {
    sendError(res, error);
  }
};
