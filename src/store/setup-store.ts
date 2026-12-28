import { configureStore } from '@reduxjs/toolkit';
import { shopApi } from '../api';
import type { RootState } from '../types';
import { rootReducer } from './root-reducer.ts';

export const setupStore = (preloadedState?: Partial<RootState>) =>
  configureStore({
    reducer: rootReducer,
    middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(shopApi.middleware),
    preloadedState,
  });
