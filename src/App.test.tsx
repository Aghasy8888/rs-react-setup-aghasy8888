import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { delay, http, HttpResponse } from 'msw';
import { Provider } from 'react-redux';
import { MemoryRouter, useLocation } from 'react-router';
import App from './App.tsx';
import { bag, productsUrl, server, shirt } from './mocks';
import { setupStore } from './store';

const Address = () => {
  const { pathname } = useLocation();

  return <p>Address: {pathname}</p>;
};

const renderApp = (address: string, store = setupStore()) => {
  const user = userEvent.setup();
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[address]}>
        <App />
        <Address />
      </MemoryRouter>
    </Provider>,
  );

  return { user };
};

const getSummary = () => within(screen.getByRole('region', { name: 'Cart summary' }));

const getThemeSwitch = () => screen.getByRole('switch', { name: 'Dark theme' });

const getLink = (name: string) => screen.getByRole('link', { name });

const getScreenNames = () =>
  within(screen.getByRole('main'))
    .getAllByRole('heading', { level: 2 })
    .map(({ textContent }) => textContent);

const getCurrentLinks = () =>
  within(screen.getByRole('navigation'))
    .getAllByRole('link')
    .filter((link) => link.getAttribute('aria-current') === 'page')
    .map(({ textContent }) => textContent);

const screens = [
  { address: '/', name: 'Products', currentLinks: ['Products'] },
  { address: '/cart', name: 'Cart', currentLinks: ['Cart'] },
  { address: '/abc', name: 'Page not found', currentLinks: [] },
  { address: '/cart/abc', name: 'Page not found', currentLinks: [] },
];

describe('opening an address', () => {
  it.each(screens)(
    '$address shows only "$name", with its own page title and the current link marked',
    ({ address, name, currentLinks }) => {
      renderApp(address);

      expect(getScreenNames()).toEqual([name]);
      expect(document.title).toBe(`${name} – Mini-shop`);
      expect(getCurrentLinks()).toEqual(currentLinks);
      expect(screen.getByRole('heading', { level: 1, name: 'Mini-shop' })).toBeVisible();
      expect(getSummary().getByText('Cart: 0 items, $0.00')).toBeVisible();
      expect(getThemeSwitch()).toBeVisible();
      expect(within(screen.getByRole('main')).queryByRole('region')).not.toBeInTheDocument();
    },
  );
});

describe('following the links', () => {
  it('goes from the products to the cart and back', async () => {
    const { user } = renderApp('/');
    await user.click(getLink('Cart'));

    expect(getScreenNames()).toEqual(['Cart']);
    expect(getLink('Cart')).toHaveFocus();
    expect(document.title).toBe('Cart – Mini-shop');
    expect(getCurrentLinks()).toEqual(['Cart']);
    expect(screen.getByText('Address: /cart')).toBeVisible();

    await user.click(getLink('Products'));

    expect(getScreenNames()).toEqual(['Products']);
    expect(document.title).toBe('Products – Mini-shop');
    expect(getCurrentLinks()).toEqual(['Products']);
    expect(screen.getByText('Address: /')).toBeVisible();
    expect(await screen.findByRole('heading', { name: bag.title })).toBeVisible();
  });

  it('goes from an unknown address to the products', async () => {
    const { user } = renderApp('/abc');
    await user.click(getLink('Go to the products'));

    expect(getScreenNames()).toEqual(['Products']);
    expect(screen.getByText('Address: /')).toBeVisible();
    expect(await screen.findByRole('heading', { name: bag.title })).toBeVisible();
  });
});

describe('coming back from the cart', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('shows the products at once, without a second request, even after an hour', async () => {
    const onRequest = vi.fn();
    server.use(
      http.get(productsUrl, () => {
        onRequest();

        return HttpResponse.json([bag]);
      }),
    );
    const { user } = renderApp('/');
    await screen.findByRole('heading', { name: bag.title });

    vi.useFakeTimers({ shouldAdvanceTime: true });
    await user.click(getLink('Cart'));
    await vi.advanceTimersByTimeAsync(60 * 60 * 1000);
    vi.useRealTimers();
    await user.click(getLink('Products'));

    expect(screen.getByRole('heading', { name: bag.title })).toBeVisible();
    await delay(50);
    expect(onRequest).toHaveBeenCalledTimes(1);
  });
});

describe('the cart after navigating', () => {
  it('has the products that were added on the products screen', async () => {
    const { user } = renderApp('/');
    await user.click(await screen.findByRole('button', { name: `Add to cart: ${bag.title}` }));
    await user.click(screen.getByRole('button', { name: `Add to cart: ${shirt.title}` }));
    await user.click(getLink('Cart'));

    expect(screen.getByRole('button', { name: `Remove: ${bag.title}` })).toBeVisible();
    expect(screen.getByRole('button', { name: `Remove: ${shirt.title}` })).toBeVisible();
    expect(screen.getByText('Total: $132.25')).toBeVisible();
  });

  it('keeps a changed quantity after a visit to the products', async () => {
    const { user } = renderApp('/');
    await user.click(await screen.findByRole('button', { name: `Add to cart: ${shirt.title}` }));
    await user.click(getLink('Cart'));
    await user.click(screen.getByRole('button', { name: `Increase quantity: ${shirt.title}` }));
    await user.click(getLink('Products'));
    expect(screen.queryByText(/^Total/u)).not.toBeInTheDocument();
    await user.click(getLink('Cart'));

    expect(screen.getByText('Total: $44.60')).toBeVisible();
  });
});

describe('the cart summary', () => {
  it('follows "Add to cart" on the products screen', async () => {
    const { user } = renderApp('/');
    await user.click(await screen.findByRole('button', { name: `Add to cart: ${shirt.title}` }));

    expect(getScreenNames()).toEqual(['Products']);
    expect(getSummary().getByText('Cart: 1 item, $22.30')).toBeVisible();
  });

  it('stays the same after opening the cart and going back', async () => {
    const { user } = renderApp('/');
    await user.click(await screen.findByRole('button', { name: `Add to cart: ${shirt.title}` }));
    await user.click(getLink('Cart'));
    expect(getSummary().getByText('Cart: 1 item, $22.30')).toBeVisible();

    await user.click(getLink('Products'));
    expect(getSummary().getByText('Cart: 1 item, $22.30')).toBeVisible();
  });

  it('shows the same total as the cart screen after pressing +', async () => {
    const { user } = renderApp('/');
    await user.click(await screen.findByRole('button', { name: `Add to cart: ${shirt.title}` }));
    await user.click(getLink('Cart'));
    await user.click(screen.getByRole('button', { name: `Increase quantity: ${shirt.title}` }));

    expect(getSummary().getByText('Cart: 2 items, $44.60')).toBeVisible();
    expect(screen.getByText('Total: $44.60')).toBeVisible();
  });

  it('is announced on the products screen, and is silent on the cart screen', async () => {
    const { user } = renderApp('/');
    const message = getSummary().getByRole('status');
    expect(message).toHaveAttribute('aria-live', 'polite');

    await user.click(getLink('Cart'));
    expect(message).toHaveAttribute('aria-live', 'off');

    await user.click(getLink('Products'));
    expect(message).toHaveAttribute('aria-live', 'polite');
  });
});

it('keeps the chosen theme on another screen', async () => {
  const { user } = renderApp('/');
  await user.click(getThemeSwitch());
  await user.click(getLink('Cart'));

  expect(getScreenNames()).toEqual(['Cart']);
  expect(getThemeSwitch()).toHaveAttribute('aria-checked', 'true');
  expect(document.documentElement).toHaveAttribute('data-theme', 'dark');
});

describe('a saved cart with an old price', () => {
  it.each(['/cart', '/abc'])(
    'shows it at once on %s, and then the current price',
    async (address) => {
      const oldShirt = { ...shirt, price: 10, quantity: 2 };
      renderApp(address, setupStore({ cart: { items: [oldShirt] } }));
      expect(getSummary().getByText('Cart: 2 items, $20.00')).toBeVisible();

      expect(await getSummary().findByText('Cart: 2 items, $44.60')).toBeVisible();
    },
  );
});
