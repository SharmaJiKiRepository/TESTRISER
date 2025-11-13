/**
 * UI Constants
 * @module constants/ui
 * @description UI text and validation messages
 */

// Validation Messages
export const VALIDATION_MESSAGES = {
  REQUIRED_EMAIL: 'Email is required',
  INVALID_EMAIL: 'Invalid email address',
  REQUIRED_PASSWORD: 'Password is required',
  PASSWORD_MIN_LENGTH: 'Password must be at least 6 characters',
  REQUIRED_NAME: 'Name is required',
  NAME_MIN_LENGTH: 'Name must be at least 2 characters',
} as const;

// UI Text
export const UI_TEXT = {
  APP_NAME: 'Smart Contact AI',
  APP_TAGLINE: 'AI-Powered Lead Generation & Automation',
  LOGIN_TITLE: 'Sign in to your account',
  LOGOUT: 'Logout',
  LOADING: 'Loading...',
  SIGNING_IN: 'Signing in...',
  SIGNING_OUT: 'Signing out...',
  DEMO_CREDENTIALS_TITLE: 'Demo Credentials',
} as const;

// Time Constants
export const TIME = {
  SECOND: 1000,
  MINUTE: 60 * 1000,
  HOUR: 60 * 60 * 1000,
  DAY: 24 * 60 * 60 * 1000,
  TOKEN_EXPIRY: 7 * 24 * 60 * 60 * 1000, // 7 days
} as const;

// Regex Patterns
export const REGEX = {
  EMAIL: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  PHONE: /^\+?[1-9]\d{1,14}$/,
  UUID: /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,
} as const;
