import { test as base } from '@playwright/test';
import type { Product } from '../src/types';

export const products: readonly Product[] = Array.from({ length: 20 }, (_, index) => ({
  id: index + 1,
  title: `Product ${index + 1}`,
  price: 652.25,
  image: `https://fakestoreapi.com/img/${index + 1}.png`,
}));

const image = '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" />';

export const test = base.extend({
  context: async ({ context }, provide) => {
    await context.route(/^https:/u, (route) => route.abort());
    await context.route('https://fakestoreapi.com/products', (route) =>
      route.fulfill({ json: products }),
    );
    await context.route('https://fakestoreapi.com/img/*', (route) =>
      route.fulfill({ contentType: 'image/svg+xml', body: image }),
    );
    await provide(context);
  },
});
