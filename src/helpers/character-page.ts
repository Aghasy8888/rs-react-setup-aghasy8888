import type { Character, CharacterPage } from '../types';

const isRecord = (value: unknown): value is Record<string, unknown> => {
  return typeof value === 'object' && value !== null;
};

const isCharacter = (value: unknown): value is Character => {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.id === 'number' &&
    typeof value.name === 'string' &&
    typeof value.status === 'string' &&
    typeof value.species === 'string' &&
    typeof value.image === 'string'
  );
};

const isCharacterList = (value: unknown): value is Character[] => {
  return Array.isArray(value) && value.every((item) => isCharacter(item));
};

const isPageCount = (value: unknown): value is number =>
  typeof value === 'number' && Number.isInteger(value) && value >= 0;

export const readCharacterError = (data: unknown): string => {
  if (isRecord(data) && typeof data.error === 'string' && data.error !== '') {
    return data.error;
  }

  return 'Could not load the characters.';
};

export const readCharacterPage = (data: unknown): CharacterPage => {
  if (!isRecord(data) || !isRecord(data.info) || !isPageCount(data.info.pages)) {
    throw new Error('Could not read the character page.');
  }

  if (!isCharacterList(data.results)) {
    throw new Error('Could not read the character page.');
  }

  return { info: { pages: data.info.pages }, results: data.results };
};
