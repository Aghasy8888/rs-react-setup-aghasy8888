import { expect } from '@playwright/test';
import type { Locator, Page } from '@playwright/test';
import { products, test } from './fixtures.ts';

const narrowPhone = { width: 280, height: 568 };

const lowScreen = { width: 320, height: 256 };

const getSummary = (page: Page) => page.getByRole('region', { name: 'Cart summary' });

const getCartLink = (page: Page) => page.getByRole('link', { name: 'Cart', exact: true });

const getAddButton = (page: Page, title: string) =>
  page.getByRole('button', { name: `Add to cart: ${title}`, exact: true });

const readBox = async (locator: Locator) => {
  const box = await locator.boundingBox();

  if (box === null) {
    throw new Error('The element is not on the page');
  }

  return { top: box.y, bottom: box.y + box.height };
};

const readCovered = async (page: Page, control: Locator) => {
  const { bottom } = await readBox(getSummary(page));
  const { top } = await readBox(control);

  return Math.max(0, bottom - top);
};

test('the summary and the link to the cart are still on screen after adding the last product', async ({
  page,
}) => {
  await page.goto('./');
  await expect(getSummary(page)).toContainText('Cart: 0 items, $0.00');
  await getAddButton(page, 'Product 20').click();

  await expect(getSummary(page)).toContainText('Cart: 1 item, $652.25');
  await expect(getSummary(page)).toBeInViewport({ ratio: 1 });
  await expect(getCartLink(page)).toBeInViewport({ ratio: 1 });

  await getCartLink(page).click();
  await expect(page).toHaveURL(/#\/cart$/u);
  await expect(page.getByRole('heading', { name: 'Product 20' })).toBeVisible();
});

test('the bar scrolls away on a low screen, so it does not fill it', async ({ page }) => {
  await page.setViewportSize(lowScreen);
  await page.goto('./');
  await expect(getSummary(page)).toBeInViewport();
  await getAddButton(page, 'Product 20').click();

  await expect(getSummary(page)).toContainText('Cart: 1 item, $652.25');
  await expect(getSummary(page)).not.toBeInViewport();
});

test('the cart link works while an image is still loading behind the bar', async ({ page }) => {
  await page.route('https://fakestoreapi.com/img/*', () => {});
  await page.setViewportSize(narrowPhone);
  await page.goto('./');

  const image = page.getByRole('listitem').nth(4).locator('img');
  const { top } = await readBox(image);
  await page.mouse.wheel(0, top);
  await expect.poll(() => readCovered(page, image)).toBeGreaterThan(30);

  await getCartLink(page).click({ force: true });
  await expect(page).toHaveURL(/#\/cart$/u);
});

for (const { part, startTop } of [
  { part: 'completely', startTop: 0 },
  { part: 'partly', startTop: 45 },
]) {
  test(`a button ${part} behind a two-line bar comes out when it gets the focus`, async ({
    page,
  }) => {
    await page.setViewportSize(narrowPhone);
    await page.goto('./');

    for (const { title } of products.slice(0, 16)) {
      await getAddButton(page, title).click();
    }

    await expect(getSummary(page)).toContainText('Cart: 16 items, $10,436.00');
    const links = await readBox(getCartLink(page));
    expect((await readBox(getSummary(page))).top).toBeGreaterThanOrEqual(links.bottom);

    const button = getAddButton(page, 'Product 5');
    await getAddButton(page, 'Product 6').focus();
    const { top } = await readBox(button);
    await page.mouse.wheel(0, top - startTop);
    await expect.poll(() => readCovered(page, button)).toBeGreaterThan(10);

    await page.keyboard.press('Shift+Tab');
    await expect(button).toBeFocused();
    await expect.poll(() => readCovered(page, button)).toBe(0);
  });
}
