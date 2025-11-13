import { NextResponse } from 'next/server';

/**
 * CORS Utility for Next.js API Routes
 *
 * Allows requests from:
 * - Frontend origin (same origin via NEXT_PUBLIC_API_URL)
 * - Backend Swagger (for testing)
 */

const allowedOrigins = [
  'http://localhost:3000', // Frontend local
  'http://localhost:5000', // Backend local (for Swagger)
  process.env.NEXT_PUBLIC_API_URL || 'http://3.137.53.219', // Production (both frontend and backend share same origin)
];

/**
 * Add CORS headers to Next.js API response
 *
 * @param response NextResponse object
 * @param origin Request origin
 * @returns NextResponse with CORS headers
 */
export function addCorsHeaders(response: NextResponse, origin?: string | null): NextResponse {
  // Allow requests with no origin (like curl, Postman)
  if (!origin) {
    response.headers.set('Access-Control-Allow-Origin', '*');
  } else if (allowedOrigins.includes(origin)) {
    response.headers.set('Access-Control-Allow-Origin', origin);
  }

  response.headers.set('Access-Control-Allow-Credentials', 'true');
  response.headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, PATCH, OPTIONS');
  response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  response.headers.set('Access-Control-Max-Age', '86400'); // 24 hours

  return response;
}

/**
 * Handle CORS preflight request
 *
 * @param request NextRequest object
 * @returns NextResponse for OPTIONS request
 */
export function handleCorsOptions(origin?: string | null): NextResponse {
  const response = new NextResponse(null, { status: 204 });
  return addCorsHeaders(response, origin);
}

/**
 * Wrap API handler with CORS support
 *
 * Usage:
 * export const GET = withCors(async (request) => {
 *   return NextResponse.json({ data: 'something' });
 * });
 */
export function withCors<T extends Request = Request>(
  handler: (request: T) => Promise<NextResponse>
) {
  return async (request: T) => {
    const origin = request.headers.get('origin');

    // Handle preflight
    if (request.method === 'OPTIONS') {
      return handleCorsOptions(origin);
    }

    // Call the actual handler
    const response = await handler(request);

    // Add CORS headers to response
    return addCorsHeaders(response, origin);
  };
}
