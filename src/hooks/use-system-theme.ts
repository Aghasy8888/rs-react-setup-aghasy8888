import { useSyncExternalStore } from 'react';
import { THEME } from '../constants';
import type { Theme } from '../types';

const { dark, light } = THEME;
const darkQuery = '(prefers-color-scheme: dark)';

const subscribe = (onChange: () => void) => {
  const media = window.matchMedia(darkQuery);
  media.addEventListener('change', onChange);

  return () => {
    media.removeEventListener('change', onChange);
  };
};

const readSystemTheme = (): Theme => (window.matchMedia(darkQuery).matches ? dark : light);

export const useSystemTheme = () => useSyncExternalStore(subscribe, readSystemTheme);
