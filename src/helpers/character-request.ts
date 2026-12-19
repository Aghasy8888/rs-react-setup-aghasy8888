import { CharacterError, fetchCharacters } from '../api';
import { STATUS } from '../constants';
import type { CharacterPageRequest, StoredCharacterPage } from '../types';

const { loading, success, error: failed } = STATUS;
const fallbackMessage = 'Could not load the characters.';

export const characterPageKey = (page: number, search: string): string => `${page}:${search}`;

export const deriveRequest = (
  stored: StoredCharacterPage | null,
  key: string,
): CharacterPageRequest => {
  if (stored !== null && stored.key === key) {
    if (stored.status === success) {
      return { status: success, page: stored.page };
    }

    return { status: failed, message: stored.message };
  }

  return { status: loading, page: null };
};

export const storedRequest = (
  key: string,
  request: CharacterPageRequest,
): StoredCharacterPage | null => {
  if (request.status === loading) {
    return null;
  }

  if (request.status === success) {
    return { key, status: success, page: request.page };
  }

  return { key, status: failed, message: request.message };
};

export const shouldResetPage = (page: number, request: CharacterPageRequest | null): boolean => {
  if (request === null) {
    return true;
  }

  return (
    request.status === success && request.page.info.pages > 0 && page > request.page.info.pages
  );
};

const loadingState = { status: loading, page: null };

export const loadCharacterPage = async (
  page: number,
  search: string,
  signal: AbortSignal,
): Promise<CharacterPageRequest | null> => {
  try {
    const name = search === '' ? undefined : search;
    const nextPage = await fetchCharacters(page, name, signal);

    if (signal.aborted) {
      return loadingState;
    }

    if (nextPage === null) {
      return null;
    }

    return { status: success, page: nextPage };
  } catch (caught) {
    if (signal.aborted) {
      return loadingState;
    }

    const message = caught instanceof CharacterError ? caught.message : fallbackMessage;

    return { status: failed, message };
  }
};
