import { Request, Response, NextFunction } from 'express';
import { supabaseAdmin, createUserClient } from '../config/supabase.js';
import type { UserPayload } from '../types/index.js';

// Extend Express Request
declare global {
  namespace Express {
    interface Request {
      user?: UserPayload;
      accessToken?: string;
    }
  }
}

/**
 * Authenticate requests by verifying the Supabase JWT
 * Extracts user info and role from the token
 */
export async function authMiddleware(req: Request, res: Response, next: NextFunction) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        error: 'Missing or invalid authorization header',
      });
    }

    const token = authHeader.split(' ')[1];

    // Verify the JWT with Supabase
    const { data: { user }, error } = await supabaseAdmin.auth.getUser(token);

    if (error || !user) {
      return res.status(401).json({
        success: false,
        error: 'Invalid or expired token',
      });
    }

    // Get user profile with role using their own token to bypass RLS issues
    const userClient = createUserClient(token);
    const { data: profile, error: profileError } = await userClient
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single();

    if (profileError || !profile) {
      return res.status(401).json({
        success: false,
        error: 'User profile not found',
      });
    }

    // Attach user to request
    req.user = {
      id: user.id,
      email: user.email || '',
      role: profile.role,
    };
    req.accessToken = token;

    next();
  } catch (err) {
    console.error('Auth middleware error:', err);
    return res.status(500).json({
      success: false,
      error: 'Authentication failed',
    });
  }
}
