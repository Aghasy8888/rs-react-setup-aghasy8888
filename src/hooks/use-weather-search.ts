import { useEffect, useState } from 'react';
import { fetchWeather, isAbortError, WeatherError } from '../api/weather';
import { STATUS } from '../constants';
import type { SearchState, SubmittedQuery, Units } from '../types';

const { idle, loading, success, error: failed } = STATUS;

const fallbackMessage = 'Could not load the weather.';

export const useWeatherSearch = () => {
  const [query, setQuery] = useState<SubmittedQuery | null>(null);
  const [searchState, setSearchState] = useState<SearchState>({ status: idle });

  const requestId = query?.requestId ?? null;
  const city = query?.city ?? null;
  const units = query?.units ?? null;

  useEffect(() => {
    if (requestId === null || city === null || units === null) {
      return;
    }

    const controller = new AbortController();

    const load = async () => {
      setSearchState({ status: loading });
      try {
        const weather = await fetchWeather(city, controller.signal);
        if (controller.signal.aborted) {
          return;
        }
        setSearchState({ status: success, weather });
      } catch (caught) {
        if (isAbortError(caught) || controller.signal.aborted) {
          return;
        }
        const message = caught instanceof WeatherError ? caught.message : fallbackMessage;
        setSearchState({ status: failed, message });
      }
    };

    void load();

    return () => {
      controller.abort();
    };
  }, [requestId, city, units]);

  const search = (nextCity: string, nextUnits: Units) => {
    setQuery((current) => ({
      city: nextCity,
      units: nextUnits,
      requestId: current === null ? 1 : current.requestId + 1,
    }));
  };

  return { units, searchState, search };
};
