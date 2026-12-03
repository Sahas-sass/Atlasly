import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { ImageSource } from 'expo-image';

/**
 * Wikimedia answers 403 to Android's default "okhttp/x.y" User-Agent (its robot
 * policy), for both the API and the image files, so every request to it, the
 * photo downloads included, has to name the app.
 */
const WIKIMEDIA_HEADERS = {
  'User-Agent': 'Atlasly/1.0 (React Native student coursework app)',
  'Api-User-Agent': 'Atlasly/1.0 (React Native student coursework app)',
};

/** expo-image source for a Wikimedia photo URL, with the headers Wikimedia requires. */
export function photoSource(uri: string): ImageSource {
  return { uri, headers: WIKIMEDIA_HEADERS, cacheKey: uri };
}

/**
 * Travel photos come from Wikimedia Commons, via the lead image of the matching
 * English Wikipedia article (e.g. "Tokyo" → a Shinjuku skyline photo).
 * Free, no key, and its own API slice so no app token is ever sent there.
 */
export const photosApi = createApi({
  reducerPath: 'photosApi',
  baseQuery: fetchBaseQuery({
    baseUrl: 'https://en.wikipedia.org/w',
    timeout: 15000,
    prepareHeaders: (headers) => {
      for (const [name, value] of Object.entries(WIKIMEDIA_HEADERS)) headers.set(name, value);
      return headers;
    },
  }),
  keepUnusedDataFor: 60 * 60,
  refetchOnReconnect: true,
  endpoints: (build) => ({
    /**
     * Looks up candidate article titles in one request and returns the photo of
     * the first one that has a lead image, or null (screens then show the flag).
     */
    getPlacePhoto: build.query<string | null, { titles: string[]; width?: number }>({
      query: ({ titles, width = 1080 }) => ({
        url: '/api.php',
        params: {
          action: 'query',
          format: 'json',
          formatversion: 2,
          prop: 'pageimages',
          piprop: 'thumbnail',
          pithumbsize: width,
          redirects: 1,
          titles: titles.join('|'),
          origin: '*',
        },
      }),
      transformResponse: (body: WikiResponse, _meta, { titles }) => pickPhoto(body, titles),
    }),
  }),
});

export const { useGetPlacePhotoQuery } = photosApi;

type WikiResponse = {
  query?: {
    normalized?: { from: string; to: string }[];
    redirects?: { from: string; to: string }[];
    pages?: { title: string; missing?: boolean; thumbnail?: { source: string } }[];
  };
};

/** Follows Wikipedia's title normalisation and redirects so results keep the caller's order. */
function pickPhoto(body: WikiResponse, titles: string[]): string | null {
  const query = body?.query;
  if (!query?.pages) return null;

  const follow = (title: string) => {
    let current = title;
    const steps = [...(query.normalized ?? []), ...(query.redirects ?? [])];
    for (const step of steps) if (step.from === current) current = step.to;
    return current;
  };

  for (const title of titles) {
    const resolved = follow(title);
    const page = query.pages.find((p) => p.title === resolved);
    // Skip SVG/PNG lead images: on country/place articles those are usually maps or flags.
    const source = page?.thumbnail?.source;
    if (source && /\.jpe?g/i.test(source)) return source;
  }
  return null;
}

/**
 * Hand-picked landmarks for the featured carousel (their Wikipedia lead images
 * are strong landscape photos). Other countries fall back to their capital city.
 */
export const LANDMARKS: Record<string, string> = {
  JPN: 'Mount Fuji',
  ITA: 'Amalfi Coast',
  ISL: 'Skógafoss',
  PER: 'Machu Picchu',
  LKA: 'Sigiriya',
  NZL: 'Milford Sound',
  MAR: 'Chefchaouen',
  CAN: 'Banff National Park',
};

/** Article titles to try for a country's photo, most specific first. */
export function photoTitlesFor(country: {
  code: string;
  name: string;
  capital: string | null;
}): string[] {
  const titles: string[] = [];
  const landmark = LANDMARKS[country.code];
  if (landmark) titles.push(landmark);
  if (country.capital) titles.push(`${country.capital}, ${country.name}`, country.capital);
  titles.push(country.name);
  return titles;
}
