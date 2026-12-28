import { THEME } from '../../constants';
import { useTheme } from '../../hooks';
import styles from './ThemeSwitch.module.css';

const { dark } = THEME;

const ThemeSwitch = () => {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      role="switch"
      aria-checked={theme === dark}
      className={styles.themeSwitch}
      onClick={toggleTheme}
    >
      Dark theme
      <span className={styles.track} aria-hidden="true" />
    </button>
  );
};

export default ThemeSwitch;
