import jwt from 'jsonwebtoken';
import { NextRequest } from 'next/server';

const JWT_SECRET =
  process.env.JWT_SECRET ||
  'c0b2f4b198a735c6a5f422d2daf451a5c3c6eadb9024eaa9209c166b595b80094d7aac732e2d2a248cea22a2e9336245b213ece3790a76fc30654c8b389b4073';

export interface JWTPayload {
  id: string;
  email: string;
  role: 'admin' | 'buyer';
  iat?: number;
  exp?: number;
}

/**
 * Verify JWT token from Authorization header
 */
export function verifyToken(request: NextRequest): JWTPayload | null {
  try {
    const authHeader = request.headers.get('authorization');

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return null;
    }

    const token = authHeader.substring(7);
    const decoded = jwt.verify(token, JWT_SECRET) as JWTPayload;

    return decoded;
  } catch (error) {
    console.error('JWT verification failed:', error);
    return null;
  }
}

/**
 * Extract token from request headers or cookies
 */
export function getTokenFromRequest(request: NextRequest): string | null {
  // Try Authorization header first
  const authHeader = request.headers.get('authorization');
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.substring(7);
  }

  // Try cookie as fallback
  const cookieToken = request.cookies.get('token')?.value;
  if (cookieToken) {
    return cookieToken;
  }

  return null;
}

/**
 * Verify token and check role
 */
export function verifyTokenWithRole(
  request: NextRequest,
  allowedRoles: Array<'admin' | 'buyer'>
): { user: JWTPayload | null; error: string | null } {
  const user = verifyToken(request);

  if (!user) {
    return { user: null, error: 'Unauthorized - Invalid or missing token' };
  }

  if (!allowedRoles.includes(user.role)) {
    return {
      user: null,
      error: `Forbidden - Required role: ${allowedRoles.join(' or ')}. Your role: ${user.role}`,
    };
  }

  return { user, error: null };
}
