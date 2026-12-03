import { combineReducers } from '@reduxjs/toolkit';

import { authReducer } from '@/features/auth/authSlice';
import { countriesApi } from '@/features/countries/api/countriesApi';
import { photosApi } from '@/features/countries/api/photosApi';
import { favouritesReducer } from '@/features/favourites/favouritesSlice';
import { networkReducer } from '@/features/offline/networkSlice';
import { settingsReducer } from '@/features/settings/settingsSlice';
import { api } from '@/services/api';

export const rootReducer = combineReducers({
  [api.reducerPath]: api.reducer,
  [countriesApi.reducerPath]: countriesApi.reducer,
  [photosApi.reducerPath]: photosApi.reducer,
  auth: authReducer,
  favourites: favouritesReducer,
  network: networkReducer,
  settings: settingsReducer,
});
