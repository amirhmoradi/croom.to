/**
 * Authentication middleware.
 */

import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { User } from '../models';
import { logger } from '../services/logger';
import { jwtSecret } from '../security';

// The secret is read when it is used, after index.ts has loaded .env and
// refused to start without a real one (security.ts): there is no fallback.
const ALGORITHM = 'HS256';

export interface AuthRequest extends Request {
  user?: {
    id: string;
    email: string;
    role: string;
  };
}

export async function authMiddleware(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    // Whatever follows "Bearer " is the token; a header that is missing or of another kind carries none. The token is
    // verified in every case, never skipped: no token fails the verification as a forged one does, and only the words of
    // the refusal differ.
    const header = req.headers.authorization ?? '';
    const token = header.startsWith('Bearer ') ? header.substring(7) : '';
    const refusal = token === '' ? 'Authorization required' : 'Invalid or expired token';
    const secret = jwtSecret();

    try {
      const decoded = jwt.verify(token, secret, { algorithms: [ALGORITHM] }) as {
        userId: string;
        email: string;
        role: string;
      };

      req.user = {
        id: decoded.userId,
        email: decoded.email,
        role: decoded.role,
      };

      next();
    } catch (jwtError) {
      res.status(401).json({ error: refusal });
    }
  } catch (error) {
    logger.error('Auth middleware error:', error);
    res.status(500).json({ error: 'Authentication error' });
  }
}

export function requireRole(...roles: string[]) {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ error: 'Authorization required' });
      return;
    }

    if (!roles.includes(req.user.role)) {
      res.status(403).json({ error: 'Insufficient permissions' });
      return;
    }

    next();
  };
}

export function generateToken(user: { id: string; email: string; role: string }): string {
  return jwt.sign(
    {
      userId: user.id,
      email: user.email,
      role: user.role,
    },
    jwtSecret(),
    { algorithm: ALGORITHM, expiresIn: '24h' }
  );
}
