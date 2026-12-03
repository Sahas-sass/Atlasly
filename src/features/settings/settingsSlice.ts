import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';

import { type ThemeMode, themeStorage } from './storage/themeStorage';

export type SettingsState = {
  themeMode: ThemeMode;
  hydrated: boolean;
};

const initialState: SettingsState = {
  themeMode: 'system',
  hydrated: false,
};

/** Restores the user's saved appearance preference from AsyncStorage. */
export const hydrateSettings = createAsyncThunk<ThemeMode>('settings/hydrate', async () =>
  themeStorage.load(),
);

const settingsSlice = createSlice({
  name: 'settings',
  initialState,
  reducers: {
    setThemeMode(state, { payload }: PayloadAction<ThemeMode>) {
      state.themeMode = payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(hydrateSettings.fulfilled, (state, { payload }) => {
        state.themeMode = payload;
        state.hydrated = true;
      })
      .addCase(hydrateSettings.rejected, (state) => {
        state.hydrated = true;
      });
  },
});

export const { setThemeMode } = settingsSlice.actions;
export const settingsReducer = settingsSlice.reducer;

/* ---------- selectors ---------- */

type WithSettings = { settings: SettingsState };

export const selectThemeMode = (state: WithSettings) => state.settings.themeMode;
export const selectSettingsHydrated = (state: WithSettings) => state.settings.hydrated;
