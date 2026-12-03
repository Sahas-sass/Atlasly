import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import { api } from '@/services/api';
import { sessionExpired, tokensRefreshed } from '@/services/authEvents';
import { isNetworkError } from '@/services/errors';

import { authApi } from './api/authApi';
import { tokenStorage } from './storage/tokenStorage';
import type { LoginResponse, User } from './types';

export type AuthStatus = 'restoring' | 'signedOut' | 'signedIn';

export type AuthState = {
  status: AuthStatus;
  user: User | null;
  token: string | null;
};

const initialState: AuthState = { status: 'restoring', user: null, token: null };

type Session = { user: User; token: string };

/** Saves the tokens from a successful login to SecureStore and signs the user in. */
export const startSession = createAsyncThunk<Session, LoginResponse>(
  'auth/startSession',
  async ({ accessToken, refreshToken, ...user }) => {
    await tokenStorage.save({ accessToken, refreshToken, user });
    return { user, token: accessToken };
  },
);

/**
 * Runs on launch: reads the saved session and checks it with /auth/me.
 * - expired token → tries /auth/refresh once
 * - no internet  → keeps the saved user so the app still opens offline
 * - anything else → clears the session and shows the auth flow
 */
export const restoreSession = createAsyncThunk<Session | null>(
  'auth/restoreSession',
  async (_, { dispatch }) => {
    const saved = await tokenStorage.load();
    if (!saved) return null;

    const fetchMe = (token: string) =>
      dispatch(
        authApi.endpoints.getMe.initiate(token, { subscribe: false, forceRefetch: true }),
      ).unwrap();

    try {
      const user = await fetchMe(saved.accessToken);
      await tokenStorage.save({ ...saved, user });
      return { user, token: saved.accessToken };
    } catch (error) {
      if (isNetworkError(error)) {
        return saved.user ? { user: saved.user, token: saved.accessToken } : null;
      }
    }

    try {
      const tokens = await dispatch(
        authApi.endpoints.refreshToken.initiate(saved.refreshToken),
      ).unwrap();
      const user = await fetchMe(tokens.accessToken);
      await tokenStorage.save({ ...tokens, user });
      return { user, token: tokens.accessToken };
    } catch {
      await tokenStorage.clear();
      return null;
    }
  },
);

/** Clears the stored tokens and every cached API response. */
export const logout = createAsyncThunk('auth/logout', async (_, { dispatch }) => {
  await tokenStorage.clear();
  dispatch(api.util.resetApiState());
});

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(startSession.fulfilled, (state, { payload }) => {
        state.status = 'signedIn';
        state.user = payload.user;
        state.token = payload.token;
      })
      .addCase(restoreSession.fulfilled, (state, { payload }) => {
        state.status = payload ? 'signedIn' : 'signedOut';
        state.user = payload?.user ?? null;
        state.token = payload?.token ?? null;
      })
      .addCase(restoreSession.rejected, () => ({ ...initialState, status: 'signedOut' }))
      // Sign out locally even if clearing storage throws.
      .addCase(logout.fulfilled, () => ({ ...initialState, status: 'signedOut' }))
      .addCase(logout.rejected, () => ({ ...initialState, status: 'signedOut' }))
      .addCase(tokensRefreshed, (state, { payload }) => {
        state.token = payload;
      })
      .addCase(sessionExpired, () => ({ ...initialState, status: 'signedOut' }));
  },
});

export const authReducer = authSlice.reducer;

/* ---------- selectors ---------- */

type WithAuth = { auth: AuthState };
export const selectAuthStatus = (state: WithAuth) => state.auth.status;
export const selectCurrentUser = (state: WithAuth) => state.auth.user;
export const selectToken = (state: WithAuth) => state.auth.token;
