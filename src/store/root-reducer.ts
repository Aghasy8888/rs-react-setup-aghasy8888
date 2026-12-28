import { combineReducers } from '@reduxjs/toolkit';
import { shopApi } from '../api';
import { cartSlice } from './cart-slice.ts';

export const rootReducer = combineReducers({
  [cartSlice.reducerPath]: cartSlice.reducer,
  [shopApi.reducerPath]: shopApi.reducer,
});
