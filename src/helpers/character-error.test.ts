import { ERROR_KIND } from '../constants';
import {
  CharacterError,
  characterErrorFromStatus,
  createCharacterError,
  isAbortError,
  toCharacterError,
} from './character-error.ts';

const { rateLimited, network, timeout, server, invalidData } = ERROR_KIND;

describe('createCharacterError', () => {
  it('uses the list and detail copy for each kind', () => {
    expect(createCharacterError(rateLimited, false).message).toBe(
      'Too many requests. Please wait a moment and try again.',
    );
    expect(createCharacterError(network, false).message).toBe(
      "Couldn't reach the server. If you've been clicking quickly, wait a moment and reload the page.",
    );
    expect(createCharacterError(timeout, true).message).toBe('The request took too long.');
    expect(createCharacterError(server, false).message).toBe('Could not load the characters.');
    expect(createCharacterError(server, true).message).toBe('Could not load the character.');
    expect(createCharacterError(invalidData, false).message).toBe(
      'Could not read the character page.',
    );
    expect(createCharacterError(invalidData, true).message).toBe('Could not read the character.');
  });
});

describe('characterErrorFromStatus', () => {
  it('maps 429 to rate-limited and other statuses to server', () => {
    expect(characterErrorFromStatus(429, false).kind).toBe(rateLimited);
    expect(characterErrorFromStatus(500, true).kind).toBe(server);
  });
});

describe('toCharacterError', () => {
  it('keeps a CharacterError and maps timeout, network, and invalid data', () => {
    const existing = createCharacterError(server, false);

    expect(toCharacterError(existing, false)).toBe(existing);
    expect(toCharacterError(new DOMException('Timeout', 'TimeoutError'), false).kind).toBe(timeout);
    expect(toCharacterError(new TypeError('Failed to fetch'), true).kind).toBe(network);
    expect(toCharacterError(new Error('nope'), false).kind).toBe(invalidData);
  });
});

describe('isAbortError', () => {
  it('detects an abort DOMException', () => {
    expect(isAbortError(new DOMException('Aborted', 'AbortError'))).toBe(true);
    expect(isAbortError(new CharacterError(server, 'Could not load the characters.'))).toBe(false);
  });
});
