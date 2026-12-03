import AsyncStorage from '@react-native-async-storage/async-storage';

export type ThemeMode = 'system' | 'light' | 'dark';

const THEME_KEY = 'atlasly.themeMode';

function isThemeMode(value: unknown): value is ThemeMode {
  return value === 'system' || value === 'light' || value === 'dark';
}

export const themeStorage = {
  async load(): Promise<ThemeMode> {
    try {
      const value = await AsyncStorage.getItem(THEME_KEY);
      return isThemeMode(value) ? value : 'system';
    } catch {
      return 'system';
    }
  },

  async save(mode: ThemeMode): Promise<void> {
    try {
      await AsyncStorage.setItem(THEME_KEY, mode);
    } catch {
      // Ignore storage write errors so theme switching stays responsive.
    }
  },
};
