import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

export const DUMMYJSON_URL = 'https://dummyjson.com';

type StateWithToken = { auth: { token: string | null } };

/**
 * Single RTK Query API for the app. Feature folders add their own endpoints with
 * `api.injectEndpoints`, so the network layer stays out of the UI and the slices.
 */
export const api = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({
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
  }),
  endpoints: () => ({}),
});
