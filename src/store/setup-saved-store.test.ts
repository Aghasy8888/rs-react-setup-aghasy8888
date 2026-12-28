import { http, HttpResponse } from 'msw';
import { shopApi } from '../api';
import { bag, productsUrl, ring, server, shirt } from '../mocks';
import type { Product } from '../types';
import { add, changeQuantity, remove, selectCartItems } from './cart-slice.ts';
import { setupSavedStore } from './setup-saved-store.ts';

const cartKey = 'mini-shop:cart';
const bagRow = { ...bag, quantity: 1 };
const shirtRow = { ...shirt, quantity: 2 };

type SavedStore = ReturnType<typeof setupSavedStore>;

const readItems = (store: SavedStore) => selectCartItems(store.getState());

const readNextVisit = () => readItems(setupSavedStore());

const loadProducts = async (store: SavedStore, products: Product[]) => {
  server.use(http.get(productsUrl, () => HttpResponse.json(products)));
  const subscribersAreTold = new Promise<void>((resolve) => {
    store.subscribe(() => {
      if (shopApi.endpoints.getProducts.select()(store.getState()).isSuccess) {
        resolve();
      }
    });
  });
  await store.dispatch(shopApi.endpoints.getProducts.initiate());
  await subscribersAreTold;
};

const changeInAnotherTab = (key: string | null, value: unknown) => {
  localStorage.setItem(cartKey, JSON.stringify(value));
  window.dispatchEvent(new StorageEvent('storage', { key }));
};

const throwBlocked = () => {
  throw new Error('Storage is blocked');
};

afterEach(() => {
  vi.restoreAllMocks();
});

describe('the next visit', () => {
  it('starts with an empty cart when nothing was saved', () => {
    expect(readNextVisit()).toEqual([]);
  });

  it('has every added, changed and removed row, in the same order', () => {
    const store = setupSavedStore();
    store.dispatch(add(ring));
    store.dispatch(add(bag));
    store.dispatch(add(shirt));
    expect(readNextVisit()).toEqual([{ ...ring, quantity: 1 }, bagRow, { ...shirt, quantity: 1 }]);

    store.dispatch(changeQuantity({ id: shirt.id, quantity: 2 }));
    expect(readNextVisit()).toEqual([{ ...ring, quantity: 1 }, bagRow, shirtRow]);

    store.dispatch(remove(ring.id));
    expect(readNextVisit()).toEqual([bagRow, shirtRow]);
  });

  it('starts with an empty cart after the last row was removed', () => {
    const store = setupSavedStore();
    store.dispatch(add(bag));
    store.dispatch(remove(bag.id));

    expect(readNextVisit()).toEqual([]);
  });
});

describe('a broken saved cart', () => {
  it.each([
    { reason: 'no title', row: { ...bagRow, title: undefined } },
    { reason: 'a price that is text', row: { ...bagRow, price: '109.95' } },
    { reason: 'no quantity', row: bag },
    { reason: 'a quantity of 0', row: { ...bagRow, quantity: 0 } },
    { reason: 'a quantity of 1.5', row: { ...bagRow, quantity: 1.5 } },
    { reason: 'a quantity that is text', row: { ...bagRow, quantity: '1' } },
    { reason: 'nothing in it', row: null },
  ])('loses only the row with $reason', ({ row }) => {
    localStorage.setItem(cartKey, JSON.stringify([shirtRow, row]));

    expect(readNextVisit()).toEqual([shirtRow]);
  });

  it('keeps only the first row when a product is saved in two rows', () => {
    localStorage.setItem(cartKey, JSON.stringify([shirtRow, bagRow, { ...shirtRow, quantity: 5 }]));

    expect(readNextVisit()).toEqual([shirtRow, bagRow]);
  });

  it.each(['{"items":[]}', 'null', '5', 'not JSON', ''])('gives an empty cart for "%s"', (text) => {
    localStorage.setItem(cartKey, text);

    expect(readNextVisit()).toEqual([]);
  });

  it('does not matter when the storage is blocked: the cart still works', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(throwBlocked);
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(throwBlocked);
    const store = setupSavedStore();
    store.dispatch(add(bag));

    expect(readItems(store)).toEqual([bagRow]);
  });
});

describe('when the products arrive', () => {
  it('a new price, title and image replace the saved ones, and the quantity stays', async () => {
    const newShirt = { ...shirt, title: 'New shirt', price: 30, image: 'new.png' };
    localStorage.setItem(cartKey, JSON.stringify([bagRow, shirtRow]));
    const store = setupSavedStore();
    await loadProducts(store, [newShirt, bag]);

    expect(readItems(store)).toEqual([bagRow, { ...newShirt, quantity: 2 }]);
    expect(readNextVisit()).toEqual([bagRow, { ...newShirt, quantity: 2 }]);
  });

  it('nothing is written when the prices are the same', async () => {
    const store = setupSavedStore();
    store.dispatch(add(bag));
    store.dispatch(add(shirt));
    const write = vi.spyOn(Storage.prototype, 'setItem');
    await loadProducts(store, [bag, shirt]);

    expect(write).not.toHaveBeenCalled();
  });

  it('a product that the shop no longer lists keeps its row', async () => {
    localStorage.setItem(cartKey, JSON.stringify([bagRow, shirtRow]));
    const store = setupSavedStore();
    await loadProducts(store, [shirt]);

    expect(readItems(store)).toEqual([bagRow, shirtRow]);
  });

  it('the saved prices stay when the request fails', async () => {
    server.use(http.get(productsUrl, () => new HttpResponse(null, { status: 500 })));
    localStorage.setItem(cartKey, JSON.stringify([bagRow]));
    const store = setupSavedStore();
    await store.dispatch(shopApi.endpoints.getProducts.initiate());

    expect(readItems(store)).toEqual([bagRow]);
  });
});

describe('another tab', () => {
  it('changes the cart in this tab too', () => {
    const store = setupSavedStore();
    store.dispatch(add(bag));
    changeInAnotherTab(cartKey, [bagRow, shirtRow]);

    expect(readItems(store)).toEqual([bagRow, shirtRow]);
  });

  it('keeps the cart when another tab clears the whole storage', () => {
    const store = setupSavedStore();
    store.dispatch(add(bag));
    changeInAnotherTab(null, []);

    expect(readItems(store)).toEqual([bagRow]);
  });

  it('does not touch the cart when it saves something else', () => {
    const store = setupSavedStore();
    store.dispatch(add(bag));
    changeInAnotherTab('mini-shop:theme', [shirtRow]);

    expect(readItems(store)).toEqual([bagRow]);
  });
});
