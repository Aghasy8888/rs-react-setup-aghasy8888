import { THEME } from '../constants';
import type { Theme } from '../types';

const { dark, light } = THEME;
const themeKey = 'mini-shop:theme';

const isTheme = (value: string | null): value is Theme => value === light || value === dark;

export const readSavedTheme = (): Theme | null => {
  try {
    const saved = localStorage.getItem(themeKey);

    return isTheme(saved) ? saved : null;
  } catch {
    return null;
  }
};

export const saveTheme = (theme: Theme) => {
  try {
    localStorage.setItem(themeKey, theme);
  } catch {}
};
