import { fetchCharacter } from '../api';
import { STATUS } from '../constants';
import type { CharacterRequest } from '../types';
import { requestFailure } from './character-request.ts';

const { success, missing } = STATUS;
const fallbackMessage = 'Could not load the character.';

export const loadCharacter = async (id: string, signal: AbortSignal): Promise<CharacterRequest> => {
  try {
    const character = await fetchCharacter(id, signal);

    if (character === null) {
      return { status: missing };
    }

    return { status: success, data: character };
  } catch (caught) {
    return requestFailure(caught, fallbackMessage);
  }
};
