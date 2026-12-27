import type { Product } from '../types';
import { add, selectCartCount, selectCartItems } from './cart-slice.ts';
import { setupStore } from './setup-store.ts';

const bag: Product = { id: 5, title: 'Backpack', price: 109.95, image: 'bag.png' };

describe('setupStore', () => {
  it('gives each store its own cart', () => {
    setupStore().dispatch(add(bag));

    expect(selectCartCount(setupStore().getState())).toBe(0);
  });

  it('starts with the cart it is given', () => {
    const firstStore = setupStore();
    firstStore.dispatch(add(bag));
    const secondStore = setupStore(firstStore.getState());

    expect(selectCartItems(secondStore.getState())).toEqual([{ ...bag, quantity: 1 }]);
  });
});
