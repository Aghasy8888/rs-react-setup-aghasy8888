import { act, render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router';
import { bag, shirt } from '../../mocks';
import { add, setupStore } from '../../store';
import type { Product } from '../../types';
import CartSummary from './CartSummary.tsx';

const renderSummary = (...products: Product[]) => {
  const store = setupStore();

  for (const product of products) {
    store.dispatch(add(product));
  }

  render(
    <Provider store={store}>
      <MemoryRouter>
        <CartSummary />
      </MemoryRouter>
    </Provider>,
  );

  return { store };
};

describe('CartSummary', () => {
  it.each([
    { cart: 'an empty cart', products: [], text: 'Cart: 0 items, $0.00' },
    { cart: 'one product', products: [shirt], text: 'Cart: 1 item, $22.30' },
    { cart: 'two shirts and a bag', products: [shirt, bag, shirt], text: 'Cart: 3 items, $154.55' },
  ])('shows "$text" for $cart', ({ products, text }) => {
    renderSummary(...products);

    expect(screen.getByRole('status').textContent).toBe(text);
  });

  it('changes its message in the same place, so a screen reader announces it', () => {
    const { store } = renderSummary();
    const message = screen.getByRole('status');
    act(() => {
      store.dispatch(add(shirt));
    });

    expect(message).toHaveTextContent('Cart: 1 item, $22.30');
    expect(message).toBeInTheDocument();
  });
});
