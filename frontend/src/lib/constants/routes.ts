/**
 * Application Routes
 * @module constants/routes
 */

export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  ADMIN: {
    DASHBOARD: '/admin/dashboard',
    LEADS: '/admin/leads',
    BUYERS: '/admin/buyers',
    AI_AGENTS: '/admin/ai-agents',
    ANALYTICS: '/admin/analytics',
    BILLING: '/admin/billing',
    SETTINGS: '/admin/settings',
  },
  BUYER: {
    DASHBOARD: '/buyer/dashboard',
    LEADS: '/buyer/leads',
    CALLS: '/buyer/calls',
    AI_AGENTS: '/buyer/ai-agents',
    ANALYTICS: '/buyer/analytics',
    BILLING: '/buyer/billing',
    SETTINGS: '/buyer/settings',
  },
} as const;
