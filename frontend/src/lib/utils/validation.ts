/**
 * Validation Utilities
 * @module utils/validation
 * @description Utility functions for data validation
 */

/**
 * Validates email format
 * @param email - Email address to validate
 * @returns True if valid email format, false otherwise
 */
export function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Validates password strength
 * @param password - Password to validate
 * @returns True if password meets minimum requirements, false otherwise
 */
export function validatePassword(password: string): boolean {
  // Minimum 6 characters
  return password.length >= 6;
}

/**
 * Validates password with detailed feedback
 * @param password - Password to validate
 * @returns Object with validation result and message
 */
export function validatePasswordDetailed(password: string): {
  isValid: boolean;
  message: string;
} {
  if (password.length < 6) {
    return {
      isValid: false,
      message: 'Password must be at least 6 characters long',
    };
  }

  return {
    isValid: true,
    message: 'Password is valid',
  };
}

/**
 * Validates required field
 * @param value - Value to check
 * @returns True if value exists and is not empty, false otherwise
 */
export function validateRequired(value: any): boolean {
  if (value === null || value === undefined) {
    return false;
  }

  if (typeof value === 'string') {
    return value.trim().length > 0;
  }

  return true;
}

/**
 * Validates phone number format (basic)
 * @param phone - Phone number to validate
 * @returns True if valid phone format, false otherwise
 */
export function validatePhone(phone: string): boolean {
  const phoneRegex = /^\+?[\d\s\-()]+$/;
  return phoneRegex.test(phone) && phone.replace(/\D/g, '').length >= 10;
}

/**
 * Validates URL format
 * @param url - URL to validate
 * @returns True if valid URL format, false otherwise
 */
export function validateUrl(url: string): boolean {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}
