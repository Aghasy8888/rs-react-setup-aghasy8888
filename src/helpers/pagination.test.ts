import { PAGE_ITEM } from '../constants';
import { pageItems } from './pagination.ts';

const { ellipsis } = PAGE_ITEM;

describe('pageItems', () => {
  it('returns no items when there are no pages', () => {
    expect(pageItems(1, 0)).toEqual([]);
  });

  it('lists every page when the count is small', () => {
    expect(pageItems(2, 5)).toEqual([1, 2, 3, 4, 5]);
  });

  it('adds ellipsis windows for a long catalog', () => {
    expect(pageItems(1, 42)).toEqual([1, 2, 3, 4, 5, ellipsis, 42]);
    expect(pageItems(20, 42)).toEqual([1, ellipsis, 19, 20, 21, ellipsis, 42]);
    expect(pageItems(42, 42)).toEqual([1, ellipsis, 38, 39, 40, 41, 42]);
  });
});
