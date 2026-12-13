import styles from './SavedLocations.module.css';
import { formatTemperature } from '../../helpers';
import type { SavedLocation } from '../../types';

interface SavedLocationsProps {
  locations: SavedLocation[];
  onRemove: (id: string) => void;
}

const SavedLocations = ({ locations, onRemove }: SavedLocationsProps) => {
  if (locations.length === 0) {
    return <p className={styles.savedLocationsEmpty}>No saved locations yet.</p>;
  }

  return (
    <ul className={styles.savedLocations}>
      {locations.map((location) => {
        const { id, name, units, weather } = location;
        return (
          <li key={id} className={styles.row}>
            <p className={styles.name}>{name}</p>
            {weather !== undefined && (
              <p className={styles.temperature}>{formatTemperature(weather.tempC, units)}</p>
            )}
            <button type="button" className={styles.remove} onClick={() => onRemove(id)}>
              Remove
            </button>
          </li>
        );
      })}
    </ul>
  );
};

export default SavedLocations;
