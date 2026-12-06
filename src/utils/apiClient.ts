import type { ApiResponse } from '@/types/api';

// Base API URL (can be overridden with VITE_API_URL in .env)
export const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://localhost:7228/api/v1';
export const SERVER_HOST = import.meta.env.VITE_SERVER_HOST || 'https://localhost:7228';
export const AUTH_TOKEN_STORAGE_KEY = 'rentmyfit_auth_token_v1';

/**
 * Helper to convert relative image paths (/uploads/products/xyz.jpg) to absolute URLs
 */
export function getFullImageUrl(relativeUrl?: string | null): string {
  if (!relativeUrl) return '/placeholder-dress.jpg';
  if (relativeUrl.startsWith('http://') || relativeUrl.startsWith('https://')) {
    return relativeUrl;
  }
  return `${SERVER_HOST}${relativeUrl.startsWith('/') ? '' : '/'}${relativeUrl}`;
}

/**
 * Core Request wrapper (automatically attaches JWT Bearer token when signed in)
 */
export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_BASE_URL}${endpoint.startsWith('/') ? '' : '/'}${endpoint}`;

  const headers = new Headers(options.headers || {});
  if (!headers.has('Content-Type') && !(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }

  const token = localStorage.getItem(AUTH_TOKEN_STORAGE_KEY);
  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(url, {
    ...options,
    headers,
  });

  if (response.status === 401) {
    // Clear stale/invalid token if present on protected routes
    if (token && !endpoint.startsWith('/auth/login')) {
      localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
    }
  }

  let jsonResult: ApiResponse<T>;
  try {
    jsonResult = await response.json();
  } catch {
    if (response.status === 401) {
      throw new Error('Please sign in to continue.');
    }
    if (response.status === 403) {
      throw new Error('You do not have permission to perform this action.');
    }
    throw new Error(`Server returned status ${response.status}: ${response.statusText}`);
  }

  if (!response.ok || !jsonResult?.success) {
    const errorMsg =
      jsonResult?.errors && jsonResult.errors.length > 0
        ? jsonResult.errors.join(', ')
        : jsonResult?.message || 'An unexpected error occurred.';
    throw new Error(errorMsg);
  }

  return jsonResult.data;
}
