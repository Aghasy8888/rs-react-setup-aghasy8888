import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { MemoryRouter, useSearchParams } from 'react-router';
import { App } from './App';
import { about } from './data';
import { charactersUrl, server } from './mocks';

const { name, handle } = about;

const SearchProbe = () => {
  const [searchParams] = useSearchParams();

  return <p>{searchParams.toString()}</p>;
};

const renderApp = (path: string) => {
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
      <SearchProbe />
    </MemoryRouter>,
  );
};

describe('App routing', () => {
  it('shows the About page from the nav link data', async () => {
    const user = userEvent.setup();
    renderApp('/?page=1');

    await user.click(screen.getByRole('link', { name: 'About' }));

    expect(screen.getByRole('heading', { name: 'About' })).toBeInTheDocument();
    expect(screen.getByText(name)).toBeInTheDocument();
    expect(screen.getByText(handle)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'RS School React course' })).toBeInTheDocument();
  });

  it('shows the 404 page for an unknown route', () => {
    renderApp('/missing-page');

    expect(screen.getByRole('heading', { name: 'Page not found' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to the catalog' })).toBeInTheDocument();
  });

  it('shows the 404 page for a non-id path', () => {
    renderApp('/does-not-exist');

    expect(screen.getByRole('heading', { name: 'Page not found' })).toBeInTheDocument();
  });

  it('shows the 404 page for a missing character', async () => {
    renderApp('/99999?page=1');

    expect(await screen.findByRole('heading', { name: 'Page not found' })).toBeInTheDocument();
  });

  it('sends an invalid page back to page 1', async () => {
    renderApp('/?page=0');

    expect(await screen.findByRole('link', { name: 'Rick Sanchez' })).toBeInTheDocument();
    expect(screen.getByText('page=1')).toBeInTheDocument();
  });
});

describe('App errors', () => {
  it('shows the list load error', async () => {
    server.use(
      http.get(charactersUrl, () => HttpResponse.json({ error: 'nope' }, { status: 500 })),
    );
    renderApp('/?page=1');

    expect(await screen.findByText('Could not load the characters.')).toBeInTheDocument();
  });

  it('shows the detail load error', async () => {
    server.use(
      http.get(`${charactersUrl}/:id`, () => HttpResponse.json({ error: 'nope' }, { status: 500 })),
    );
    renderApp('/1?page=1');

    expect(await screen.findByText('Could not load the character.')).toBeInTheDocument();
  });

  it('shows an empty named search', async () => {
    const user = userEvent.setup();
    renderApp('/?page=1');

    expect(await screen.findByRole('link', { name: 'Rick Sanchez' })).toBeInTheDocument();
    await user.type(screen.getByRole('searchbox', { name: 'Name' }), 'zzzz');
    await user.click(screen.getByRole('button', { name: 'Search' }));

    expect(await screen.findByText('No characters found')).toBeInTheDocument();
  });
});
