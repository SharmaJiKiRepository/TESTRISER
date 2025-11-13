import { NextRequest, NextResponse } from 'next/server';
import { verifyTokenWithRole } from '@/lib/jwt';
import { withCors } from '@/lib/utils/cors';

/**
 * Admin-Only Private API Route
 * Requires valid JWT token with 'admin' role
 *
 * Usage:
 * fetch('/api/private/admin/stats', {
 *   headers: {
 *     'Authorization': `Bearer ${token}`
 *   }
 * })
 */
export const GET = withCors(async (request: NextRequest) => {
  // Verify token and check for admin role
  const { user, error } = verifyTokenWithRole(request, ['admin']);

  if (error || !user) {
    return NextResponse.json(
      { error: 'Forbidden', message: error || 'Access denied' },
      { status: 403 }
    );
  }

  // Return admin-specific data
  return NextResponse.json({
    message: 'Admin stats',
    user: {
      id: user.id,
      email: user.email,
      role: user.role,
    },
    stats: {
      totalUsers: 150,
      totalLeads: 1250,
      totalRevenue: 45000,
      activeSubscriptions: 85,
    },
  });
});
