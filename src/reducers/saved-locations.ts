import { SAVED_LOCATION_ACTION } from '../constants';
import { hasSameCoordinates } from '../helpers';
import type { SavedLocation, SavedLocationAction } from '../types';

const { add, remove } = SAVED_LOCATION_ACTION;

export const savedLocationsReducer = (
  locations: SavedLocation[],
  action: SavedLocationAction,
): SavedLocation[] => {
  switch (action.type) {
    case add: {
      const { location } = action;
      const alreadySaved = locations.some((item) => hasSameCoordinates(item, location));

      if (alreadySaved) {
        return locations;
      }

      return [...locations, location];
    }
    case remove:
      return locations.filter((item) => item.id !== action.id);
  }
};
