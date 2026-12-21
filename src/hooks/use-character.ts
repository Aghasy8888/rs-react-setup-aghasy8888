import { useParams } from 'react-router';
import { STATUS } from '../constants';
import { isPositiveInteger, loadCharacter } from '../helpers';
import type { CharacterRequest } from '../types';
import { useKeyedRequest } from './use-keyed-request.ts';

const { loading } = STATUS;

export const useCharacter = (): CharacterRequest => {
  const { id } = useParams<{ id: string }>();
  const key = id !== undefined && isPositiveInteger(id) ? id : null;
  const stored = useKeyedRequest(key, (signal) => loadCharacter(key ?? '', signal));

  return stored ?? { status: loading };
};
