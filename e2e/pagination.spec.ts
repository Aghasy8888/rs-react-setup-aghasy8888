import { expect, test } from '@playwright/test';

const rickSanchez = {
  id: 1,
  name: 'Rick Sanchez',
  status: 'Alive',
  species: 'Human',
  gender: 'Male',
  image: '/favicon.svg',
};

const mortySmith = {
  id: 2,
  name: 'Morty Smith',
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

test('paginating the list shows the next page of names', async ({ page }) => {
  await page.route(/https:\/\/rickandmortyapi\.com\/api\/character\?/u, async (route) => {
    const url = new URL(route.request().url());
    const body =
      url.searchParams.get('page') === '2'
        ? { info: { pages: 2 }, results: [summerSmith] }
        : { info: { pages: 2 }, results: [rickSanchez, mortySmith] };

    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(body),
    });
  });

  await page.goto('/rs-react-setup-aghasy8888/?page=1');

  await expect(page.getByRole('heading', { name: 'Character Catalog' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Rick Sanchez' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Summer Smith' })).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'Page 2' })).toBeVisible();
  await expect(page).toHaveURL(/\/rs-react-setup-aghasy8888\/\?page=1$/u);

  await page.getByRole('button', { name: 'Next' }).click();

  await expect(page.getByRole('link', { name: 'Summer Smith' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Rick Sanchez' })).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'Page 1' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Page 2' })).toHaveCount(0);
  await expect(page).toHaveURL(/\/rs-react-setup-aghasy8888\/\?page=2$/u);
});
