import { expect, test } from '@playwright/test';

const rickSanchez = {
  id: 1,
  name: 'Rick Sanchez',
  status: 'Alive',
  species: 'Human',
  gender: 'Male',
  image: '/favicon.svg',
};

const summerSmith = {
  id: 3,
  name: 'Summer Smith',
  status: 'Alive',
  species: 'Human',
  gender: 'Female',
  image: '/favicon.svg',
};

test('searching from another page filters names and resets the page', async ({ page }) => {
  await page.route(/https:\/\/rickandmortyapi\.com\/api\/character\?/u, async (route) => {
    const url = new URL(route.request().url());
    const name = url.searchParams.get('name');
    const body =
      name === 'rick'
        ? { info: { pages: 1 }, results: [rickSanchez] }
        : { info: { pages: 2 }, results: [summerSmith] };

    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(body),
    });
  });

  await page.goto('/rs-react-setup-aghasy8888/?page=2');

  await expect(page.getByRole('link', { name: 'Summer Smith' })).toBeVisible();
  await expect(page).toHaveURL(/\/rs-react-setup-aghasy8888\/\?page=2$/u);

  await page.getByRole('searchbox', { name: 'Name' }).fill('rick');
  await page.getByRole('button', { name: 'Search' }).click();

  await expect(page.getByRole('link', { name: 'Rick Sanchez' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Summer Smith' })).toHaveCount(0);
  await expect(page).toHaveURL(/\/rs-react-setup-aghasy8888\/\?page=1&search=rick$/u);
});
