import { configureStore } from '@reduxjs/toolkit';
import { setupListeners } from '@reduxjs/toolkit/query';

import { countriesApi } from '@/features/countries/api/countriesApi';
import { photosApi } from '@/features/countries/api/photosApi';
import { api } from '@/services/api';

import { rootReducer } from './rootReducer';

export const store = configureStore({
  reducer: rootReducer,
  middleware: (getDefault) =>
    getDefault().concat(api.middleware, countriesApi.middleware, photosApi.middleware),
});

// Enables refetchOnFocus / refetchOnReconnect for RTK Query hooks.
setupListeners(store.dispatch);

export type RootState = ReturnType<typeof rootReducer>;
export type AppDispatch = typeof store.dispatch;
