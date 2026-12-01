import * as SecureStore from 'expo-secure-store';

import type { Tokens, User } from '../types';

/**
 * Session persistence backed by expo-secure-store
 * (iOS Keychain / Android Keystore-encrypted storage).
 * Tokens are never written to AsyncStorage.
 */
const KEYS = {
  accessToken: 'atlasly.accessToken',
  refreshToken: 'atlasly.refreshToken',
  user: 'atlasly.user',
} as const;

const options: SecureStore.SecureStoreOptions = {
  keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK,
};

export type StoredSession = Tokens & { user: User | null };

export const tokenStorage = {
  async save({ accessToken, refreshToken, user }: StoredSession) {
    await Promise.all([
      SecureStore.setItemAsync(KEYS.accessToken, accessToken, options),
      SecureStore.setItemAsync(KEYS.refreshToken, refreshToken, options),
      user
        ? SecureStore.setItemAsync(KEYS.user, JSON.stringify(user), options)
        : SecureStore.deleteItemAsync(KEYS.user, options),
    ]);
  },

  async load(): Promise<StoredSession | null> {
    const [accessToken, refreshToken, rawUser] = await Promise.all([
      SecureStore.getItemAsync(KEYS.accessToken, options),
      SecureStore.getItemAsync(KEYS.refreshToken, options),
      SecureStore.getItemAsync(KEYS.user, options),
    ]);
    if (!accessToken || !refreshToken) return null;

    let user: User | null = null;
    try {
      user = rawUser ? (JSON.parse(rawUser) as User) : null;
    } catch {
      user = null;
    }
    return { accessToken, refreshToken, user };
  },

  async clear() {
    await Promise.all(Object.values(KEYS).map((key) => SecureStore.deleteItemAsync(key, options)));
  },
};
