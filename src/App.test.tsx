import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { delay, http, HttpResponse } from 'msw';
import { MemoryRouter, useSearchParams } from 'react-router';
import { App } from './App';
import { charactersUrl, defaultCharacters, server } from './mocks';

const SearchProbe = () => {
  const [searchParams] = useSearchParams();

  return <p>{searchParams.toString()}</p>;
};

const renderCatalog = (path: string) => {
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
      <SearchProbe />
    </MemoryRouter>,
  );
};

const readQuery = () => new URLSearchParams(screen.getByText(/page=/u).textContent ?? '');

const delayCharacterRequest = () => {
  server.use(
    http.get(`${charactersUrl}/:id`, async ({ params }) => {
      await delay(80);
      const id = Number(params.id);
      const character = defaultCharacters.find((item) => item.id === id);

      if (character === undefined) {
        return HttpResponse.json({ error: 'Character not found' }, { status: 404 });
      }

      return HttpResponse.json(character);
    }),
  );
};

describe('App', () => {
  it('shows the mocked catalog and no selected character', async () => {
    renderCatalog('/?page=1');

    expect(await screen.findByRole('link', { name: 'Rick Sanchez' })).toBeInTheDocument();
    expect(screen.getByText('No character selected')).toBeInTheDocument();
  });

  it('loads the next mocked page and marks page 2 as current', async () => {
    const user = userEvent.setup();
    renderCatalog('/?page=1');

    expect(await screen.findByRole('link', { name: 'Rick Sanchez' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Next' }));

    expect(await screen.findByRole('link', { name: 'Summer Smith' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Rick Sanchez' })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Morty Smith' })).not.toBeInTheDocument();
    expect(screen.getByText('2', { selector: '[aria-current="page"]' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Previous' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled();
    expect(screen.getByText('page=2')).toBeInTheDocument();
  });

  it('resets to page 1 when a new search is submitted', async () => {
    const user = userEvent.setup();
    renderCatalog('/?page=2');

    expect(await screen.findByRole('link', { name: 'Summer Smith' })).toBeInTheDocument();
    await user.type(screen.getByRole('searchbox', { name: 'Name' }), 'rick');
    await user.click(screen.getByRole('button', { name: 'Search' }));

    expect(await screen.findByRole('link', { name: 'Rick Sanchez' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Summer Smith' })).not.toBeInTheDocument();

    const query = readQuery();
    expect(query.get('page')).toBe('1');
    expect(query.get('search')).toBe('rick');
  });
});

describe('App detail', () => {
  it('opens a mocked character beside the list and closes it', async () => {
    const user = userEvent.setup();
    delayCharacterRequest();
    renderCatalog('/?page=1&search=rick');

    expect(await screen.findByRole('link', { name: 'Rick Sanchez' })).toBeInTheDocument();
    await user.click(screen.getByRole('link', { name: 'Rick Sanchez' }));

    expect(await screen.findByText('Loading…')).toBeInTheDocument();
    expect(await screen.findByRole('heading', { name: 'Rick Sanchez' })).toBeInTheDocument();
    expect(screen.getByText('Status: Alive')).toBeInTheDocument();
    expect(screen.getByText('Species: Human')).toBeInTheDocument();
    expect(screen.getByText('Gender: Male')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Rick Sanchez' })).toBeInTheDocument();
    expect(readQuery().get('page')).toBe('1');
    expect(readQuery().get('search')).toBe('rick');

    await user.click(screen.getByRole('link', { name: 'Close' }));

    expect(screen.getByText('No character selected')).toBeInTheDocument();
    expect(readQuery().get('page')).toBe('1');
    expect(readQuery().get('search')).toBe('rick');
    expect(screen.queryByRole('heading', { name: 'Rick Sanchez' })).not.toBeInTheDocument();
  });
});
