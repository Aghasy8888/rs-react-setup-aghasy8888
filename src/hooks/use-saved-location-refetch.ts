import { useEffect, type Dispatch } from 'react';
import { FORECAST_OUTCOME, SAVED_LOCATION_ACTION, STATUS } from '../constants';
import { readRowForecast } from '../helpers';
import type { SavedLocation, SavedLocationAction } from '../types';

const { refetchSuccess, refetchError } = SAVED_LOCATION_ACTION;
const { loading } = STATUS;
const { aborted, error } = FORECAST_OUTCOME;

export const useSavedLocationRefetch = (
  location: Pick<SavedLocation, 'id' | 'latitude' | 'longitude' | 'status'>,
  dispatch: Dispatch<SavedLocationAction>,
) => {
  const { id, latitude, longitude, status } = location;

  useEffect(() => {
    if (status !== loading) {
      return;
    }

    const controller = new AbortController();

    const load = async () => {
      const result = await readRowForecast(latitude, longitude, controller.signal);
      if (result.kind === aborted || controller.signal.aborted) {
        return;
      }

      if (result.kind === error) {
        dispatch({ type: refetchError, id, message: result.message });

        return;
      }

      dispatch({ type: refetchSuccess, id, weather: result.weather });
    };

    void load();

    return () => {
      controller.abort();
    };
  }, [status, id, latitude, longitude, dispatch]);
};
