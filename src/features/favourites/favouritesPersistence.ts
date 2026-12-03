import { createListenerMiddleware, isAnyOf } from '@reduxjs/toolkit';

import { countriesApi } from '@/features/countries/api/countriesApi';
import type { NetworkState } from '@/features/offline/networkSlice';

import {
  clearFavourites,
  type FavouritesState,
  removeFavourite,
  toggleFavourite,
} from './favouritesSlice';
import { favouritesStorage } from './storage/favouritesStorage';

type ListenerState = {
  favourites: FavouritesState;
  network?: NetworkState;
};

/**
 * Persists every favourite change to AsyncStorage and prefetches details
 * for newly favourited countries so they remain available offline.
 */
export const favouritesListenerMiddleware = createListenerMiddleware();

favouritesListenerMiddleware.startListening({
  matcher: isAnyOf(toggleFavourite, removeFavourite, clearFavourites),
  effect: async (action, listenerApi) => {
    const state = listenerApi.getState() as ListenerState;
    await favouritesStorage.save(state.favourites.items);

    if (toggleFavourite.match(action)) {
      const code = action.payload.code.toUpperCase();
      const added = state.favourites.items.some((item) => item.code === code);
      const isOffline = state.network
        ? !state.network.isConnected || state.network.isInternetReachable === false
        : false;

      if (added && !isOffline) {
        listenerApi.dispatch(
          countriesApi.endpoints.getCountryByCode.initiate(code, { subscribe: false }),
        );
      }
    }
  },
});
