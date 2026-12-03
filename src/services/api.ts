import {
  type BaseQueryFn,
  createApi,
  type FetchArgs,
  fetchBaseQuery,
  type FetchBaseQueryError,
} from '@reduxjs/toolkit/query/react';

import { TOKEN_LIFETIME_MINS } from '@/features/auth/constants';
import { tokenStorage } from '@/features/auth/storage/tokenStorage';
import type { Tokens } from '@/features/auth/types';

import { sessionExpired, tokensRefreshed } from './authEvents';
import { isNetworkError } from './errors';

export const DUMMYJSON_URL = 'https://dummyjson.com';

type StateWithToken = { auth: { token: string | null } };

const rawBaseQuery = fetchBaseQuery({
  baseUrl: DUMMYJSON_URL,
  timeout: 15000,
  // Attach the signed-in user's token unless the endpoint already set one.
  prepareHeaders: (headers, { getState }) => {
    const token = (getState() as StateWithToken).auth.token;
    if (token && !headers.has('Authorization')) {
      headers.set('Authorization', `Bearer ${token}`);
    }
    return headers;
  },
});

let inflightRefresh: Promise<string | null> | null = null;

/**
 * Wraps DummyJSON requests to refresh an expired access token mid-session on 401
 * and retry once, coalescing concurrent refresh attempts.
 */
const baseQueryWithReauth: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = async (
  args,
  api,
  extraOptions,
) => {
  let result = await rawBaseQuery(args, api, extraOptions);
  const url = typeof args === 'string' ? args : args.url;

  if (result.error?.status !== 401 || url === '/auth/login' || url === '/auth/refresh') {
    return result;
  }

  if (!inflightRefresh) {
    inflightRefresh = (async () => {
      const saved = await tokenStorage.load();
      if (!saved?.refreshToken) {
        await tokenStorage.clear();
        api.dispatch(sessionExpired());
        return null;
      }

      const refreshResult = await rawBaseQuery(
        {
          url: '/auth/refresh',
          method: 'POST',
          body: { refreshToken: saved.refreshToken, expiresInMins: TOKEN_LIFETIME_MINS },
        },
        api,
        extraOptions,
      );

      if (refreshResult.data) {
        const tokens = refreshResult.data as Tokens;
        await tokenStorage.save({ ...tokens, user: saved.user });
        api.dispatch(tokensRefreshed(tokens.accessToken));
        return tokens.accessToken;
      }

      if (!isNetworkError(refreshResult.error)) {
        await tokenStorage.clear();
        api.dispatch(sessionExpired());
      }
      return null;
    })().finally(() => {
      inflightRefresh = null;
    });
  }

  const nextToken = await inflightRefresh;
  if (!nextToken) return result;

  // Retry the failed request using the newly refreshed token.
  const retryArgs: FetchArgs =
    typeof args === 'string'
      ? { url: args, headers: { Authorization: `Bearer ${nextToken}` } }
      : {
          ...args,
          headers: {
            ...(args.headers as Record<string, string> | undefined),
            Authorization: `Bearer ${nextToken}`,
          },
        };

  result = await rawBaseQuery(retryArgs, api, extraOptions);
  return result;
};

/**
 * Single RTK Query API for the app. Feature folders add their own endpoints with
 * `api.injectEndpoints`, so the network layer stays out of the UI and the slices.
 */
export const api = createApi({
  reducerPath: 'api',
  baseQuery: baseQueryWithReauth,
  endpoints: () => ({}),
});
