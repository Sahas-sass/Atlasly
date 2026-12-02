import type { SerializedError } from '@reduxjs/toolkit';
import type { FetchBaseQueryError } from '@reduxjs/toolkit/query';

/** Turns any RTK Query / thunk error into a short message a user can understand. */
export function getErrorMessage(
  error: FetchBaseQueryError | SerializedError | undefined,
  fallback = 'Something went wrong. Please try again.',
): string {
  if (!error) return fallback;

  if ('status' in error) {
    if (error.status === 'FETCH_ERROR') return 'No internet connection. Check your network.';
    if (error.status === 'TIMEOUT_ERROR') return 'The server took too long to respond.';
    if (error.status === 429) return 'Too many requests. Wait a few seconds and try again.';
    // DummyJSON: { message }. REST Countries v5: { errors: [{ message, code }] }.
    const data = error.data as { message?: unknown; errors?: { message?: unknown }[] } | undefined;
    if (data && typeof data.message === 'string') return data.message;
    const first = data?.errors?.[0]?.message;
    if (typeof first === 'string') return first;
    return fallback;
  }

  return error.message ?? fallback;
}

/** True when the request failed because the device could not reach the server. */
export function isNetworkError(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'status' in error &&
    (error.status === 'FETCH_ERROR' || error.status === 'TIMEOUT_ERROR')
  );
}

/** DummyJSON answers a wrong username/password with HTTP 400 "Invalid credentials". */
export function isInvalidCredentials(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'status' in error &&
    (error.status === 400 || error.status === 401)
  );
}
