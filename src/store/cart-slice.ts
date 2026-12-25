import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { CartState, Product } from '../types';

const initialState: CartState = { items: [] };

export const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    add: ({ items }, { payload: { id, title, price, image } }: PayloadAction<Product>) => {
      const itemInCart = items.find((item) => item.id === id);

      if (itemInCart === undefined) {
        items.push({ id, title, price, image, quantity: 1 });
      } else {
        itemInCart.quantity += 1;
      }
    },
  },
  selectors: {
    selectCartCount: ({ items }) => items.reduce((count, { quantity }) => count + quantity, 0),
    selectCartTotal: ({ items }) =>
      items.reduce((total, { price, quantity }) => total + price * quantity, 0),
  },
});

export const { add } = cartSlice.actions;
export const { selectCartCount, selectCartTotal } = cartSlice.selectors;
