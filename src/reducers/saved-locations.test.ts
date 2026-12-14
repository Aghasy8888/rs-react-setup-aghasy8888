import { SAVED_LOCATION_ACTION, STATUS, UNITS } from '../constants';
import type { SavedLocation } from '../types';
import { savedLocationsReducer } from './saved-locations';

const { add, remove, refetch, refetchSuccess, refetchError } = SAVED_LOCATION_ACTION;
const { idle, loading, success, error: failed } = STATUS;
const { metric } = UNITS;

const savedLocation = (overrides: Partial<SavedLocation> = {}): SavedLocation => ({
  id: 'yerevan',
  name: 'Yerevan',
  latitude: 40.18,
  longitude: 44.51,
  units: metric,
  status: idle,
  ...overrides,
});

const reading = { tempC: 2.5, code: 2, fetchedAt: 1 };
const nextReading = { tempC: 3.1, code: 1, fetchedAt: 2 };

describe('add', () => {
  it('appends a location', () => {
    const location = savedLocation();
    const next = savedLocationsReducer([], { type: add, location });

    expect(next).toEqual([location]);
  });

  it('returns the same array when the coordinates are already saved', () => {
    const locations = [savedLocation()];
    const next = savedLocationsReducer(locations, {
      type: add,
      location: savedLocation({ id: 'other' }),
    });

    expect(next).toBe(locations);
  });
});

describe('remove', () => {
  it('removes that id and leaves the other row', () => {
    const yerevan = savedLocation();
    const london = savedLocation({ id: 'london', latitude: 51.51, longitude: -0.13 });
    const next = savedLocationsReducer([yerevan, london], { type: remove, id: yerevan.id });

    expect(next).toEqual([london]);
  });

  it('returns the same array when the id to remove is missing', () => {
    const locations = [savedLocation()];
    const next = savedLocationsReducer(locations, { type: remove, id: 'missing' });

    expect(next).toBe(locations);
  });
});

describe('refetch', () => {
  it('sets the row to loading, clears the error, and keeps the weather', () => {
    const location = savedLocation({
      status: failed,
      error: 'Could not load the weather.',
      weather: reading,
    });
    const next = savedLocationsReducer([location], { type: refetch, id: location.id });

    expect(next).toEqual([{ ...location, status: loading, error: undefined }]);
  });

  it('returns the same array when the row is already loading', () => {
    const locations = [savedLocation({ status: loading, weather: reading })];
    const next = savedLocationsReducer(locations, { type: refetch, id: locations[0].id });

    expect(next).toBe(locations);
  });

  it('returns the same array when the refetch id is missing', () => {
    const locations = [savedLocation()];
    const next = savedLocationsReducer(locations, { type: refetch, id: 'missing' });

    expect(next).toBe(locations);
  });
});

describe('refetchSuccess', () => {
  it('writes the new reading while the row is loading', () => {
    const location = savedLocation({
      status: loading,
      error: 'Could not load the weather.',
      weather: reading,
    });
    const next = savedLocationsReducer([location], {
      type: refetchSuccess,
      id: location.id,
      weather: nextReading,
    });

    expect(next).toEqual([
      { ...location, weather: nextReading, status: success, error: undefined },
    ]);
  });

  it('returns the same array when a success result arrives for a row that is not loading', () => {
    const locations = [savedLocation({ status: success, weather: reading })];
    const next = savedLocationsReducer(locations, {
      type: refetchSuccess,
      id: locations[0].id,
      weather: nextReading,
    });

    expect(next).toBe(locations);
  });

  it('returns the same array when the success id is missing', () => {
    const locations = [savedLocation({ status: loading })];
    const next = savedLocationsReducer(locations, {
      type: refetchSuccess,
      id: 'missing',
      weather: nextReading,
    });

    expect(next).toBe(locations);
  });
});

describe('refetchError', () => {
  it('sets the error message and keeps the previous weather while the row is loading', () => {
    const location = savedLocation({ status: loading, weather: reading });
    const next = savedLocationsReducer([location], {
      type: refetchError,
      id: location.id,
      message: 'Could not load the weather.',
    });

    expect(next).toEqual([{ ...location, status: failed, error: 'Could not load the weather.' }]);
  });

  it('returns the same array when an error result arrives for a row that is not loading', () => {
    const locations = [savedLocation({ status: idle, weather: reading })];
    const next = savedLocationsReducer(locations, {
      type: refetchError,
      id: locations[0].id,
      message: 'Could not load the weather.',
    });

    expect(next).toBe(locations);
  });

  it('returns the same array when the error id is missing', () => {
    const locations = [savedLocation({ status: loading, weather: reading })];
    const next = savedLocationsReducer(locations, {
      type: refetchError,
      id: 'missing',
      message: 'Could not load the weather.',
    });

    expect(next).toBe(locations);
  });
});
