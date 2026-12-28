import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import { shopApi } from '../api';
import type { CartItem, CartState, Product } from '../types';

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
    changeQuantity: (
      { items },
      { payload: { id, quantity } }: PayloadAction<Pick<CartItem, 'id' | 'quantity'>>,
    ) => {
      const itemInCart = items.find((item) => item.id === id);
      const isValidQuantity = Number.isInteger(quantity) && quantity >= 1;

      if (itemInCart !== undefined && isValidQuantity) {
        itemInCart.quantity = quantity;
      }
    },
    remove: ({ items }, { payload: id }: PayloadAction<CartItem['id']>) => {
      const index = items.findIndex((item) => item.id === id);

      if (index !== -1) {
        items.splice(index, 1);
      }
    },
    replace: (_state, { payload: items }: PayloadAction<CartItem[]>) => ({ items }),
  },
  extraReducers: (builder) => {
    builder.addMatcher(
      shopApi.endpoints.getProducts.matchFulfilled,
      ({ items }, { payload: products }) => {
        for (const item of items) {
          const product = products.find(({ id }) => id === item.id);

          if (product !== undefined) {
            item.title = product.title;
            item.price = product.price;
            item.image = product.image;
          }
        }
      },
    );
  },
  selectors: {
    selectCartItems: ({ items }) => items,
    selectCartCount: ({ items }) => items.reduce((count, { quantity }) => count + quantity, 0),
    selectCartTotal: ({ items }) =>
      items.reduce((total, { price, quantity }) => total + price * quantity, 0),
  },
});

export const { add, changeQuantity, remove, replace } = cartSlice.actions;
export const { selectCartCount, selectCartItems, selectCartTotal } = cartSlice.selectors;
