import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

export const DUMMYJSON_URL = 'https://dummyjson.com';

/**
 * Single RTK Query API for the app. Feature folders add their own endpoints with
 * `api.injectEndpoints`, so the network layer stays out of the UI and the slices.
 */
export const api = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({ baseUrl: DUMMYJSON_URL, timeout: 15000 }),
  endpoints: () => ({}),
});
