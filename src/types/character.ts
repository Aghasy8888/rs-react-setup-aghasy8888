import type { PAGE_ITEM, STATUS } from '../constants';

export interface Character {
  id: number;
  name: string;
  status: string;
  species: string;
  image: string;
}

export interface CharacterPage {
  info: {
    pages: number;
  };
  results: Character[];
}

interface CharacterPageLoading {
  status: typeof STATUS.loading;
  page: CharacterPage | null;
}

interface CharacterPageReady {
  status: typeof STATUS.success;
  page: CharacterPage;
}

interface CharacterPageFailed {
  status: typeof STATUS.error;
  message: string;
}

export type CharacterPageRequest = CharacterPageLoading | CharacterPageReady | CharacterPageFailed;

interface StoredCharacterPageReady {
  key: string;
  status: typeof STATUS.success;
  page: CharacterPage;
}

interface StoredCharacterPageFailed {
  key: string;
  status: typeof STATUS.error;
  message: string;
}

export type StoredCharacterPage = StoredCharacterPageReady | StoredCharacterPageFailed;

export type Status = (typeof STATUS)[keyof typeof STATUS];

export type PageItem = number | (typeof PAGE_ITEM)[keyof typeof PAGE_ITEM];
