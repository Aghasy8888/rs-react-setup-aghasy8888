import styles from './WeatherCard.module.css';
import type { SubmittedQuery } from '../../types';

type WeatherCardProps = {
  query: SubmittedQuery | null;
};

const WeatherCard = ({ query }: WeatherCardProps) => {
  if (query === null) {
    return <p className={styles.weatherCardEmpty}>No search yet.</p>;
  }

  return (
    <section className={styles.weatherCard}>
      <p className={styles.city}>{query.city}</p>
      <p className={styles.detail}>
        {query.units} · request {query.requestId}
      </p>
    </section>
  );
};

export default WeatherCard;
