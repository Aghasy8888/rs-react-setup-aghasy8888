import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import App from './App.tsx';
import { setupStore } from './store';

// Smoke test — proves the Vitest + RTL + jsdom + jest-dom setup works.
// Replace / expand with real behavior tests as you build the app (see docs/TASK.md, Feature 8).
describe('App', () => {
  it('renders the starting heading', () => {
    render(
      <Provider store={setupStore()}>
        <App />
      </Provider>,
    );
    expect(screen.getByRole('heading', { name: /mini-shop/iu })).toBeInTheDocument();
  });
});
