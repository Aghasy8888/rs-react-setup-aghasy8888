import { STATUS, UNITS } from '../constants';
import type { SavedLocation, Status, Units, WeatherReading } from '../types';

const { idle, loading, success, error } = STATUS;
const { metric, imperial } = UNITS;

export const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

export const isUnits = (value: unknown): value is Units => value === metric || value === imperial;

const isStatus = (value: unknown): value is Status =>
  value === idle || value === loading || value === success || value === error;

const isWeatherReading = (value: unknown): value is WeatherReading => {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.tempC === 'number' &&
    typeof value.code === 'number' &&
    typeof value.fetchedAt === 'number'
  );
};

const isSavedLocation = (value: unknown): value is SavedLocation => {
  if (!isRecord(value)) {
    return false;
  }

  if (typeof value.id !== 'string' || typeof value.name !== 'string') {
    return false;
  }

  if (typeof value.latitude !== 'number' || typeof value.longitude !== 'number') {
    return false;
  }

  if (!isUnits(value.units) || !isStatus(value.status)) {
    return false;
  }

  if (value.weather !== undefined && !isWeatherReading(value.weather)) {
    return false;
  }

  if (value.error !== undefined && typeof value.error !== 'string') {
    return false;
  }

  return true;
};

export const isSavedLocationList = (value: unknown): value is SavedLocation[] =>
  Array.isArray(value) && value.every((item) => isSavedLocation(item));
