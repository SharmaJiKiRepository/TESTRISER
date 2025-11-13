/**
 * Authentication Constants
 * @module constants/auth
 */

export const USER_ROLES = {
  ADMIN: 'admin',
  STUDENT: 'student',
} as const;

export type UserRole = (typeof USER_ROLES)[keyof typeof USER_ROLES];

export const DEMO_CREDENTIALS = {
  ADMIN: {
    email: 'admin@testriser.com',
    password: 'admin123',
    label: 'Admin',
  },
  STUDENT: {
    email: 'student@testriser.com',
    password: 'student123',
    label: 'Student',
  },
} as const;

export const AUTH_MESSAGES = {
  SIGN_IN_SUCCESS: 'Signed in successfully',
  SIGN_OUT_SUCCESS: 'Signed out successfully',
  INVALID_CREDENTIALS: 'Invalid email or password',
  SESSION_EXPIRED: 'Your session has expired. Please login again.',
  UNAUTHORIZED: 'You are not authorized to access this resource',
  FORBIDDEN: 'Access denied. Insufficient permissions.',
  NETWORK_ERROR: 'Network error. Please check your connection.',
} as const;

export const STORAGE_KEYS = {
  TOKEN: 'token',
  USER: 'user',
  THEME: 'theme',
} as const;

export const AUTH_TIME = {
  TOKEN_EXPIRY: 7 * 24 * 60 * 60 * 1000, // 7 days
} as const;
