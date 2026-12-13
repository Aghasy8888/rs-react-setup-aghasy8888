import { SAVED_LOCATION_ACTION, STATUS } from '../constants';
import { hasSameCoordinates, replaceById } from '../helpers';
import type { SavedLocation, SavedLocationAction } from '../types';

const { add, remove, refetch, refetchSuccess, refetchError } = SAVED_LOCATION_ACTION;
const { loading, success, error: failed } = STATUS;

const assertNever = (action: never): never => {
  throw new Error(`Unexpected action: ${JSON.stringify(action)}`);
};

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
    case refetch:
      return replaceById(locations, action.id, (location) => {
        if (location.status === loading) {
          return location;
        }

        return { ...location, status: loading, error: undefined };
      });
    case refetchSuccess:
      return replaceById(locations, action.id, (location) => {
        if (location.status !== loading) {
          return location;
        }

        return {
          ...location,
          weather: action.weather,
          status: success,
          error: undefined,
        };
      });
    case refetchError:
      return replaceById(locations, action.id, (location) => {
        if (location.status !== loading) {
          return location;
        }

        return { ...location, status: failed, error: action.message };
      });
    default:
      return assertNever(action);
  }
};
