import { useEffect } from 'react';
import { useParams, useSearchParams } from 'react-router';
import {
  characterPageKey,
  isPositiveInteger,
  loadCharacterPage,
  shouldResetPage,
  withPageOne,
} from '../helpers';
import { STATUS } from '../constants';
import type { CharacterPageRequest } from '../types';
import { useKeyedRequest } from './use-keyed-request.ts';

const { loading } = STATUS;

export const useCharacterPage = (): CharacterPageRequest => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { id } = useParams<{ id: string }>();
  const characterIdIsValid = id === undefined || isPositiveInteger(id);
  const pageParam = searchParams.get('page');
  const search = searchParams.get('search') ?? '';
  const pageIsValid = isPositiveInteger(pageParam);
  const page = pageIsValid ? Number(pageParam) : 1;
  const key = pageIsValid && characterIdIsValid ? characterPageKey(page, search) : null;

  const load = async (signal: AbortSignal): Promise<CharacterPageRequest | null> => {
    const next = await loadCharacterPage(page, search, signal);

    if (signal.aborted) {
      return null;
    }

    return next;
  };

  const stored = useKeyedRequest(key, load);
  const request = stored ?? { status: loading };

  useEffect(() => {
    if (!pageIsValid || stored === null || !shouldResetPage(page, stored)) {
      return;
    }

    setSearchParams(withPageOne, { replace: true });
  }, [page, pageIsValid, setSearchParams, stored]);

  if (shouldResetPage(page, request)) {
    return { status: loading };
  }

  return request;
};
