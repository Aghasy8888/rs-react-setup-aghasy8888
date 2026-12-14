import { STATUS } from '../constants';
import type { SavedLocation } from '../types';

const { idle, loading } = STATUS;

export const normalizeSavedLocations = (locations: SavedLocation[]): SavedLocation[] => {
  const hasLoading = locations.some((location) => location.status === loading);
  if (!hasLoading) {
    return locations;
  }

  return locations.map((location) =>
    location.status === loading ? { ...location, status: idle } : location,
  );
};
