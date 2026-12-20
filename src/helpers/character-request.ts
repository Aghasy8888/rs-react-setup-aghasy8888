import { CharacterError, fetchCharacters } from '../api';
import { STATUS } from '../constants';
import type { CharacterPageRequest } from '../types';

const { success, error: failed } = STATUS;
const fallbackMessage = 'Could not load the characters.';

export const characterPageKey = (page: number, search: string): string => `${page}:${search}`;

export const requestFailure = (caught: unknown, fallback: string) => {
  return {
    status: failed,
    message: caught instanceof CharacterError ? caught.message : fallback,
  };
};

export const shouldResetPage = (page: number, request: CharacterPageRequest): boolean => {
  if (request.status !== success) {
    return false;
  }

  if (request.data.info.pages === 0) {
    return page > 1;
  }

  return page > request.data.info.pages;
};

export const loadCharacterPage = async (
  page: number,
  search: string,
  signal: AbortSignal,
): Promise<CharacterPageRequest> => {
  try {
    const name = search === '' ? undefined : search;
    const nextPage = await fetchCharacters(page, name, signal);

    if (nextPage === null) {
      return { status: success, data: { info: { pages: 0 }, results: [] } };
    }

    return { status: success, data: nextPage };
  } catch (caught) {
    return requestFailure(caught, fallbackMessage);
  }
};
