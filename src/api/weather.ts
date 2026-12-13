import type { WeatherReading, WeatherReport } from '../types';

const GEOCODE_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';
const REQUEST_TIMEOUT_MS = 10_000;

const weatherUrl = (base: string, params: Record<string, string>): string =>
  `${base}?${new URLSearchParams(params)}`;

const withTimeout = (signal: AbortSignal): AbortSignal =>
  AbortSignal.any([signal, AbortSignal.timeout(REQUEST_TIMEOUT_MS)]);

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

interface GeocodedPlace {
  name: string;
  latitude: number;
  longitude: number;
}

const readPlace = (result: unknown): GeocodedPlace | null => {
  if (!isRecord(result)) {
    return null;
  }

  const { name, latitude, longitude } = result;
  if (typeof name !== 'string' || typeof latitude !== 'number' || typeof longitude !== 'number') {
    return null;
  }

  return { name, latitude, longitude };
};

interface CurrentWeather {
  tempC: number;
  code: number;
}

const readCurrent = (data: unknown): CurrentWeather | null => {
  if (!isRecord(data) || !isRecord(data.current)) {
    return null;
  }

  const { temperature_2m: tempC, weather_code: code } = data.current;
  if (typeof tempC !== 'number' || typeof code !== 'number') {
    return null;
  }

  return { tempC, code };
};

export class WeatherError extends Error {}

export const isAbortError = (error: unknown): boolean =>
  typeof error === 'object' && error !== null && 'name' in error && error.name === 'AbortError';

const geocodeCity = async (city: string, signal: AbortSignal): Promise<GeocodedPlace> => {
  const response = await fetch(weatherUrl(GEOCODE_URL, { name: city, count: '1' }), { signal });
  if (!response.ok) {
    throw new WeatherError('Could not look up that city.');
  }

  const data: unknown = await response.json();
  if (!isRecord(data) || !Array.isArray(data.results) || data.results.length === 0) {
    throw new WeatherError('City not found.');
  }

  const place = readPlace(data.results[0]);
  if (place === null) {
    throw new WeatherError('Could not look up that city.');
  }

  return place;
};

const readForecast = async (
  latitude: number,
  longitude: number,
  signal: AbortSignal,
): Promise<CurrentWeather> => {
  const response = await fetch(
    weatherUrl(FORECAST_URL, {
      latitude: String(latitude),
      longitude: String(longitude),
      current: 'temperature_2m,weather_code',
      temperature_unit: 'celsius',
    }),
    { signal },
  );
  if (!response.ok) {
    throw new WeatherError('Could not load the weather.');
  }

  const current = readCurrent(await response.json());
  if (current === null) {
    throw new WeatherError('Could not load the weather.');
  }

  return current;
};

export const fetchWeather = async (city: string, signal: AbortSignal): Promise<WeatherReport> => {
  const requestSignal = withTimeout(signal);
  const { latitude, longitude, name } = await geocodeCity(city, requestSignal);
  const { code, tempC } = await readForecast(latitude, longitude, requestSignal);

  return {
    name,
    latitude,
    longitude,
    weather: {
      tempC,
      code,
      fetchedAt: Date.now(),
    },
  };
};

export const fetchForecast = async (
  latitude: number,
  longitude: number,
  signal: AbortSignal,
): Promise<WeatherReading> => {
  const requestSignal = withTimeout(signal);
  const { code, tempC } = await readForecast(latitude, longitude, requestSignal);

  return {
    tempC,
    code,
    fetchedAt: Date.now(),
  };
};
