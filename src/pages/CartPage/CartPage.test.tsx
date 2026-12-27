import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { bag, ring, shirt } from '../../mocks';
import { add, setupStore } from '../../store';
import type { Product } from '../../types';
import CartPage from './CartPage.tsx';

const renderCart = (...products: Product[]) => {
  const user = userEvent.setup();
  const store = setupStore();

  for (const product of products) {
    store.dispatch(add(product));
  }

  render(
    <Provider store={store}>
      <CartPage />
    </Provider>,
  );

  return { user, store };
};

const getButton = (name: string) => screen.getByRole('button', { name });

const getQuantities = () =>
  screen.getAllByRole('listitem').map((row) => within(row).getByRole('status').textContent);

const getTitles = () =>
  screen.getAllByRole('heading', { level: 3 }).map(({ textContent }) => textContent);

describe('cart rows', () => {
  it('show the title, price, quantity and row total', () => {
    renderCart(bag, shirt, shirt, ring);
    const [, shirtRow] = screen.getAllByRole('listitem');

    expect(getTitles()).toEqual(['Backpack', 'Shirt', 'Ring']);
    expect(getQuantities()).toEqual(['1', '2', '1']);
    expect(within(shirtRow).getByText('$22.30 each')).toBeVisible();
    expect(within(shirtRow).getByText('$44.60')).toBeVisible();
  });

  it('are followed by the total of the whole cart', () => {
    renderCart(bag, shirt, shirt, ring);

    expect(screen.getByText('Total: $849.55')).toBeVisible();
  });
});

describe('+ and −', () => {
  it('+ raises the quantity of its own row and the total', async () => {
    const { user } = renderCart(bag, shirt, ring);
    await user.click(getButton('Increase quantity: Shirt'));

    expect(getQuantities()).toEqual(['1', '2', '1']);
    expect(screen.getByText('Total: $849.55')).toBeVisible();
  });

  it('− lowers the quantity of its own row and the total', async () => {
    const { user } = renderCart(bag, bag, shirt, shirt, shirt, ring, ring);
    await user.click(getButton('Decrease quantity: Shirt'));

    expect(getQuantities()).toEqual(['2', '2', '2']);
    expect(screen.getByText('Total: $1,654.50')).toBeVisible();
  });

  it('− keeps the focus when it reaches 1, is marked as disabled and does nothing more', async () => {
    const { user } = renderCart(bag, shirt, shirt, ring);
    const decrease = getButton('Decrease quantity: Shirt');
    expect(decrease).toHaveAttribute('aria-disabled', 'false');
    await user.click(decrease);

    expect(getQuantities()).toEqual(['1', '1', '1']);
    expect(decrease).toHaveFocus();
    expect(decrease).toHaveAttribute('aria-disabled', 'true');

    await user.keyboard('{Enter}');
    expect(getQuantities()).toEqual(['1', '1', '1']);
  });
});

describe('"Remove"', () => {
  it('deletes its own row and says which product was removed', async () => {
    const { user } = renderCart(bag, shirt, shirt, ring);
    const [message] = screen.getAllByRole('status');
    expect(message).toBeEmptyDOMElement();
    await user.click(getButton('Remove: Shirt'));

    expect(getTitles()).toEqual(['Backpack', 'Ring']);
    expect(message).toHaveTextContent(/^Removed: Shirt\.$/u);
    expect(message).toBeInTheDocument();
    expect(screen.getByText('Total: $804.95')).toBeVisible();
  });

  it('leaves a message that the cart is empty after the last row', async () => {
    const { user } = renderCart(bag);
    await user.click(getButton('Remove: Backpack'));

    expect(screen.getByRole('status')).toHaveTextContent('Removed: Backpack. Your cart is empty.');
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
    expect(screen.queryByText(/^Total/u)).not.toBeInTheDocument();
  });

  it('takes its message away when the product is added again', async () => {
    const { user, store } = renderCart(bag, shirt);
    await user.click(getButton('Remove: Shirt'));
    act(() => {
      store.dispatch(add(shirt));
    });

    expect(getTitles()).toEqual(['Backpack', 'Shirt']);
    expect(screen.queryByText(/Removed/u)).not.toBeInTheDocument();
  });
});

it('says that a new cart is empty', () => {
  renderCart();

  expect(screen.getByRole('status')).toHaveTextContent(/^Your cart is empty\.$/u);
});
