import { api } from '@/services/api';

import { TOKEN_LIFETIME_MINS } from '../constants';
import {
  toUser,
  type LoginRequest,
  type LoginResponse,
  type RegisterRequest,
  type Tokens,
  type User,
} from '../types';

export { TOKEN_LIFETIME_MINS };

/** DummyJSON auth endpoints — https://dummyjson.com/docs/auth */
export const authApi = api.injectEndpoints({
  endpoints: (build) => ({
    login: build.mutation<LoginResponse, LoginRequest>({
      query: (body) => ({
        url: '/auth/login',
        method: 'POST',
        body: { ...body, expiresInMins: TOKEN_LIFETIME_MINS },
      }),
      transformResponse: (res: LoginResponse) => ({
        ...toUser(res),
        accessToken: res.accessToken,
        refreshToken: res.refreshToken,
      }),
    }),

    /** Validates a token and returns its user. The token is passed explicitly on restore. */
    getMe: build.query<User, string | void>({
      query: (token) => ({
        url: '/auth/me',
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      }),
      transformResponse: toUser,
    }),

    refreshToken: build.mutation<Tokens, string>({
      query: (refreshToken) => ({
        url: '/auth/refresh',
        method: 'POST',
        body: { refreshToken, expiresInMins: TOKEN_LIFETIME_MINS },
      }),
    }),

    /** DummyJSON simulates sign-up: it returns the new user but does not store it. */
    register: build.mutation<User, RegisterRequest>({
      query: (body) => ({ url: '/users/add', method: 'POST', body }),
    }),
  }),
  overrideExisting: true,
});

export const { useLoginMutation, useRegisterMutation } = authApi;
