import { createListenerMiddleware } from '@reduxjs/toolkit';

import { setThemeMode, type SettingsState } from './settingsSlice';
import { themeStorage } from './storage/themeStorage';

type WithSettings = { settings: SettingsState };

/** Persists theme mode changes to AsyncStorage so the user's choice survives restarts. */
export const settingsListenerMiddleware = createListenerMiddleware();

settingsListenerMiddleware.startListening({
  actionCreator: setThemeMode,
  effect: async (_action, listenerApi) => {
    const state = listenerApi.getState() as WithSettings;
    await themeStorage.save(state.settings.themeMode);
  },
});
