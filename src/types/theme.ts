import type { THEME } from '../constants';

export type Theme = (typeof THEME)[keyof typeof THEME];

export interface ThemeState {
  readonly theme: Theme;
  readonly toggleTheme: () => void;
}
