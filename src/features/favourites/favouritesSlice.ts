import {
  createAsyncThunk,
  createSelector,
  createSlice,
  type PayloadAction,
} from '@reduxjs/toolkit';

import type { CountrySummary } from '@/features/countries/types';
import { isLogoutSettled, sessionExpired } from '@/services/authEvents';

import { type FavouriteCountry, favouritesStorage } from './storage/favouritesStorage';

export type FavouritesState = {
  items: FavouriteCountry[];
  hydrated: boolean;
  userKey: string;
};

const initialState: FavouritesState = {
  items: [],
  hydrated: false,
  userKey: 'guest',
};

const MAX_NOTE_LENGTH = 200;

/** Keeps only the lightweight summary fields when storing a favourite. */
function pickSummary(country: CountrySummary): CountrySummary {
  return {
    code: country.code.toUpperCase(),
    name: country.name,
    officialName: country.officialName,
    capital: country.capital,
    region: country.region,
    subregion: country.subregion,
    population: country.population,
    area: country.area ?? null,
    landlocked: country.landlocked === true,
    flagUrl: country.flagUrl,
    flagEmoji: country.flagEmoji,
  };
}

/** Loads saved favourites for the active user from AsyncStorage. */
export const hydrateFavourites = createAsyncThunk<
  { items: FavouriteCountry[]; userKey: string },
  string | undefined
>('favourites/hydrate', async (userKey = 'guest') => ({
  items: await favouritesStorage.load(userKey),
  userKey,
}));

const favouritesSlice = createSlice({
  name: 'favourites',
  initialState,
  reducers: {
    toggleFavourite(state, { payload }: PayloadAction<CountrySummary>) {
      const code = payload.code.toUpperCase();
      const index = state.items.findIndex((item) => item.code === code);
      if (index >= 0) {
        state.items.splice(index, 1);
      } else {
        state.items.unshift({ ...pickSummary(payload), visited: false, note: '' });
      }
    },
    toggleVisited(state, { payload }: PayloadAction<string>) {
      const code = payload.toUpperCase();
      const target = state.items.find((item) => item.code === code);
      if (target) target.visited = !target.visited;
    },
    setFavouriteNote(state, { payload }: PayloadAction<{ code: string; note: string }>) {
      const code = payload.code.toUpperCase();
      const target = state.items.find((item) => item.code === code);
      if (target) target.note = payload.note.trim().slice(0, MAX_NOTE_LENGTH);
    },
    removeFavourite(state, { payload }: PayloadAction<string>) {
      const code = payload.toUpperCase();
      state.items = state.items.filter((item) => item.code !== code);
    },
    clearFavourites(state) {
      state.items = [];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(hydrateFavourites.fulfilled, (state, { payload }) => {
        const seen = new Set<string>();
        state.items = payload.items
          .map((item) => ({
            ...pickSummary(item),
            visited: item.visited === true,
            note: typeof item.note === 'string' ? item.note : '',
          }))
          .filter((item) => {
            if (seen.has(item.code)) return false;
            seen.add(item.code);
            return true;
          });
        state.userKey = payload.userKey;
        state.hydrated = true;
      })
      .addCase(hydrateFavourites.rejected, (state) => {
        state.hydrated = true;
      })
      .addCase(sessionExpired, () => initialState)
      .addMatcher(isLogoutSettled, () => initialState);
  },
});

export const {
  toggleFavourite,
  toggleVisited,
  setFavouriteNote,
  removeFavourite,
  clearFavourites,
} = favouritesSlice.actions;
export const favouritesReducer = favouritesSlice.reducer;

/* ---------- selectors ---------- */

type WithFavourites = { favourites: FavouritesState };

export const selectFavourites = (state: WithFavourites) => state.favourites.items;
export const selectFavouritesHydrated = (state: WithFavourites) => state.favourites.hydrated;
export const selectFavouritesCount = (state: WithFavourites) => state.favourites.items.length;
export const selectVisitedCount = (state: WithFavourites) =>
  state.favourites.items.filter((item) => item.visited).length;

export const selectFavouriteCodes = createSelector([selectFavourites], (items) =>
  items.map((item) => item.code),
);

export const selectIsFavourite = (code: string) => (state: WithFavourites) => {
  const upper = code.toUpperCase();
  return state.favourites.items.some((item) => item.code === upper);
};
