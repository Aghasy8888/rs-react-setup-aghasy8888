import { fetchCharacters } from '../api';
import { STATUS } from '../constants';
import type { CharacterPageRequest } from '../types';
import { toCharacterError } from './character-error.ts';

const { success, error: failed } = STATUS;

export const characterPageKey = (page: number, search: string): string => `${page}:${search}`;

export const requestFailure = (caught: unknown, detail: boolean) => {
  const error = toCharacterError(caught, detail);

  return {
    status: failed,
    kind: error.kind,
    message: error.message,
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
    return requestFailure(caught, false);
  }
};
