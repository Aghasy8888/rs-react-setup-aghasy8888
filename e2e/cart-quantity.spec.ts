import { expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { test } from './fixtures.ts';

const getRow = (page: Page, title: string) =>
  page
    .getByRole('listitem')
    .filter({ has: page.getByRole('heading', { name: title, exact: true }) });

const expectCart = async (page: Page) => {
  await expect(getRow(page, 'Product 1').getByRole('status')).toHaveText('1');
  await expect(getRow(page, 'Product 2').getByRole('status')).toHaveText('2');
  await expect(getRow(page, 'Product 2')).toContainText('$1,304.50');
  await expect(page.getByText('Total: $1,956.75')).toBeVisible();
  await expect(page.getByRole('region', { name: 'Cart summary' })).toContainText(
    'Cart: 3 items, $1,956.75',
  );
};

test('a visitor changes a quantity in the cart, and a reload keeps it', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('button', { name: 'Add to cart: Product 1', exact: true }).click();
  await page.getByRole('button', { name: 'Add to cart: Product 2', exact: true }).click();
  await page.getByRole('link', { name: 'Cart', exact: true }).click();
  await expect(page).toHaveURL(/#\/cart$/u);

  const increase = page.getByRole('button', { name: 'Increase quantity: Product 2', exact: true });
  await increase.click();
  await increase.click();
  await expect(getRow(page, 'Product 2').getByRole('status')).toHaveText('3');

  await page.getByRole('button', { name: 'Decrease quantity: Product 2', exact: true }).click();
  await expectCart(page);

  await page.reload();
  await expectCart(page);
});
