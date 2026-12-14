import { useLayoutEffect, useReducer, useRef, type Dispatch } from 'react';
import { isSavedLocationList, normalizeSavedLocations } from '../helpers';
import { savedLocationsReducer } from '../reducers/saved-locations';
import type { SavedLocation, SavedLocationAction } from '../types';
import { useLocalStorage } from './use-local-storage';

const storageKey = 'saved-locations';
const emptyLocations: SavedLocation[] = [];

export const useSavedLocations = (): [SavedLocation[], Dispatch<SavedLocationAction>] => {
  const locationsRef = useRef(emptyLocations);
  const stored = useLocalStorage(
    storageKey,
    locationsRef,
    emptyLocations,
    isSavedLocationList,
    normalizeSavedLocations,
  );
  const [locations, dispatch] = useReducer(savedLocationsReducer, stored);

  useLayoutEffect(() => {
    locationsRef.current = locations;
  }, [locations]);

  return [locations, dispatch];
};
