import type { Product } from '../types';

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

export const isProduct = (value: unknown): value is Product =>
  isRecord(value) &&
  typeof value.id === 'number' &&
  typeof value.title === 'string' &&
  typeof value.price === 'number' &&
  typeof value.image === 'string';

export const isProductList = (value: unknown): value is Product[] =>
  Array.isArray(value) && value.every((item) => isProduct(item));
