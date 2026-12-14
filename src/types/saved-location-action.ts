import type { SAVED_LOCATION_ACTION } from '../constants';
import type { SavedLocation } from './saved-location';
import type { WeatherReading } from './weather';

export type SavedLocationAction =
  | { type: (typeof SAVED_LOCATION_ACTION)['add']; location: SavedLocation }
  | { type: (typeof SAVED_LOCATION_ACTION)['remove']; id: string }
  | { type: (typeof SAVED_LOCATION_ACTION)['refetch']; id: string }
  | {
      type: (typeof SAVED_LOCATION_ACTION)['refetchSuccess'];
      id: string;
      weather: WeatherReading;
    }
  | { type: (typeof SAVED_LOCATION_ACTION)['refetchError']; id: string; message: string };
