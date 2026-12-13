import type { SavedLocation } from '../types';

export const replaceById = (
  locations: SavedLocation[],
  id: string,
  update: (location: SavedLocation) => SavedLocation,
): SavedLocation[] => {
  const current = locations.find((item) => item.id === id);
  if (current === undefined) {
    return locations;
  }

  const next = update(current);
  if (next === current) {
    return locations;
  }

  return locations.map((item) => (item.id === id ? next : item));
};
