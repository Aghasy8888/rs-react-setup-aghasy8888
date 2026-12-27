// Adds custom jest-dom matchers (toBeInTheDocument, toHaveTextContent, ...) to Vitest's expect.
import '@testing-library/jest-dom/vitest';
import { server } from './src/mocks';

const unexpectedRequests: string[] = [];

server.events.on('request:unhandled', ({ request }) => {
  unexpectedRequests.push(`${request.method} ${request.url}`);
});

beforeAll(() => {
  server.listen({ onUnhandledFrame: 'error' });
});

afterEach(() => {
  server.resetHandlers();
  expect(unexpectedRequests.splice(0)).toEqual([]);
});

afterAll(() => {
  server.close();
});
