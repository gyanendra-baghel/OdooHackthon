import axios from 'axios';

// Single Axios instance for all Express API calls. Sends the BetterAuth
// session cookie via withCredentials on every request.
export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api',
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

// Normalize server error messages for UI display.
export function apiError(err: unknown): string {
  if (axios.isAxiosError(err)) {
    return (err.response?.data as any)?.error || err.message || 'Request failed';
  }
  return err instanceof Error ? err.message : 'Request failed';
}
