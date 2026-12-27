import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import App from './App.tsx';
import { bag } from './mocks';
import { setupStore } from './store';

const renderApp = () => {
  const user = userEvent.setup();
  render(
    <Provider store={setupStore()}>
      <App />
    </Provider>,
  );

  return { user };
};

describe('App', () => {
  it('shows the shop name and the products', async () => {
    renderApp();

    expect(screen.getByRole('heading', { name: /mini-shop/iu })).toBeVisible();
    expect(await screen.findByRole('heading', { name: bag.title })).toBeVisible();
  });

  it('puts an added product into the cart on the page', async () => {
    const { user } = renderApp();
    await user.click(await screen.findByRole('button', { name: 'Add to cart: Shirt' }));

    expect(screen.getByRole('button', { name: 'Remove: Shirt' })).toBeVisible();
    expect(screen.getByText('Total: $22.30')).toBeVisible();
  });
});
