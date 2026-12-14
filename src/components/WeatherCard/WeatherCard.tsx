import styles from './WeatherCard.module.css';
import { formatTemperature } from '../../helpers';
import { STATUS } from '../../constants';
import type { SavedLocation, SearchState, Units } from '../../types';

const { idle, loading, error: failed, success } = STATUS;

interface WeatherCardProps {
  units: Units | null;
  searchState: SearchState;
  alreadySaved: boolean;
  onSave: (location: SavedLocation) => void;
}

const WeatherCard = ({ units, searchState, alreadySaved, onSave }: WeatherCardProps) => {
  switch (searchState.status) {
    case loading:
      return <p className={styles.weatherCardLoading}>Loading weather…</p>;
    case failed:
      return <p className={styles.weatherCardError}>{searchState.message}</p>;
    case success: {
      const { name, latitude, longitude, weather } = searchState.weather;
      if (units === null) {
        break;
      }

      const handleSave = () => {
        onSave({
          id: crypto.randomUUID(),
          name,
          latitude,
          longitude,
          units,
          weather: {
            tempC: weather.tempC,
            code: weather.code,
            fetchedAt: weather.fetchedAt,
          },
          status: success,
        });
      };

      return (
        <section className={styles.weatherCard}>
          <p className={styles.city}>{name}</p>
          <p className={styles.detail}>{formatTemperature(weather.tempC, units)}</p>
          <button
            type="button"
            className={styles.save}
            onClick={handleSave}
            disabled={alreadySaved}
          >
            Save
          </button>
          {alreadySaved && <p className={styles.savedNote}>Already saved.</p>}
        </section>
      );
    }
    case idle:
      break;
  }

  return <p className={styles.weatherCardEmpty}>No search yet.</p>;
};

export default WeatherCard;
