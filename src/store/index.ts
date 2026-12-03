import { configureStore } from '@reduxjs/toolkit';

import { countriesApi } from '@/features/countries/api/countriesApi';
import { photosApi } from '@/features/countries/api/photosApi';
import { favouritesListenerMiddleware } from '@/features/favourites/favouritesPersistence';
import { settingsListenerMiddleware } from '@/features/settings/settingsPersistence';
import { api } from '@/services/api';

import { rootReducer } from './rootReducer';

export const store = configureStore({
  reducer: rootReducer,
  middleware: (getDefault) =>
    getDefault()
      .prepend(favouritesListenerMiddleware.middleware, settingsListenerMiddleware.middleware)
      .concat(api.middleware, countriesApi.middleware, photosApi.middleware),
});

export type RootState = ReturnType<typeof rootReducer>;
export type AppDispatch = typeof store.dispatch;
