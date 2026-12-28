// Adds custom jest-dom matchers (toBeInTheDocument, toHaveTextContent, ...) to Vitest's expect.
import '@testing-library/jest-dom/vitest';
import { THEME } from './src/constants';
import { matchMedia, server, setSystemTheme } from './src/mocks';

const unexpectedRequests: string[] = [];

vi.stubGlobal('matchMedia', matchMedia);

server.events.on('request:unhandled', ({ request }) => {
  unexpectedRequests.push(`${request.method} ${request.url}`);
});

beforeAll(() => {
  server.listen({ onUnhandledFrame: 'error' });
});

afterEach(() => {
  localStorage.clear();
  setSystemTheme(THEME.light);
  server.resetHandlers();
  expect(unexpectedRequests.splice(0)).toEqual([]);
});

afterAll(() => {
  server.close();
});
