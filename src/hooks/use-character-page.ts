import { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'react-router';
import {
  characterPageKey,
  deriveRequest,
  isPositiveInteger,
  loadCharacterPage,
  shouldResetPage,
  storedRequest,
  withPageOne,
} from '../helpers';
import type { CharacterPageRequest, StoredCharacterPage } from '../types';

export const useCharacterPage = (): CharacterPageRequest => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { id } = useParams<{ id: string }>();
  const characterIdIsValid = id === undefined || isPositiveInteger(id);
  const pageParam = searchParams.get('page');
  const search = searchParams.get('search') ?? '';
  const pageIsValid = isPositiveInteger(pageParam);
  const page = pageIsValid ? Number(pageParam) : 1;
  const key = pageIsValid ? characterPageKey(page, search) : '';
  const [stored, setStored] = useState<StoredCharacterPage | null>(null);

  useEffect(() => {
    if (!pageIsValid || !characterIdIsValid) {
      return;
    }

    const controller = new AbortController();

    const load = async () => {
      const next = await loadCharacterPage(page, search, controller.signal);

      if (controller.signal.aborted) {
        return;
      }

      if (next === null || shouldResetPage(page, next)) {
        setSearchParams(withPageOne, { replace: true });

        return;
      }

      const finished = storedRequest(key, next);

      if (finished === null) {
        return;
      }

      setStored(finished);
    };

    void load();

    return () => {
      controller.abort();
    };
  }, [characterIdIsValid, key, page, pageIsValid, search, setSearchParams]);

  return deriveRequest(stored, key);
};
