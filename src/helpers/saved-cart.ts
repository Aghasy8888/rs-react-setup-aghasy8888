import type { CartItem } from '../types';
import { isProduct } from './products.ts';

const cartKey = 'mini-shop:cart';

const isCartItem = (value: unknown): value is CartItem =>
  isProduct(value) &&
  'quantity' in value &&
  typeof value.quantity === 'number' &&
  Number.isInteger(value.quantity) &&
  value.quantity >= 1;

const isFirstWithItsId = ({ id }: CartItem, index: number, items: CartItem[]) =>
  items.findIndex((item) => item.id === id) === index;

export const readSavedCart = (): CartItem[] => {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(cartKey) ?? '[]');

    if (!Array.isArray(saved)) {
      return [];
    }

    return saved
      .filter((item) => isCartItem(item))
      .filter((item, index, items) => isFirstWithItsId(item, index, items));
  } catch {
    return [];
  }
};

export const saveCart = (items: readonly CartItem[]) => {
  try {
    localStorage.setItem(cartKey, JSON.stringify(items));
  } catch {}
};

export const watchSavedCart = (onChange: (items: CartItem[]) => void) => {
  window.addEventListener('storage', ({ key }) => {
    if (key === cartKey) {
      onChange(readSavedCart());
    }
  });
};
