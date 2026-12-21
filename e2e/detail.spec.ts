import { expect, test } from '@playwright/test';

const rickSanchez = {
  id: 1,
  name: 'Rick Sanchez',
  status: 'Alive',
  species: 'Human',
  gender: 'Male',
  image: '/favicon.svg',
};

test('opening and closing a detail keeps the list and the query', async ({ page }) => {
  await page.route(/https:\/\/rickandmortyapi\.com\/api\/character/u, async (route) => {
    const url = new URL(route.request().url());
    const detailId = url.pathname.match(/\/character\/(\d+)$/u)?.[1];

    if (detailId === '1') {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(rickSanchez),
      });

      return;
    }

    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ info: { pages: 1 }, results: [rickSanchez] }),
    });
  });

  await page.goto('/rs-react-setup-aghasy8888/?page=1&search=rick');

  await expect(page.getByRole('link', { name: 'Rick Sanchez' })).toBeVisible();
  await expect(page.getByText('No character selected')).toBeVisible();

  await page.getByRole('link', { name: 'Rick Sanchez' }).click();

  await expect(page.getByRole('heading', { name: 'Rick Sanchez' })).toBeVisible();
  await expect(page.getByText('Status: Alive')).toBeVisible();
  await expect(page.getByText('Species: Human')).toBeVisible();
  await expect(page.getByText('Gender: Male')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Rick Sanchez' })).toBeVisible();
  await expect(page).toHaveURL(/\/rs-react-setup-aghasy8888\/1\?page=1&search=rick$/u);

  await page.getByRole('link', { name: 'Close' }).click();

  await expect(page.getByText('No character selected')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Rick Sanchez' })).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'Rick Sanchez' })).toBeVisible();
  await expect(page).toHaveURL(/\/rs-react-setup-aghasy8888\/\?page=1&search=rick$/u);
});
