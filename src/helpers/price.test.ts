import { formatPrice } from './price.ts';

describe('formatPrice', () => {
  it.each([
    [22.3, '$22.30'],
    [695, '$695.00'],
    [1000, '$1,000.00'],
    [200.70000000000002, '$200.70'],
  ])('shows %s as %s', (price, text) => {
    expect(formatPrice(price)).toBe(text);
  });
});
