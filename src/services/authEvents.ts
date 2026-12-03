import { createAction } from '@reduxjs/toolkit';

/** Dispatched by the RTK Query baseQuery when a mid-session 401 refresh succeeds. */
export const tokensRefreshed = createAction<string>('auth/tokensRefreshed');

/** Dispatched when refresh fails with an auth error so the app returns to sign-in. */
export const sessionExpired = createAction('auth/sessionExpired');

/** Matches settled logout thunk actions without coupling other slices to authSlice. */
export function isLogoutSettled(action: { type: string }): boolean {
  return action.type === 'auth/logout/fulfilled' || action.type === 'auth/logout/rejected';
}
