import { expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { test } from './fixtures.ts';

const getSummary = (page: Page) => page.getByRole('region', { name: 'Cart summary' });

const addToCart = async (page: Page, title: string) => {
  await page.getByRole('button', { name: `Add to cart: ${title}`, exact: true }).click();
};

test('the cart is still there after a reload', async ({ page }) => {
  await page.goto('./');
  await addToCart(page, 'Product 1');
  await addToCart(page, 'Product 1');
  await addToCart(page, 'Product 2');
  await page.getByRole('link', { name: 'Cart', exact: true }).click();
  await expect(page.getByText('Total: $1,956.75')).toBeVisible();

  await page.reload();
  await expect(page.getByRole('listitem')).toHaveCount(2);
  await expect(page.getByText('Total: $1,956.75')).toBeVisible();
  await expect(getSummary(page)).toContainText('Cart: 3 items, $1,956.75');
});

test('products added in two tabs are both kept', async ({ page, context }) => {
  const otherPage = await context.newPage();
  await page.goto('./');
  await otherPage.goto('./');

  await addToCart(page, 'Product 1');
  await expect(getSummary(otherPage)).toContainText('Cart: 1 item, $652.25');

  await addToCart(otherPage, 'Product 2');
  await expect(getSummary(page)).toContainText('Cart: 2 items, $1,304.50');

  await page.reload();
  await expect(getSummary(page)).toContainText('Cart: 2 items, $1,304.50');
});
