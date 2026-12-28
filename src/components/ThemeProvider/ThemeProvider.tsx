import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { THEME } from '../../constants';
import { ThemeContext } from '../../contexts';
import { readSavedTheme, saveTheme } from '../../helpers';
import { useSystemTheme } from '../../hooks';
import type { Theme } from '../../types';

const { dark, light } = THEME;

interface ThemeProviderProps {
  children: ReactNode;
}

const ThemeProvider = ({ children }: ThemeProviderProps) => {
  const [chosenTheme, setChosenTheme] = useState<Theme | null>(readSavedTheme);
  const systemTheme = useSystemTheme();
  const theme = chosenTheme ?? systemTheme;

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const toggleTheme = () => {
    const nextTheme = theme === dark ? light : dark;
    setChosenTheme(nextTheme);
    saveTheme(nextTheme);
  };

  return <ThemeContext value={{ theme, toggleTheme }}>{children}</ThemeContext>;
};

export default ThemeProvider;
