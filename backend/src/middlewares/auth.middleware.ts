import type { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { jwtConfig } from '../config/env.ts';
import type { Role } from '../models/user.model.ts';

export interface AuthenticatedUser {
  id: number;
  role: Role;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}

function readToken(req: Request): string | null {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  return authHeader.slice('Bearer '.length).trim() || null;
}

function verifyToken(token: string): AuthenticatedUser | null {
  try {
    const decoded = jwt.verify(token, jwtConfig.secret) as jwt.JwtPayload;
    if (typeof decoded.id !== 'number' || typeof decoded.role !== 'string') {
      return null;
    }
    return { id: decoded.id, role: decoded.role as Role };
  } catch {
    return null;
  }
}

// Exige un JWT válido (emitido por POST /api/auth/login)
export const authenticateJWT = (req: Request, res: Response, next: NextFunction): void => {
  const token = readToken(req);
  if (!token) {
    res.status(401).json({
      success: false,
      message: 'Token de autenticación no proporcionado o formato inválido.',
    });
    return;
  }

  const user = verifyToken(token);
  if (!user) {
    res.status(401).json({
      success: false,
      message: 'Token inválido o expirado. Inicia sesión nuevamente.',
    });
    return;
  }

  req.user = user;
  next();
};

// Para rutas públicas que muestran algo extra si hay sesión (ej. mapa de asientos)
export const optionalAuthenticateJWT = (req: Request, _res: Response, next: NextFunction): void => {
  const token = readToken(req);
  const user = token ? verifyToken(token) : null;
  if (user) {
    req.user = user;
  }
  next();
};

// Debe ir DESPUÉS de authenticateJWT
export const authorizeRoles =
  (...roles: Role[]) =>
  (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user || !roles.includes(req.user.role)) {
      res.status(403).json({
        success: false,
        message: 'No tienes permisos para realizar esta acción.',
      });
      return;
    }
    next();
  };
