import { createContext } from 'react';
import type { ThemeState } from '../types';

export const ThemeContext = createContext<ThemeState | null>(null);
