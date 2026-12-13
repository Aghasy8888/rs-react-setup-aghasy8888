import { fetchForecast, isAbortError, WeatherError } from '../api/weather';
import { FORECAST_OUTCOME } from '../constants';
import type { WeatherReading } from '../types';

const { success, error, aborted } = FORECAST_OUTCOME;

const fallbackMessage = 'Could not load the weather.';

type RowForecast =
  | { kind: typeof success; weather: WeatherReading }
  | { kind: typeof aborted }
  | { kind: typeof error; message: string };

const abortedResult: RowForecast = { kind: aborted };

export const readRowForecast = async (
  latitude: number,
  longitude: number,
  signal: AbortSignal,
): Promise<RowForecast> => {
  try {
    const weather = await fetchForecast(latitude, longitude, signal);
    if (signal.aborted) {
      return abortedResult;
    }

    return { kind: success, weather };
  } catch (caught) {
    if (isAbortError(caught) || signal.aborted) {
      return abortedResult;
    }

    return {
      kind: error,
      message: caught instanceof WeatherError ? caught.message : fallbackMessage,
    };
  }
};
