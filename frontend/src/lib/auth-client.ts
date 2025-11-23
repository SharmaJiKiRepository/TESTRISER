/**
 * JWT Authentication Client
 * Simple client for authentication with Express JWT backend
 */

import React from 'react';
import { API_CONFIG, API_ENDPOINTS } from './constants';
import {
  setToken as storeToken,
  setUser as storeUser,
  getToken as retrieveToken,
  getUser as retrieveUser,
  clearAuth,
} from './utils/auth';

export interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'student';
}

export interface AuthResponse {
  user: User;
  token: string;
}

/**
 * Sign in with email and password
 */
export async function signIn(email: string, password: string): Promise<AuthResponse> {
  const response = await fetch(`${API_CONFIG.BASE_URL}${API_ENDPOINTS.AUTH.SIGN_IN}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email, password }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Sign in failed');
  }

  const data = await response.json();

  // Store token and user data
  storeToken(data.token);
  storeUser(data.user);

  return data;
}

/**
 * Sign up new user
 * NOTE: Public registration is currently disabled. Users must be created by administrators.
 */
// export async function signUp(email: string, password: string, name: string): Promise<AuthResponse> {
//   const response = await fetch(`${API_CONFIG.BASE_URL}${API_ENDPOINTS.AUTH.SIGN_UP}`, {
//     method: 'POST',
//     headers: {
//       'Content-Type': 'application/json',
//     },
//     body: JSON.stringify({ email, password, name }),
//   });

//   if (!response.ok) {
//     const error = await response.json();
//     throw new Error(error.message || 'Sign up failed');
//   }

//   const data = await response.json();

//   // Store token and user data
//   storeToken(data.token);
//   storeUser(data.user);

//   return data;
// }

/**
 * Sign out current user
 */
export async function signOut(): Promise<void> {
  const token = retrieveToken();

  if (token) {
    try {
      await fetch(`${API_CONFIG.BASE_URL}${API_ENDPOINTS.AUTH.SIGN_OUT}`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
    } catch (error) {
      console.error('Sign out error:', error);
    }
  }

  // Clear authentication data
  clearAuth();
}

/**
 * Get current session
 * Returns null if no token, token is invalid, or server is unavailable
 */
export async function getSession(): Promise<{ user: User } | null> {
  const token = retrieveToken();

  if (!token) {
    return null;
  }

  try {
    const response = await fetch(`${API_CONFIG.BASE_URL}${API_ENDPOINTS.AUTH.SESSION}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      // Token is invalid or expired
      clearAuth();
      return null;
    }

    const data = await response.json();
    return data;
  } catch {
    // Network error or server unavailable - silently return null
    // This allows the landing page to work without backend
    return null;
  }
}

/**
 * Get stored token (re-exported from utils)
 */
export function getToken(): string | null {
  return retrieveToken();
}

/**
 * Get stored user (re-exported from utils)
 */
export function getUser(): User | null {
  return retrieveUser();
}

/**
 * Check if user is authenticated (re-exported from utils)
 */
export { isAuthenticated } from './utils/auth';

/**
 * React hook for session management
 */
export function useSession() {
  const [session, setSession] = React.useState<{ user: User } | null>(null);
  const [isPending, setIsPending] = React.useState(true);

  React.useEffect(() => {
    let mounted = true;

    async function loadSession() {
      const sessionData = await getSession();
      if (mounted) {
        setSession(sessionData);
        setIsPending(false);
      }
    }

    loadSession();

    return () => {
      mounted = false;
    };
  }, []);

  return {
    data: session,
    isPending,
  };
}
