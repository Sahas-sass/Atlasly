import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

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
  'flag.url_png',
  'flag.emoji',
].join(',');

const DETAIL_FIELDS = [
  LIST_FIELDS,
  'area',
  'currencies',
  'languages',
  'timezones',
  'borders',
  'continents',
  'calling_codes',
  'landlocked',
  'descriptions',
  'flag.description',
  'links',
].join(',');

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
  tagTypes: ['Country'],
  endpoints: (build) => ({
    /** Every country, sorted by name. Walks the API's pages and joins them. */
    getCountries: build.query<CountrySummary[], void>({
      async queryFn(_arg, _api, _extra, baseQuery) {
        const all: CountrySummary[] = [];

        for (let page = 0; page < MAX_PAGES; page++) {
          const result = await baseQuery({
            url: '',
            params: { limit: PAGE_SIZE, offset: page * PAGE_SIZE, response_fields: LIST_FIELDS },
          });
          if (result.error) return { error: result.error };

          const body = result.data as ApiListResponse;
          const objects = body?.data?.objects ?? [];
          for (const raw of objects) {
            const country = toCountrySummary(raw);
            if (country) all.push(country);
          }
          if (!body?.data?.meta?.more || objects.length === 0) break;
        }

        all.sort((a, b) => a.name.localeCompare(b.name));
        return { data: all };
      },
      providesTags: [{ type: 'Country', id: 'LIST' }],
    }),

    /**
     * One country by ISO alpha-3 code; Details only ever receives this code.
     * Resolves to null when the code matches no country.
     */
    getCountryByCode: build.query<CountryDetails | null, string>({
      query: (code) => ({
        url: `/codes.alpha_3/${encodeURIComponent(code.toUpperCase())}`,
        params: { response_fields: DETAIL_FIELDS },
      }),
      transformResponse: (body: ApiListResponse) => {
        const raw = body?.data?.objects?.[0];
        return raw ? toCountryDetails(raw) : null;
      },
      providesTags: (_result, _error, code) => [{ type: 'Country', id: code.toUpperCase() }],
    }),
  }),
});

export const { useGetCountriesQuery, useGetCountryByCodeQuery } = countriesApi;

/** True when the app was built without a REST Countries key (see .env.example). */
export const isCountriesKeyMissing = API_KEY.length === 0;
