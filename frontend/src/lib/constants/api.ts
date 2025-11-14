/**
 * API Configuration Constants
 * @module constants/api
 *
 * IMPORTANT: BASE_URL should NOT include /api suffix
 * The /api prefix is included in API_ENDPOINTS paths below
 *
 * Examples:
 * - Local: BASE_URL = "http://localhost:5000"
 *   → Full URL: http://localhost:5000/api/auth/sign-in
 *
 * - Production: BASE_URL = "http://3.137.53.219"
 *   → Full URL: http://3.137.53.219/api/auth/sign-in
 *   (Nginx proxies /api/* to backend on port 5000)
 */

export const API_CONFIG = {
  // Remove trailing slash to prevent double slashes in URLs
  BASE_URL: (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000').replace(/\/$/, ''),
  TIMEOUT: 30000,
} as const;

export const API_ENDPOINTS = {
  AUTH: {
    SIGN_IN: '/api/auth/sign-in',
    // SIGN_UP: '/api/auth/sign-up', // Disabled - no public registration
    SIGN_OUT: '/api/auth/sign-out',
    SESSION: '/api/auth/session',
  },
  ADMIN: {
    DASHBOARD: '/api/admin/dashboard',
    LEADS: '/api/admin/leads',
    BUYERS: '/api/admin/buyers',
    AI_AGENTS: '/api/admin/ai-agents',
    ANALYTICS: '/api/admin/analytics',
    BILLING: '/api/admin/billing',
    SETTINGS: '/api/admin/settings',
  },
  BUYER: {
    DASHBOARD: '/api/buyer/dashboard',
    LEADS: '/api/buyer/leads',
    CALLS: '/api/buyer/calls',
    AI_AGENTS: '/api/buyer/ai-agents',
    ANALYTICS: '/api/buyer/analytics',
    BILLING: '/api/buyer/billing',
    SETTINGS: '/api/buyer/settings',
  },
} as const;

export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  SERVER_ERROR: 500,
} as const;
