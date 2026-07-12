import axios from 'axios';

// Single Axios instance for all Express API calls. Sends the BetterAuth
// session cookie via withCredentials on every request.
export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api',
  withCredentials: true,
});

// Normalize server error messages for UI display.
export function apiError(err: unknown): string {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data;
    if (
      data &&
      typeof data === 'object' &&
      'error' in data &&
      typeof data.error === 'string'
    ) {
      return data.error;
    }
    return err.message || 'Request failed';
  }
  return err instanceof Error ? err.message : 'Request failed';
}
