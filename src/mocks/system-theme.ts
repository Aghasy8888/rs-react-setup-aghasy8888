import { THEME } from '../constants';
import type { Theme } from '../types';

const { dark, light } = THEME;
const listeners = new Set<() => void>();
let systemTheme: Theme = light;

export const setSystemTheme = (theme: Theme) => {
  systemTheme = theme;

  for (const onChange of listeners) {
    onChange();
  }
};

export const matchMedia = (query: string) => ({
  matches: query === '(prefers-color-scheme: dark)' && systemTheme === dark,
  addEventListener: (_type: string, onChange: () => void) => {
    listeners.add(onChange);
  },
  removeEventListener: (_type: string, onChange: () => void) => {
    listeners.delete(onChange);
  },
});
