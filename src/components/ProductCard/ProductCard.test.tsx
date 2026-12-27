import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { bag, ring, shirt } from '../../mocks';
import { selectCartItems, setupStore } from '../../store';
import ProductCard from './ProductCard.tsx';

const renderCards = () => {
  const user = userEvent.setup();
  const store = setupStore();
  render(
    <Provider store={store}>
      {[bag, shirt, ring].map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </Provider>,
  );

  return { user, store };
};

describe('"Add to cart"', () => {
  it('adds the product of its own card', async () => {
    const { user, store } = renderCards();
    await user.click(screen.getByRole('button', { name: 'Add to cart: Shirt' }));

    expect(selectCartItems(store.getState())).toEqual([{ ...shirt, quantity: 1 }]);
  });

  it('has a name that starts with its visible text, for voice control', () => {
    renderCards();

    expect(screen.getByRole('button', { name: /^Add to cart: Shirt$/u })).toHaveTextContent(
      /^Add to cart$/u,
    );
  });
});
