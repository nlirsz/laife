
import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { storage } from '../storage';

export interface AuthenticatedRequest extends Request {
  user?: any;
}

export async function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    // Check for session-based auth (Passport)
    if (req.isAuthenticated && req.isAuthenticated()) {
      return next();
    }

    // Check for JWT token
    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith('Bearer ') ? authHeader.substring(7) : authHeader;
    
    if (!token) {
      return res.status(401).json({ error: 'Token de autenticação necessário' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || "jwt_498384c6926bbad7fb039edb3c885b3044a3f46b4eac783afc45db10afa37735") as any;
    const user = await storage.getUserById(decoded.userId);
    
    if (!user) {
      return res.status(401).json({ error: 'Token inválido - usuário não encontrado' });
    }

    req.user = user;
    next();
  } catch (error) {
    console.error('Auth middleware error:', error);
    if (error instanceof jwt.JsonWebTokenError) {
      return res.status(401).json({ error: 'Token inválido' });
    }
    if (error instanceof jwt.TokenExpiredError) {
      return res.status(401).json({ error: 'Token expirado' });
    }
    res.status(401).json({ error: 'Falha na autenticação' });
  }
}

export function getCurrentUser(req: AuthenticatedRequest) {
  return req.user;
}
