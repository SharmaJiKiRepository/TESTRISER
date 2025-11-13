/**
 * Authentication Utilities
 * @module utils/auth
 * @description Utility functions for authentication operations
 */

import { STORAGE_KEYS } from '../constants';
import type { UserRole } from '../constants/auth';

/**
 * Stores JWT token in localStorage
 * @param token - JWT token string
 */
export function setToken(token: string): void {
  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEYS.TOKEN, token);
  }
}

/**
 * Retrieves JWT token from localStorage
 * @returns JWT token or null if not found
 */
export function getToken(): string | null {
  if (typeof window !== 'undefined') {
    return localStorage.getItem(STORAGE_KEYS.TOKEN);
  }
  return null;
}

/**
 * Removes JWT token from localStorage
 */
export function removeToken(): void {
  if (typeof window !== 'undefined') {
    localStorage.removeItem(STORAGE_KEYS.TOKEN);
  }
}

/**
 * Stores user data in localStorage
 * @param user - User object to store
 */
export function setUser(user: any): void {
  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
  }
}

/**
 * Retrieves user data from localStorage
 * @returns User object or null if not found
 */
export function getUser(): any | null {
  if (typeof window !== 'undefined') {
    const userStr = localStorage.getItem(STORAGE_KEYS.USER);
    return userStr ? JSON.parse(userStr) : null;
  }
  return null;
}

/**
 * Removes user data from localStorage
 */
export function removeUser(): void {
  if (typeof window !== 'undefined') {
    localStorage.removeItem(STORAGE_KEYS.USER);
  }
}

/**
 * Checks if user is authenticated
 * @returns True if token exists, false otherwise
 */
export function isAuthenticated(): boolean {
  return !!getToken();
}

/**
 * Checks if user has a specific role
 * @param role - Role to check
 * @returns True if user has the role, false otherwise
 */
export function hasRole(role: UserRole): boolean {
  const user = getUser();
  return user?.role === role;
}

/**
 * Clears all authentication data
 */
export function clearAuth(): void {
  removeToken();
  removeUser();
}
