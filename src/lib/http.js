'use client';
import axios from 'axios';
// Client-side calls to our own route handlers. Errors carry the server's { error } message.
export const http = axios.create({ baseURL: '/api' });
export function errorMessage(err) {
  if (axios.isAxiosError(err)) return err.response?.data?.error ?? err.message;
  return err instanceof Error ? err.message : 'Something went wrong';
}
