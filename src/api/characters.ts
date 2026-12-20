import { readCharacter, readCharacterError, readCharacterPage } from '../helpers';
import type { Character, CharacterPage } from '../types';

const charactersUrl = 'https://rickandmortyapi.com/api/character';
const requestTimeoutMs = 10_000;

export class CharacterError extends Error {}

const withTimeout = (signal: AbortSignal): AbortSignal =>
  AbortSignal.any([signal, AbortSignal.timeout(requestTimeoutMs)]);

export const fetchCharacters = async (
  page: number,
  name: string | undefined,
  signal: AbortSignal,
): Promise<CharacterPage | null> => {
  const params = new URLSearchParams({ page: String(page) });

  if (name !== undefined && name !== '') {
    params.set('name', name);
  }

  const response = await fetch(`${charactersUrl}?${params.toString()}`, {
    signal: withTimeout(signal),
  });
  const body: unknown = await response.json().catch(() => null);

  if (response.status === 404 && name !== undefined && name !== '') {
    if (page > 1) {
      return null;
    }

    return { info: { pages: 0 }, results: [] };
  }

  if (!response.ok) {
    throw new CharacterError(readCharacterError(body));
  }

  return readCharacterPage(body);
};

export const fetchCharacter = async (
  id: string,
  signal: AbortSignal,
): Promise<Character | null> => {
  const response = await fetch(`${charactersUrl}/${id}`, {
    signal: withTimeout(signal),
  });
  const body: unknown = await response.json().catch(() => null);

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new CharacterError(readCharacterError(body, 'Could not load the character.'));
  }

  return readCharacter(body);
};
