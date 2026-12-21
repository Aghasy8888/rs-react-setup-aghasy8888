import { ERROR_KIND } from '../constants';
import type { ErrorKind } from '../types';

const { rateLimited, network, timeout, server, invalidData } = ERROR_KIND;

const rateLimitedMessage = 'Too many requests. Please wait a moment and try again.';
const networkMessage =
  "Couldn't reach the server. If you've been clicking quickly, wait a moment and reload the page.";
const timeoutMessage = 'The request took too long.';
const listServerMessage = 'Could not load the characters.';
const detailServerMessage = 'Could not load the character.';
const listInvalidDataMessage = 'Could not read the character page.';
const detailInvalidDataMessage = 'Could not read the character.';

export class CharacterError extends Error {
  kind: ErrorKind;

  constructor(kind: ErrorKind, message: string) {
    super(message);
    this.kind = kind;
  }
}

export const isAbortError = (caught: unknown): boolean =>
  caught instanceof DOMException && caught.name === 'AbortError';

const isTimeoutError = (caught: unknown): boolean =>
  caught instanceof DOMException && caught.name === 'TimeoutError';

const characterErrorMessage = (kind: ErrorKind, detail: boolean): string => {
  switch (kind) {
    case rateLimited:
      return rateLimitedMessage;
    case network:
      return networkMessage;
    case timeout:
      return timeoutMessage;
    case server:
      return detail ? detailServerMessage : listServerMessage;
    case invalidData:
      return detail ? detailInvalidDataMessage : listInvalidDataMessage;
  }
};

export const createCharacterError = (kind: ErrorKind, detail: boolean): CharacterError => {
  return new CharacterError(kind, characterErrorMessage(kind, detail));
};

export const characterErrorFromStatus = (status: number, detail: boolean): CharacterError => {
  if (status === 429) {
    return createCharacterError(rateLimited, detail);
  }

  return createCharacterError(server, detail);
};

export const toCharacterError = (caught: unknown, detail: boolean): CharacterError => {
  if (caught instanceof CharacterError) {
    return caught;
  }

  if (isTimeoutError(caught)) {
    return createCharacterError(timeout, detail);
  }

  if (caught instanceof TypeError) {
    return createCharacterError(network, detail);
  }

  return createCharacterError(invalidData, detail);
};
