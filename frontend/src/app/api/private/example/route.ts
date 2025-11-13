import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/jwt';
import { withCors } from '@/lib/utils/cors';

/**
 * Example Private API Route
 * Requires valid JWT token from Express backend
 *
 * Usage:
 * fetch('/api/private/example', {
 *   headers: {
 *     'Authorization': `Bearer ${token}`
 *   }
 * })
 */
export const GET = withCors(async (request: NextRequest) => {
  // Verify JWT token
  const user = verifyToken(request);

  if (!user) {
    return NextResponse.json(
      { error: 'Unauthorized', message: 'Invalid or missing token' },
      { status: 401 }
    );
  }

  // Return user-specific data
  return NextResponse.json({
    message: 'This is a private API route',
    user: {
      id: user.id,
      email: user.email,
      role: user.role,
    },
    timestamp: new Date().toISOString(),
  });
});

export const POST = withCors(async (request: NextRequest) => {
  const user = verifyToken(request);

  if (!user) {
    return NextResponse.json(
      { error: 'Unauthorized', message: 'Invalid or missing token' },
      { status: 401 }
    );
  }

  const body = await request.json();

  return NextResponse.json({
    message: 'Data received',
    user: {
      id: user.id,
      email: user.email,
      role: user.role,
    },
    data: body,
  });
});
