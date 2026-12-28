import { bag, shirt } from '../mocks';
import { isProductList } from './products.ts';

describe('isProductList', () => {
  it.each(['id', 'title', 'price', 'image'])(
    'refuses a list with a product without %s',
    (field) => {
      expect(isProductList([bag, { ...shirt, [field]: undefined }])).toBe(false);
    },
  );

  it.each([null, 'Shirt'])('refuses a list that contains %s', (item) => {
    expect(isProductList([bag, item])).toBe(false);
  });

  it('refuses a body that is not a list', () => {
    expect(isProductList({ products: [bag] })).toBe(false);
  });
});
