import { expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { test } from './fixtures.ts';

const getScreenName = (page: Page) => page.getByRole('main').getByRole('heading', { level: 2 });

test('Back returns from the cart to the products', async ({ page }) => {
  await page.goto('./');
  await expect(page.getByRole('heading', { level: 1, name: 'Mini-shop' })).toBeVisible();
  await expect(getScreenName(page)).toHaveText('Products');

  await page.getByRole('link', { name: 'Cart', exact: true }).click();
  await expect(getScreenName(page)).toHaveText('Cart');
  await expect(page).toHaveURL(/#\/cart$/u);

  await page.goBack();
  await expect(getScreenName(page)).toHaveText('Products');
  await expect(page).not.toHaveURL(/cart/u);
});

test('the cart opens directly by its address, also after a reload', async ({ page }) => {
  await page.goto('./#/cart');
  await expect(getScreenName(page)).toHaveText('Cart');

  await page.reload();
  await expect(getScreenName(page)).toHaveText('Cart');
  await expect(page).toHaveURL(/#\/cart$/u);
});
