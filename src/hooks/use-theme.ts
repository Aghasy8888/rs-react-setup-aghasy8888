import { useContext } from 'react';
import { ThemeContext } from '../contexts';

export const useTheme = () => {
  const themeState = useContext(ThemeContext);

  if (themeState === null) {
    throw new Error('useTheme must be used inside ThemeProvider');
  }

  return themeState;
};
