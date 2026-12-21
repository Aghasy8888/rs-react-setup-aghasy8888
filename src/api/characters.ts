import { ERROR_KIND } from '../constants';
import {
  characterErrorFromStatus,
  createCharacterError,
  isAbortError,
  readCharacter,
  readCharacterPage,
  toCharacterError,
} from '../helpers';
import type { Character, CharacterPage, JsonResponse } from '../types';

const { timeout } = ERROR_KIND;

const charactersUrl = 'https://rickandmortyapi.com/api/character';
const requestTimeoutMs = 10_000;

const withTimeout = (signal: AbortSignal, timeoutSignal: AbortSignal): AbortSignal =>
  AbortSignal.any([signal, timeoutSignal]);

const requestJson = async (
  url: string,
  signal: AbortSignal,
  detail: boolean,
): Promise<JsonResponse> => {
  const timeoutSignal = AbortSignal.timeout(requestTimeoutMs);

  try {
    const response = await fetch(url, {
      signal: withTimeout(signal, timeoutSignal),
    });
    const body: unknown = await response.json().catch(() => null);

    if (!response.ok && response.status !== 404) {
      throw characterErrorFromStatus(response.status, detail);
    }

    return { status: response.status, body };
  } catch (caught) {
    if (timeoutSignal.aborted) {
      throw createCharacterError(timeout, detail);
    }

    if (isAbortError(caught) || signal.aborted) {
      throw caught;
    }

    throw toCharacterError(caught, detail);
  }
};

export const fetchCharacters = async (
  page: number,
  name: string | undefined,
  signal: AbortSignal,
): Promise<CharacterPage | null> => {
  const params = new URLSearchParams({ page: String(page) });

  if (name !== undefined && name !== '') {
    params.set('name', name);
  }

  const { status, body } = await requestJson(
    `${charactersUrl}?${params.toString()}`,
    signal,
    false,
  );

  if (status === 404 && page > 1) {
    return null;
  }

  if (status === 404 && name !== undefined && name !== '') {
    return { info: { pages: 0 }, results: [] };
  }

  if (status === 404) {
    throw characterErrorFromStatus(status, false);
  }

  return readCharacterPage(body);
};

export const fetchCharacter = async (
  id: string,
  signal: AbortSignal,
): Promise<Character | null> => {
  const { status, body } = await requestJson(`${charactersUrl}/${id}`, signal, true);

  if (status === 404) {
    return null;
  }

  return readCharacter(body);
};
