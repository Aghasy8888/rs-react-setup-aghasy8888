import type { Dispatch } from 'react';
import styles from './SavedLocations.module.css';
import SavedLocationRow from '../SavedLocationRow/SavedLocationRow';
import type { SavedLocation, SavedLocationAction } from '../../types';

interface SavedLocationsProps {
  locations: SavedLocation[];
  dispatch: Dispatch<SavedLocationAction>;
}

const SavedLocations = ({ locations, dispatch }: SavedLocationsProps) => {
  if (locations.length === 0) {
    return <p className={styles.savedLocationsEmpty}>No saved locations yet.</p>;
  }

  return (
    <ul className={styles.savedLocations}>
      {locations.map((location) => (
        <SavedLocationRow key={location.id} location={location} dispatch={dispatch} />
      ))}
    </ul>
  );
};

export default SavedLocations;
