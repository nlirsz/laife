import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { storage } from '../storage';

export interface AuthenticatedRequest extends Request {
  user?: any;
}

// List of public routes that don't require authentication
const publicRoutes = [
  '/api/auth/login',
  '/api/auth/register',
  '/api/auth/google',
  '/api/auth/google/callback',
  '/api/auth/spotify',
  '/api/auth/spotify/callback',
  '/api/auth/strava',
  '/api/auth/strava/callback',
  '/api/auth/steam',
  '/api/auth/steam/callback',
  '/api/auth/instagram',
  '/api/auth/instagram/callback',
  '/api/data-deletion'
];

export async function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  // Skip authentication for public routes
  if (publicRoutes.some(route => req.path.startsWith(route))) {
    return next();
  }

  try {
    // Check for session-based auth (Passport)
    if (req.isAuthenticated && req.isAuthenticated()) {
      console.log('User authenticated via session:', req.user);
      return next();
    }

    // Check for JWT token
    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith('Bearer ') ? authHeader.substring(7) : authHeader;

    if (!token) {
      console.log('No token provided in request');
      return res.status(401).json({ error: 'Token de autenticação necessário' });
    }

    const jwtSecret = process.env.JWT_SECRET || "jwt_498384c6926bbad7fb039edb3c885b3044a3f46b4eac783afc45db10afa37735";
    const decoded = jwt.verify(token, jwtSecret) as any;
    const user = await storage.getUserById(decoded.userId);

    if (!user) {
      console.log('User not found for token:', decoded.userId);
      return res.status(401).json({ error: 'Token inválido - usuário não encontrado' });
    }

    console.log('User authenticated via JWT:', user.id);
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