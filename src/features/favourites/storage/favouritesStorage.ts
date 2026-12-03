import AsyncStorage from '@react-native-async-storage/async-storage';

import type { CountrySummary } from '@/features/countries/types';

/**
 * Favourites persistence backed by AsyncStorage.
 * Wishlist items are non-sensitive preferences, so AsyncStorage is appropriate
 * (unlike auth tokens, which live in SecureStore).
 */
const FAVOURITES_KEY = 'atlasly.favourites';

function isValidSummary(value: unknown): value is CountrySummary {
  if (typeof value !== 'object' || value === null) return false;
  const item = value as Partial<CountrySummary>;
  return typeof item.code === 'string' && typeof item.name === 'string';
}

export const favouritesStorage = {
  async load(): Promise<CountrySummary[]> {
    try {
      const raw = await AsyncStorage.getItem(FAVOURITES_KEY);
      if (!raw) return [];
      const parsed: unknown = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.filter(isValidSummary) : [];
    } catch {
      return [];
    }
  },

  async save(items: CountrySummary[]): Promise<void> {
    try {
      await AsyncStorage.setItem(FAVOURITES_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage write failures so UI state remains responsive.
    }
  },

  async clear(): Promise<void> {
    try {
      await AsyncStorage.removeItem(FAVOURITES_KEY);
    } catch {
      // Ignore storage clear failures.
    }
  },
};
