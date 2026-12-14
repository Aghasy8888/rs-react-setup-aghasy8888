import type { Dispatch } from 'react';
import styles from './SavedLocationRow.module.css';
import { SAVED_LOCATION_ACTION, STATUS } from '../../constants';
import { formatTemperature } from '../../helpers';
import { useSavedLocationRefetch } from '../../hooks/use-saved-location-refetch';
import type { SavedLocation, SavedLocationAction } from '../../types';

const { refetch, remove } = SAVED_LOCATION_ACTION;
const { loading, error: failed } = STATUS;

interface SavedLocationRowProps {
  location: SavedLocation;
  dispatch: Dispatch<SavedLocationAction>;
}

const SavedLocationRow = ({ location, dispatch }: SavedLocationRowProps) => {
  const { id, name, units, weather, status, error } = location;

  useSavedLocationRefetch(location, dispatch);

  return (
    <li className={styles.savedLocationRow}>
      <p className={styles.name}>{name}</p>
      {weather !== undefined && (
        <p className={styles.temperature}>{formatTemperature(weather.tempC, units)}</p>
      )}
      {status === loading && <p className={styles.loading}>Loading…</p>}
      {status === failed && error !== undefined && <p className={styles.error}>{error}</p>}
      <button
        type="button"
        className={styles.refetch}
        onClick={() => dispatch({ type: refetch, id })}
        disabled={status === loading}
      >
        Refetch
      </button>
      <button
        type="button"
        className={styles.remove}
        onClick={() => dispatch({ type: remove, id })}
      >
        Remove
      </button>
    </li>
  );
};

export default SavedLocationRow;
