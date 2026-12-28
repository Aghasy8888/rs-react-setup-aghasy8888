import { readSavedCart, saveCart, watchSavedCart } from '../helpers';
import { replace } from './cart-slice.ts';
import { setupStore } from './setup-store.ts';

export const setupSavedStore = () => {
  const store = setupStore({ cart: { items: readSavedCart() } });
  let { cart } = store.getState();

  store.subscribe(() => {
    const { cart: nextCart } = store.getState();

    if (nextCart !== cart) {
      cart = nextCart;
      saveCart(cart.items);
    }
  });

  watchSavedCart((items) => {
    store.dispatch(replace(items));
  });

  return store;
};
