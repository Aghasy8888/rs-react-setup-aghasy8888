import { expect } from '@playwright/test';
import type { Locator, Page } from '@playwright/test';
import { test } from './fixtures.ts';

const lightPage = 'rgb(255, 255, 255)';
const darkPage = 'rgb(28, 25, 23)';

const getThemeSwitch = (page: Page) => page.getByRole('switch', { name: 'Dark theme' });

const expectPageColor = async (page: Page, color: string) => {
  await expect(page.locator('body')).toHaveCSS('background-color', color);
};

const readColors = (locator: Locator) =>
  locator.evaluateAll((elements) =>
    elements
      .filter(({ childNodes }) =>
        [...childNodes].some(
          ({ nodeType, textContent }) => nodeType === Node.TEXT_NODE && textContent?.trim() !== '',
        ),
      )
      .map((element) => {
        let area = element;

        while (
          getComputedStyle(area).backgroundColor === 'rgba(0, 0, 0, 0)' &&
          area.parentElement !== null
        ) {
          area = area.parentElement;
        }

        return {
          label: element.textContent,
          text: getComputedStyle(element).color,
          background: getComputedStyle(area).backgroundColor,
        };
      }),
  );

const readLuminance = (color: string) => {
  const [red, green, blue] = (color.match(/\d+/gu) ?? []).map((part) => {
    const value = Number(part) / 255;

    return value <= 0.040_45 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });

  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
};

type Colors = Awaited<ReturnType<typeof readColors>>[number];

const isUnreadable = ({ text, background }: Colors) => {
  const luminances = [readLuminance(text), readLuminance(background)];

  return (Math.max(...luminances) + 0.05) / (Math.min(...luminances) + 0.05) < 4.5;
};

const expectReadable = (colors: Colors[]) => {
  expect(colors.filter((color) => isUnreadable(color))).toEqual([]);
};

test('the page has the system theme before any JavaScript runs', async ({ page }) => {
  await page.route(/\.js$/u, (route) => route.abort());
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('./');
  await expect(getThemeSwitch(page)).toHaveCount(0);
  await expectPageColor(page, darkPage);

  await page.emulateMedia({ colorScheme: 'light' });
  await expectPageColor(page, lightPage);
});

for (const { system, choice, firstColor, chosenColor } of [
  { system: 'light', choice: 'dark', firstColor: lightPage, chosenColor: darkPage },
  { system: 'dark', choice: 'light', firstColor: darkPage, chosenColor: lightPage },
] as const) {
  test(`a press turns the page ${choice} on a ${system} system, and a reload keeps it`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: system });
    await page.goto('./');
    await expectPageColor(page, firstColor);

    await getThemeSwitch(page).click();
    await expectPageColor(page, chosenColor);
    await expect(page.locator('html')).toHaveCSS('color-scheme', choice);

    await page.reload();
    await expect(getThemeSwitch(page)).toBeChecked({ checked: choice === 'dark' });
    await expectPageColor(page, chosenColor);
  });
}

test('the open page follows a change of the system', async ({ page }) => {
  await page.goto('./');
  await expect(getThemeSwitch(page)).not.toBeChecked();

  await page.emulateMedia({ colorScheme: 'dark' });
  await expect(getThemeSwitch(page)).toBeChecked();
  await expectPageColor(page, darkPage);
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`all text on every screen is readable in the ${colorScheme} theme`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await page.goto('./');
    await page.getByRole('button', { name: 'Add to cart: Product 1', exact: true }).click();

    for (const { address, expectedText } of [
      { address: './#/', expectedText: 'Products found: 20' },
      { address: './#/cart', expectedText: 'Total: $652.25' },
      { address: './#/abc', expectedText: 'There is no page at this address.' },
    ]) {
      await page.goto(address);
      await expect(page.getByText(expectedText)).toBeVisible();
      const colors = await readColors(page.locator('body *'));

      expect(colors.map(({ label }) => label)).toContain(expectedText);
      expectReadable(colors);
    }
  });

  test(`links and buttons stay readable when hovered and pressed in the ${colorScheme} theme`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme });
    await page.goto('./');
    const button = page.getByRole('button', { name: 'Add to cart: Product 1', exact: true });
    const link = page.getByRole('link', { name: 'Cart', exact: true });

    for (const control of [button, link]) {
      await expect(control).toBeVisible();
      const [normal] = await readColors(control);
      await control.hover();
      const [hovered] = await readColors(control);
      await page.mouse.down();
      const [pressed] = await readColors(control);
      await page.mouse.up();
      const colors = [normal, hovered, pressed];

      expectReadable(colors);
      expect(new Set(colors.map((color) => JSON.stringify(color))).size).toBe(3);
    }
  });
}
