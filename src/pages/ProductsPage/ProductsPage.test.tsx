import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { delay, http, HttpResponse } from 'msw';
import { Provider } from 'react-redux';
import { bag, productsUrl, server, shirt } from '../../mocks';
import { setupStore } from '../../store';
import ProductsPage from './ProductsPage.tsx';

const renderPage = (store = setupStore()) =>
  render(
    <Provider store={store}>
      <ProductsPage />
    </Provider>,
  );

const neverAnswer = async () => {
  await delay('infinite');
};

const renderFailedPage = async () => {
  server.use(http.get(productsUrl, () => new HttpResponse(null, { status: 500 }), { once: true }));
  const user = userEvent.setup();
  renderPage();
  const button = await screen.findByRole('button', { name: 'Try again' });

  return { user, button };
};

const waitForExtraRequest = () => delay(50);

afterEach(() => {
  vi.useRealTimers();
});

const failures = [
  {
    reason: 'a 429 with JSON',
    respond: () => HttpResponse.json({}, { status: 429 }),
    message: 'Too many requests. Please wait a moment and try again.',
  },
  {
    reason: 'a 429 with an HTML page',
    respond: () => HttpResponse.html('<h1>Slow down</h1>', { status: 429 }),
    message: 'Too many requests. Please wait a moment and try again.',
  },
  {
    reason: 'a 500',
    respond: () => HttpResponse.json([bag], { status: 500 }),
    message: 'Could not load the products.',
  },
  {
    reason: 'a product with no price',
    respond: () => HttpResponse.json([bag, { ...shirt, price: undefined }]),
    message: 'Could not load the products.',
  },
  {
    reason: 'a lost connection',
    respond: () => HttpResponse.error(),
    message: "Couldn't reach the server.",
  },
];

describe('loading and loaded', () => {
  it('says "Loading products…" until the products arrive, with no list and no button', async () => {
    renderPage();

    expect(screen.getByRole('status')).toHaveTextContent(/^Loading products…$/u);
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();

    expect(await screen.findByRole('list')).toBeVisible();
    expect(screen.queryByText('Loading products…')).not.toBeInTheDocument();
  });

  it('shows the title and price of every product', async () => {
    renderPage();
    const rows = await screen.findAllByRole('listitem');
    const [bagRow, shirtRow] = rows;

    expect(rows).toHaveLength(2);
    expect(within(bagRow).getByRole('heading', { name: bag.title })).toBeVisible();
    expect(within(bagRow).getByText('$109.95')).toBeVisible();
    expect(within(shirtRow).getByRole('heading', { name: shirt.title })).toBeVisible();
    expect(within(shirtRow).getByText('$22.30')).toBeVisible();
  });

  it('says how many products were found', async () => {
    renderPage();

    expect(await screen.findByText('Products found: 2')).toBeVisible();
  });
});

describe('coming back from the cart', () => {
  it('shows the list at once, without a second request, after four minutes in the cart', async () => {
    const onRequest = vi.fn();
    server.use(
      http.get(productsUrl, () => {
        onRequest();

        return HttpResponse.json([bag]);
      }),
    );
    const store = setupStore();
    const { unmount } = renderPage(store);
    await screen.findByText(bag.title);

    vi.useFakeTimers();
    unmount();
    await vi.advanceTimersByTimeAsync(4 * 60 * 1000);
    vi.useRealTimers();
    renderPage(store);

    expect(screen.getByText(bag.title)).toBeVisible();
    await waitForExtraRequest();
    expect(onRequest).toHaveBeenCalledTimes(1);
  });
});

describe('empty', () => {
  it('says there are no products yet, without a "Try again" button', async () => {
    server.use(http.get(productsUrl, () => HttpResponse.json([])));
    renderPage();

    expect(await screen.findByText('There are no products yet.')).toBeVisible();
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});

describe('failed', () => {
  it.each(failures)(
    'says "$message" after $reason, and offers "Try again"',
    async ({ respond, message }) => {
      server.use(http.get(productsUrl, respond));
      renderPage();

      expect(await screen.findByText(message)).toBeVisible();
      expect(screen.getByRole('button', { name: 'Try again' })).toBeVisible();
      expect(screen.queryByRole('list')).not.toBeInTheDocument();
    },
  );

  it('says the request took too long after 10 seconds', async () => {
    vi.useFakeTimers();
    server.use(http.get(productsUrl, neverAnswer));
    renderPage();

    await act(() => vi.advanceTimersByTimeAsync(9000));
    expect(screen.getByText('Loading products…')).toBeVisible();

    await act(() => vi.advanceTimersByTimeAsync(2000));
    expect(screen.getByText('The request took too long.')).toBeVisible();
    expect(screen.getByRole('button', { name: 'Try again' })).toBeVisible();
  });
});

describe('during a retry', () => {
  it('replaces the old error with "Loading products…"', async () => {
    server.use(http.get(productsUrl, neverAnswer));
    const { user, button } = await renderFailedPage();
    expect(screen.getByRole('status')).toHaveTextContent('Could not load the products.');
    await user.click(button);

    await waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent(/^Loading products…$/u);
    });
  });

  it('keeps "Try again" in place, with the focus, marked as disabled', async () => {
    server.use(http.get(productsUrl, neverAnswer));
    const { user, button } = await renderFailedPage();
    await user.click(button);
    await screen.findByText('Loading products…');

    expect(button).toBeVisible();
    expect(button).toHaveFocus();
    expect(button).toHaveAttribute('aria-disabled', 'true');
  });

  it('sends one request, even when the button is pressed twice', async () => {
    const onRequest = vi.fn();
    server.use(
      http.get(productsUrl, async () => {
        onRequest();
        await delay('infinite');
      }),
    );
    const { user, button } = await renderFailedPage();
    await user.click(button);
    await screen.findByText('Loading products…');
    await user.click(button);

    await waitForExtraRequest();
    expect(onRequest).toHaveBeenCalledTimes(1);
  });
});

describe('after a retry', () => {
  it('shows the products and removes the button when the retry works', async () => {
    const { user, button } = await renderFailedPage();
    await user.click(button);

    expect(await screen.findAllByRole('listitem')).toHaveLength(2);
    expect(button).not.toBeInTheDocument();
  });

  it('shows the new error when the retry fails too', async () => {
    server.use(http.get(productsUrl, () => HttpResponse.error()));
    const { user, button } = await renderFailedPage();
    await user.click(button);

    expect(await screen.findByText("Couldn't reach the server.")).toBeVisible();
    expect(button).toBeVisible();
    expect(button).toHaveAttribute('aria-disabled', 'false');
  });
});

describe('status area', () => {
  it('shows every message in the same place, so a screen reader announces the change', async () => {
    server.use(
      http.get(productsUrl, () => new HttpResponse(null, { status: 500 }), { once: true }),
    );
    const user = userEvent.setup();
    renderPage();
    const status = screen.getByRole('status');

    expect(status).toHaveTextContent('Loading products…');
    await waitFor(() => {
      expect(status).toHaveTextContent('Could not load the products.');
    });
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    await waitFor(() => {
      expect(status).toHaveTextContent('Products found: 2');
    });
    expect(status).toBeInTheDocument();
  });
});
