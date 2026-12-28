import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { THEME } from '../../constants';
import { setSystemTheme } from '../../mocks';
import type { Theme } from '../../types';
import ThemeSwitch from '../ThemeSwitch/ThemeSwitch.tsx';
import ThemeProvider from './ThemeProvider.tsx';

const { dark, light } = THEME;
const themeKey = 'mini-shop:theme';
const themes = [
  { theme: light, otherTheme: dark },
  { theme: dark, otherTheme: light },
];

const renderSwitch = () => {
  const user = userEvent.setup();
  render(
    <ThemeProvider>
      <ThemeSwitch />
    </ThemeProvider>,
  );

  return { user, themeSwitch: screen.getByRole('switch', { name: 'Dark theme' }) };
};

const expectTheme = (theme: Theme) => {
  expect(document.documentElement).toHaveAttribute('data-theme', theme);
  expect(screen.getByRole('switch', { name: 'Dark theme' })).toHaveAttribute(
    'aria-checked',
    String(theme === dark),
  );
};

const throwBlocked = () => {
  throw new Error('Storage is blocked');
};

afterEach(() => {
  vi.restoreAllMocks();
});

describe('before a choice', () => {
  it.each(themes)('a new visitor with a $theme system sees the $theme theme', ({ theme }) => {
    setSystemTheme(theme);
    renderSwitch();

    expectTheme(theme);
  });

  it('nothing is saved', () => {
    setSystemTheme(dark);
    renderSwitch();

    expect(localStorage).toHaveLength(0);
  });

  it('the theme follows a change of the system at once', () => {
    renderSwitch();
    act(() => {
      setSystemTheme(dark);
    });

    expectTheme(dark);
  });
});

describe('a press on the switch', () => {
  it.each(themes)(
    'changes $theme to $otherTheme, saves it and keeps the focus',
    async ({ theme, otherTheme }) => {
      setSystemTheme(theme);
      const { user, themeSwitch } = renderSwitch();
      await user.click(themeSwitch);

      expectTheme(otherTheme);
      expect(localStorage.getItem(themeKey)).toBe(otherTheme);
      expect(themeSwitch).toHaveFocus();
    },
  );

  it('changes the theme back when it is pressed again', async () => {
    const { user, themeSwitch } = renderSwitch();
    await user.click(themeSwitch);
    await user.click(themeSwitch);

    expectTheme(light);
    expect(localStorage.getItem(themeKey)).toBe(light);
  });

  it('stops following the system', async () => {
    const { user, themeSwitch } = renderSwitch();
    await user.click(themeSwitch);
    await user.click(themeSwitch);
    act(() => {
      setSystemTheme(dark);
    });

    expectTheme(light);
  });
});

describe('the saved value', () => {
  it.each(themes)('$theme wins over a $otherTheme system', ({ theme, otherTheme }) => {
    localStorage.setItem(themeKey, theme);
    setSystemTheme(otherTheme);
    renderSwitch();

    expectTheme(theme);
  });

  it.each(['blue', '', 'DARK'])('"%s" is ignored, and the system theme is used', (value) => {
    localStorage.setItem(themeKey, value);
    setSystemTheme(dark);
    renderSwitch();

    expectTheme(dark);
  });

  it('is not needed: the switch works when the storage is blocked', async () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(throwBlocked);
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(throwBlocked);
    setSystemTheme(dark);
    const { user, themeSwitch } = renderSwitch();
    expectTheme(dark);
    await user.click(themeSwitch);

    expectTheme(light);
  });
});

it('a component that reads the theme without a provider throws a clear error', () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});

  expect(() => render(<ThemeSwitch />)).toThrow('useTheme must be used inside ThemeProvider');
});
