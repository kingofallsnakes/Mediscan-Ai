import { Request, Response, NextFunction } from 'express';
import type { UserRole } from '../types/index.js';

/**
 * Role-Based Access Control middleware
 * Restricts endpoint access to specified roles
 */
export function rbac(...allowedRoles: UserRole[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Authentication required',
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        error: `Access denied. Required role: ${allowedRoles.join(' or ')}`,
      });
    }

    next();
  };
}
