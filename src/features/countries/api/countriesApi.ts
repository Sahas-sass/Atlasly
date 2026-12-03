import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

import { type NetworkState, setLastSyncedAt } from '@/features/offline/networkSlice';
import { countryCacheStorage } from '@/features/offline/storage/countryCacheStorage';
import { isNetworkError } from '@/services/errors';

import type { ApiListResponse, CountryDetails, CountrySummary } from '../types';
import { toCountryDetails, toCountrySummary } from '../utils/country';

export const RESTCOUNTRIES_URL = 'https://api.restcountries.com/countries/v5';

/**
 * Free REST Countries key, read from .env.local (EXPO_PUBLIC_RESTCOUNTRIES_KEY).
 * EXPO_PUBLIC_ values are bundled into the app, so this must only ever be a
 * read-only data key, never a secret.
 */
const API_KEY = process.env.EXPO_PUBLIC_RESTCOUNTRIES_KEY ?? '';

/** Free plan allows at most 100 countries per page; ~250 countries = 3 pages. */
const PAGE_SIZE = 100;
const MAX_PAGES = 5;

/** Only the fields the list screens show, so the cached list stays small. */
const LIST_FIELDS = [
  'names.common',
  'names.official',
  'codes.alpha_3',
  'capitals',
  'region',
  'subregion',
  'population',
  'area',
  'landlocked',
  'flag.url_png',
  'flag.emoji',
].join(',');

const DETAIL_FIELDS = [
  LIST_FIELDS,
  'currencies',
  'languages',
  'timezones',
  'borders',
  'continents',
  'calling_codes',
  'descriptions',
  'flag.description',
  'links',
].join(',');

function isDeviceOffline(state: unknown): boolean {
  const network = (state as { network?: NetworkState } | undefined)?.network;
  if (!network) return false;
  return !network.isConnected || network.isInternetReachable === false;
}

/**
 * REST Countries has its own API slice (not the shared DummyJSON `api`), so the
 * user's DummyJSON Bearer token is never sent to a third-party host.
 */
export const countriesApi = createApi({
  reducerPath: 'countriesApi',
  baseQuery: fetchBaseQuery({
    baseUrl: RESTCOUNTRIES_URL,
    timeout: 20000,
    prepareHeaders: (headers) => {
      if (API_KEY) headers.set('Authorization', `Bearer ${API_KEY}`);
      return headers;
    },
  }),
  // Country data barely changes: keep it for 30 min after the last screen stops using it.
  keepUnusedDataFor: 60 * 30,
  refetchOnReconnect: true,
  tagTypes: ['Country'],
  endpoints: (build) => ({
    /** Every country, sorted by name. Falls back to AsyncStorage cache when offline. */
    getCountries: build.query<CountrySummary[], void>({
      async queryFn(_arg, api, _extra, baseQuery) {
        if (isDeviceOffline(api.getState())) {
          const cached = await countryCacheStorage.loadCountries();
          if (cached && cached.items.length > 0) {
            api.dispatch(setLastSyncedAt(cached.updatedAt));
            return { data: cached.items };
          }
        }

        const all: CountrySummary[] = [];

        for (let page = 0; page < MAX_PAGES; page++) {
          const result = await baseQuery({
            url: '',
            params: { limit: PAGE_SIZE, offset: page * PAGE_SIZE, response_fields: LIST_FIELDS },
          });
          if (result.error) {
            if (isNetworkError(result.error)) {
              const cached = await countryCacheStorage.loadCountries();
              if (cached && cached.items.length > 0) {
                api.dispatch(setLastSyncedAt(cached.updatedAt));
                return { data: cached.items };
              }
            }
            return { error: result.error };
          }

          const body = result.data as ApiListResponse;
          const objects = body?.data?.objects ?? [];
          for (const raw of objects) {
            const country = toCountrySummary(raw);
            if (country) all.push(country);
          }
          if (!body?.data?.meta?.more || objects.length === 0) break;
        }

        all.sort((a, b) => a.name.localeCompare(b.name));
        const updatedAt = await countryCacheStorage.saveCountries(all);
        if (updatedAt !== null) api.dispatch(setLastSyncedAt(updatedAt));
        return { data: all };
      },
      providesTags: [{ type: 'Country', id: 'LIST' }],
    }),

    /**
     * One country by ISO alpha-3 code; Details only ever receives this code.
     * Caches loaded details to AsyncStorage and falls back to the cache offline.
     */
    getCountryByCode: build.query<CountryDetails | null, string>({
      async queryFn(code, api, _extra, baseQuery) {
        const upper = code.toUpperCase();

        if (isDeviceOffline(api.getState())) {
          const cached = await countryCacheStorage.loadCountryDetails(upper);
          if (cached) return { data: cached };
        }

        const result = await baseQuery({
          url: `/codes.alpha_3/${encodeURIComponent(upper)}`,
          params: { response_fields: DETAIL_FIELDS },
        });

        if (result.error) {
          if (isNetworkError(result.error)) {
            const cached = await countryCacheStorage.loadCountryDetails(upper);
            if (cached) return { data: cached };
          }
          return { error: result.error };
        }

        const body = result.data as ApiListResponse;
        const raw = body?.data?.objects?.[0];
        const details = raw ? toCountryDetails(raw) : null;
        if (details) await countryCacheStorage.saveCountryDetails(details);
        return { data: details };
      },
      providesTags: (_result, _error, code) => [{ type: 'Country', id: code.toUpperCase() }],
    }),
  }),
});

export const { useGetCountriesQuery, useGetCountryByCodeQuery } = countriesApi;

/** True when the app was built without a REST Countries key (see .env.example). */
export const isCountriesKeyMissing = API_KEY.length === 0;
