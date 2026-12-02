import { combineReducers } from '@reduxjs/toolkit';

import { authReducer } from '@/features/auth/authSlice';
import { countriesApi } from '@/features/countries/api/countriesApi';
import { api } from '@/services/api';

export const rootReducer = combineReducers({
  [api.reducerPath]: api.reducer,
  [countriesApi.reducerPath]: countriesApi.reducer,
  auth: authReducer,
});
