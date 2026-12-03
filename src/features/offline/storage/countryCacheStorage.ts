import AsyncStorage from '@react-native-async-storage/async-storage';

import type { CountryDetails, CountrySummary } from '@/features/countries/types';

/**
 * Offline cache for the last loaded country list and country details
 * (especially favourited countries), stored in AsyncStorage.
 */
const COUNTRIES_LIST_KEY = 'atlasly.cache.countries';
const COUNTRY_DETAILS_PREFIX = 'atlasly.cache.country.';

export type CachedCountries = {
  items: CountrySummary[];
  updatedAt: number;
};

type CachedDetails = {
  data: CountryDetails;
  updatedAt: number;
};

function detailsKey(code: string): string {
  return `${COUNTRY_DETAILS_PREFIX}${code.toUpperCase()}`;
}

export const countryCacheStorage = {
  async saveCountries(items: CountrySummary[]): Promise<number | null> {
    try {
      const updatedAt = Date.now();
      const payload: CachedCountries = { items, updatedAt };
      await AsyncStorage.setItem(COUNTRIES_LIST_KEY, JSON.stringify(payload));
      return updatedAt;
    } catch {
      // Ignore cache write errors so online responses still succeed.
      return null;
    }
  },

  async loadCountries(): Promise<CachedCountries | null> {
    try {
      const raw = await AsyncStorage.getItem(COUNTRIES_LIST_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as Partial<CachedCountries>;
      if (!Array.isArray(parsed.items) || typeof parsed.updatedAt !== 'number') return null;
      return { items: parsed.items, updatedAt: parsed.updatedAt };
    } catch {
      return null;
    }
  },

  async saveCountryDetails(details: CountryDetails): Promise<void> {
    try {
      const payload: CachedDetails = { data: details, updatedAt: Date.now() };
      await AsyncStorage.setItem(detailsKey(details.code), JSON.stringify(payload));
    } catch {
      // Ignore cache write errors.
    }
  },

  async loadCountryDetails(code: string): Promise<CountryDetails | null> {
    try {
      const raw = await AsyncStorage.getItem(detailsKey(code));
      if (!raw) return null;
      const parsed = JSON.parse(raw) as Partial<CachedDetails>;
      if (!parsed.data || typeof parsed.data.code !== 'string') return null;
      return parsed.data;
    } catch {
      return null;
    }
  },
};
