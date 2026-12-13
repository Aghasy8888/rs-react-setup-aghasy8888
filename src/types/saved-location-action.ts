import type { SAVED_LOCATION_ACTION } from '../constants';
import type { SavedLocation } from './saved-location';

export type SavedLocationAction =
  | { type: (typeof SAVED_LOCATION_ACTION)['add']; location: SavedLocation }
  | { type: (typeof SAVED_LOCATION_ACTION)['remove']; id: string };
