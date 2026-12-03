import {
  createAsyncThunk,
  createSelector,
  createSlice,
  type PayloadAction,
} from '@reduxjs/toolkit';

import type { CountrySummary } from '@/features/countries/types';

import { favouritesStorage } from './storage/favouritesStorage';

export type FavouritesState = {
  items: CountrySummary[];
  hydrated: boolean;
};

const initialState: FavouritesState = {
  items: [],
  hydrated: false,
};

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
    flagUrl: country.flagUrl,
    flagEmoji: country.flagEmoji,
  };
}

/** Loads saved favourites from AsyncStorage when the app starts. */
export const hydrateFavourites = createAsyncThunk<CountrySummary[]>(
  'favourites/hydrate',
  async () => favouritesStorage.load(),
);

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
        state.items.unshift(pickSummary(payload));
      }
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
        state.items = payload.map(pickSummary).filter((item) => {
          if (seen.has(item.code)) return false;
          seen.add(item.code);
          return true;
        });
        state.hydrated = true;
      })
      .addCase(hydrateFavourites.rejected, (state) => {
        state.hydrated = true;
      });
  },
});

export const { toggleFavourite, removeFavourite, clearFavourites } = favouritesSlice.actions;
export const favouritesReducer = favouritesSlice.reducer;

/* ---------- selectors ---------- */

type WithFavourites = { favourites: FavouritesState };

export const selectFavourites = (state: WithFavourites) => state.favourites.items;
export const selectFavouritesHydrated = (state: WithFavourites) => state.favourites.hydrated;
export const selectFavouritesCount = (state: WithFavourites) => state.favourites.items.length;

export const selectFavouriteCodes = createSelector([selectFavourites], (items) =>
  items.map((item) => item.code),
);

export const selectIsFavourite = (code: string) => (state: WithFavourites) => {
  const upper = code.toUpperCase();
  return state.favourites.items.some((item) => item.code === upper);
};
