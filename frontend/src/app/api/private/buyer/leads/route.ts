import { NextRequest, NextResponse } from 'next/server';
import { verifyTokenWithRole } from '@/lib/jwt';
import { withCors } from '@/lib/utils/cors';

/**
 * Buyer-Only Private API Route
 * Requires valid JWT token with 'buyer' role
 *
 * Usage:
 * fetch('/api/private/buyer/leads', {
 *   headers: {
 *     'Authorization': `Bearer ${token}`
 *   }
 * })
 */
export const GET = withCors(async (request: NextRequest) => {
  // Verify token and check for buyer role
  const { user, error } = verifyTokenWithRole(request, ['buyer']);

  if (error || !user) {
    return NextResponse.json(
      { error: 'Forbidden', message: error || 'Access denied' },
      { status: 403 }
    );
  }

  // Return buyer-specific leads
  return NextResponse.json({
    message: 'Your leads',
    user: {
      id: user.id,
      email: user.email,
      role: user.role,
    },
    leads: [
      {
        id: '1',
        name: 'John Doe',
        email: 'john@example.com',
        phone: '+1234567890',
        status: 'new',
        createdAt: '2025-11-03T10:00:00Z',
      },
      {
        id: '2',
        name: 'Jane Smith',
        email: 'jane@example.com',
        phone: '+1987654321',
        status: 'contacted',
        createdAt: '2025-11-03T11:00:00Z',
      },
    ],
  });
});

export const POST = withCors(async (request: NextRequest) => {
  const { user, error } = verifyTokenWithRole(request, ['buyer']);

  if (error || !user) {
    return NextResponse.json(
      { error: 'Forbidden', message: error || 'Access denied' },
      { status: 403 }
    );
  }

  const body = await request.json();

  // Process new lead
  return NextResponse.json({
    message: 'Lead created successfully',
    lead: {
      id: '3',
      ...body,
      buyerId: user.id,
      createdAt: new Date().toISOString(),
    },
  });
});
