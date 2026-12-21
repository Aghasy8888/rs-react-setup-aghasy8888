import type { ERROR_KIND, PAGE_ITEM, STATUS } from '../constants';

export interface Character {
  id: number;
  name: string;
  status: string;
  species: string;
  gender: string;
  image: string;
}

export interface CharacterPage {
  info: {
    pages: number;
  };
  results: Character[];
}

export interface JsonResponse {
  status: number;
  body: unknown;
}

interface RequestLoading {
  status: typeof STATUS.loading;
}

interface RequestReady<T> {
  status: typeof STATUS.success;
  data: T;
}

export type ErrorKind = (typeof ERROR_KIND)[keyof typeof ERROR_KIND];

interface RequestFailed {
  status: typeof STATUS.error;
  kind: ErrorKind;
  message: string;
}

export type Request<T> = RequestLoading | RequestReady<T> | RequestFailed;

export type CharacterPageRequest = Request<CharacterPage>;

export type CharacterRequest = Request<Character> | { status: typeof STATUS.missing };

export interface KeyedResult<T> {
  key: string;
  result: T;
}

export type Status = (typeof STATUS)[keyof typeof STATUS];

export type PageItem = number | (typeof PAGE_ITEM)[keyof typeof PAGE_ITEM];
