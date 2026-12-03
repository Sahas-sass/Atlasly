import AsyncStorage from '@react-native-async-storage/async-storage';

import type { CountrySummary } from '@/features/countries/types';

export type FavouriteCountry = CountrySummary & {
  visited: boolean;
  note: string;
};

/**
 * User-scoped favourites persistence backed by AsyncStorage.
 * Wishlist items and travel notes are non-sensitive preferences, so AsyncStorage
 * is appropriate (unlike auth tokens, which live in SecureStore).
 */
const LEGACY_FAVOURITES_KEY = 'atlasly.favourites';
const KEY_PREFIX = 'atlasly.favourites.';

export function userKeyFor(user: { id?: number; username?: string } | null): string {
  if (!user) return 'guest';
  if (typeof user.id === 'number') return `user_${user.id}`;
  if (user.username) return user.username.toLowerCase();
  return 'guest';
}

function keyFor(userKey: string): string {
  return `${KEY_PREFIX}${userKey}`;
}

function normalizeItem(value: unknown): FavouriteCountry | null {
  if (typeof value !== 'object' || value === null) return null;
  const item = value as Partial<FavouriteCountry>;
  if (typeof item.code !== 'string' || typeof item.name !== 'string') return null;

  return {
    code: item.code.toUpperCase(),
    name: item.name,
    officialName: typeof item.officialName === 'string' ? item.officialName : item.name,
    capital: item.capital ?? null,
    region: typeof item.region === 'string' ? item.region : 'Other',
    subregion: item.subregion ?? null,
    population: typeof item.population === 'number' ? item.population : 0,
    area: typeof item.area === 'number' ? item.area : null,
    landlocked: item.landlocked === true,
    flagUrl: item.flagUrl ?? null,
    flagEmoji: typeof item.flagEmoji === 'string' ? item.flagEmoji : '',
    visited: item.visited === true,
    note: typeof item.note === 'string' ? item.note : '',
  };
}

export const favouritesStorage = {
  async load(userKey = 'guest'): Promise<FavouriteCountry[]> {
    try {
      const scopedKey = keyFor(userKey);
      let raw = await AsyncStorage.getItem(scopedKey);

      // Migrate legacy unscoped favourites once into the signed-in user's storage.
      if (!raw && userKey !== 'guest') {
        const legacy = await AsyncStorage.getItem(LEGACY_FAVOURITES_KEY);
        if (legacy) {
          raw = legacy;
          await AsyncStorage.setItem(scopedKey, legacy);
          await AsyncStorage.removeItem(LEGACY_FAVOURITES_KEY);
        }
      }

      if (!raw) return [];
      const parsed: unknown = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.map(normalizeItem).filter((item): item is FavouriteCountry => item !== null);
    } catch {
      return [];
    }
  },

  async save(items: FavouriteCountry[], userKey = 'guest'): Promise<void> {
    try {
      await AsyncStorage.setItem(keyFor(userKey), JSON.stringify(items));
    } catch {
      // Ignore storage write failures so UI state remains responsive.
    }
  },

  async clear(userKey = 'guest'): Promise<void> {
    try {
      await AsyncStorage.removeItem(keyFor(userKey));
    } catch {
      // Ignore storage clear failures.
    }
  },
};
