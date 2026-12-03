import { createListenerMiddleware, isAnyOf } from '@reduxjs/toolkit';
import { Image } from 'expo-image';

import { countriesApi } from '@/features/countries/api/countriesApi';
import { photosApi, photoTitlesFor } from '@/features/countries/api/photosApi';
import type { NetworkState } from '@/features/offline/networkSlice';

import {
  clearFavourites,
  type FavouritesState,
  removeFavourite,
  setFavouriteNote,
  toggleFavourite,
  toggleVisited,
} from './favouritesSlice';
import { favouritesStorage } from './storage/favouritesStorage';

type ListenerState = {
  favourites: FavouritesState;
  network?: NetworkState;
};

/**
 * Persists user-scoped favourites to AsyncStorage and prefetches details,
 * flag PNGs, and Wikimedia landmark photos when a country is saved online.
 */
export const favouritesListenerMiddleware = createListenerMiddleware();

favouritesListenerMiddleware.startListening({
  matcher: isAnyOf(
    toggleFavourite,
    toggleVisited,
    setFavouriteNote,
    removeFavourite,
    clearFavourites,
  ),
  effect: async (action, listenerApi) => {
    const state = listenerApi.getState() as ListenerState;
    await favouritesStorage.save(state.favourites.items, state.favourites.userKey);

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

        if (action.payload.flagUrl) {
          Image.prefetch(action.payload.flagUrl).catch(() => {});
        }

        const photoAction = listenerApi.dispatch(
          photosApi.endpoints.getPlacePhoto.initiate(
            { titles: photoTitlesFor(action.payload) },
            { subscribe: false },
          ),
        );
        photoAction
          .unwrap()
          .then((photoUrl) => {
            if (photoUrl) Image.prefetch(photoUrl).catch(() => {});
          })
          .catch(() => {});
      }
    }
  },
});
