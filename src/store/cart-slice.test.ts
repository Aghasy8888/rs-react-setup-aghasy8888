import type { Product } from '../types';
import {
  add,
  changeQuantity,
  remove,
  selectCartCount,
  selectCartItems,
  selectCartTotal,
} from './cart-slice.ts';
import { setupStore } from './setup-store.ts';

const bag: Product = { id: 5, title: 'Backpack', price: 10, image: 'bag.png' };
const shirt: Product = { id: 2, title: 'Shirt', price: 22.3, image: 'shirt.png' };
const ring: Product = { id: 9, title: 'Ring', price: 695, image: 'ring.png' };

const storeWith = (...products: Product[]) => {
  const store = setupStore();

  for (const product of products) {
    store.dispatch(add(product));
  }

  return store;
};

describe('a new cart', () => {
  it('starts empty, with a count and total of 0', () => {
    const state = setupStore().getState();

    expect(selectCartItems(state)).toEqual([]);
    expect(selectCartCount(state)).toBe(0);
    expect(selectCartTotal(state)).toBe(0);
  });
});

describe('adding a product', () => {
  it('creates a row with a quantity of 1 for a new product', () => {
    const store = storeWith(bag);

    expect(selectCartItems(store.getState())).toEqual([{ ...bag, quantity: 1 }]);
  });

  it('raises the quantity by 1 for a product already in the cart, with no second row', () => {
    const store = storeWith(bag, shirt, ring, shirt);

    expect(selectCartItems(store.getState())).toEqual([
      { ...bag, quantity: 1 },
      { ...shirt, quantity: 2 },
      { ...ring, quantity: 1 },
    ]);
  });

  it('keeps rows in the order they were first added', () => {
    const store = storeWith(bag, shirt, bag);

    expect(selectCartItems(store.getState()).map(({ id }) => id)).toEqual([bag.id, shirt.id]);
  });

  it('stores only the id, title, price, image and quantity', () => {
    const bagFromApi = { ...bag, description: 'For 15" laptops', category: 'bags' };
    const store = storeWith(bagFromApi);

    expect(selectCartItems(store.getState())).toEqual([{ ...bag, quantity: 1 }]);
  });
});

describe('reading the cart', () => {
  it('gives the same array when nothing changed between two reads', () => {
    const state = storeWith(bag).getState();

    expect(selectCartItems(state)).toBe(selectCartItems(state));
  });

  it('adds up the quantities for the count, not the rows', () => {
    const store = storeWith(bag, shirt, bag);

    expect(selectCartCount(store.getState())).toBe(3);
  });

  it('adds up price × quantity of every row for the total', () => {
    const store = storeWith(shirt, bag);
    store.dispatch(changeQuantity({ id: shirt.id, quantity: 9 }));

    expect(selectCartTotal(store.getState())).toBeCloseTo(210.7, 2);
  });
});

describe('changing the quantity', () => {
  it('sets the given number and does not add to it', () => {
    const store = storeWith(bag, shirt, ring);
    store.dispatch(changeQuantity({ id: shirt.id, quantity: 5 }));

    expect(selectCartItems(store.getState())).toEqual([
      { ...bag, quantity: 1 },
      { ...shirt, quantity: 5 },
      { ...ring, quantity: 1 },
    ]);
  });

  it('accepts a quantity of 1', () => {
    const store = storeWith(bag, bag);
    store.dispatch(changeQuantity({ id: bag.id, quantity: 1 }));

    expect(selectCartItems(store.getState())).toEqual([{ ...bag, quantity: 1 }]);
  });

  it('accepts a quantity of 1,000, because there is no maximum', () => {
    const store = storeWith(bag);
    store.dispatch(changeQuantity({ id: bag.id, quantity: 1000 }));

    expect(selectCartItems(store.getState())).toEqual([{ ...bag, quantity: 1000 }]);
  });

  it('leaves the other rows untouched', () => {
    const store = storeWith(bag, shirt);
    const [, shirtBefore] = selectCartItems(store.getState());
    store.dispatch(changeQuantity({ id: bag.id, quantity: 3 }));
    const [, shirtAfter] = selectCartItems(store.getState());

    expect(shirtAfter).toBe(shirtBefore);
  });
});

describe('ignoring a wrong change', () => {
  it.each([0, -1, 2.5, Number.NaN])('ignores a quantity of %s', (quantity) => {
    const store = storeWith(bag);
    const before = store.getState();
    store.dispatch(changeQuantity({ id: bag.id, quantity }));

    expect(store.getState()).toBe(before);
  });

  it('changes nothing for an unknown id', () => {
    const store = storeWith(bag);
    const before = store.getState();
    store.dispatch(changeQuantity({ id: ring.id, quantity: 3 }));

    expect(store.getState()).toBe(before);
  });
});

describe('removing a product', () => {
  it('deletes the row, whatever its quantity', () => {
    const store = storeWith(bag, bag, shirt);
    store.dispatch(remove(bag.id));

    expect(selectCartItems(store.getState())).toEqual([{ ...shirt, quantity: 1 }]);
  });

  it('leaves the other rows and their order alone', () => {
    const store = storeWith(bag, shirt, ring);
    const [bagBefore, , ringBefore] = selectCartItems(store.getState());
    store.dispatch(remove(shirt.id));
    const after = selectCartItems(store.getState());

    expect(after).toHaveLength(2);
    expect(after[0]).toBe(bagBefore);
    expect(after[1]).toBe(ringBefore);
  });

  it('leaves an empty cart with a count and total of 0 after the last row', () => {
    const store = storeWith(bag);
    store.dispatch(remove(bag.id));
    const state = store.getState();

    expect(selectCartItems(state)).toEqual([]);
    expect(selectCartCount(state)).toBe(0);
    expect(selectCartTotal(state)).toBe(0);
  });

  it('changes nothing for an unknown id', () => {
    const store = storeWith(bag);
    const before = store.getState();
    store.dispatch(remove(ring.id));

    expect(store.getState()).toBe(before);
  });
});
