import { expect, test } from '@playwright/test';

const rickSanchez = {
  id: 1,
  name: 'Rick Sanchez',
  status: 'Alive',
  species: 'Human',
  gender: 'Male',
  image: '/favicon.svg',
};

test('an unknown route shows the 404 page and returns to the catalog', async ({ page }) => {
  await page.route(/https:\/\/rickandmortyapi\.com\/api\/character\?/u, async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ info: { pages: 1 }, results: [rickSanchez] }),
    });
  });

  await page.goto('/rs-react-setup-aghasy8888/does-not-exist');

  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Back to the catalog' })).toBeVisible();

  await page.getByRole('link', { name: 'Back to the catalog' }).click();

  await expect(page.getByRole('heading', { name: 'Character Catalog' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Rick Sanchez' })).toBeVisible();
  await expect(page.getByText('No character selected')).toBeVisible();
  await expect(page).toHaveURL(/\/rs-react-setup-aghasy8888\/\?page=1$/u);
});
