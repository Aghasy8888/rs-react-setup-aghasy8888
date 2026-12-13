import styles from './WeatherCard.module.css';
import { formatTemperature } from '../../helpers';
import { STATUS } from '../../constants';
import type { SearchState, Units } from '../../types';

const { idle, loading, error: failed, success } = STATUS;

type WeatherCardProps = {
  units: Units | null;
  searchState: SearchState;
};

const WeatherCard = ({ units, searchState }: WeatherCardProps) => {
  switch (searchState.status) {
    case loading:
      return <p className={styles.weatherCardLoading}>Loading weather…</p>;
    case failed:
      return <p className={styles.weatherCardError}>{searchState.message}</p>;
    case success:
      if (units !== null) {
        return (
          <section className={styles.weatherCard}>
            <p className={styles.city}>{searchState.weather.name}</p>
            <p className={styles.detail}>
              {formatTemperature(searchState.weather.weather.tempC, units)}
            </p>
          </section>
        );
      }
      break;
    case idle:
      break;
  }

  return <p className={styles.weatherCardEmpty}>No search yet.</p>;
};

export default WeatherCard;
