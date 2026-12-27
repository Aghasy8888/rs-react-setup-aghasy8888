import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { MemoryRouter, useLocation } from 'react-router';
import App from './App.tsx';
import { bag, shirt } from './mocks';
import { setupStore } from './store';

const Address = () => {
  const { pathname } = useLocation();

  return <p>Address: {pathname}</p>;
};

const renderApp = (address: string) => {
  const user = userEvent.setup();
  render(
    <Provider store={setupStore()}>
      <MemoryRouter initialEntries={[address]}>
        <App />
        <Address />
      </MemoryRouter>
    </Provider>,
  );

  return { user };
};

const getLink = (name: string) => screen.getByRole('link', { name });

const getScreenNames = () =>
  screen.getAllByRole('heading', { level: 2 }).map(({ textContent }) => textContent);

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
    },
  );
});

describe('following the links', () => {
  it('goes from the products to the cart and back', async () => {
    const { user } = renderApp('/');
    await user.click(getLink('Cart'));

    expect(getScreenNames()).toEqual(['Cart']);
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
