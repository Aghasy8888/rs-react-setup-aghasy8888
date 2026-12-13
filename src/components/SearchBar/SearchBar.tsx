import { useState, type ChangeEvent, type SubmitEvent } from 'react';
import styles from './SearchBar.module.css';
import { UNITS } from '../../constants';
import type { Units } from '../../types';

const { metric, imperial } = UNITS;
const isUnits = (value: string): value is Units => value === metric || value === imperial;

interface SearchBarProps {
  onSearch: (city: string, units: Units) => void;
}

const SearchBar = ({ onSearch }: SearchBarProps) => {
  const [city, setCity] = useState('');
  const [units, setUnits] = useState<Units>(metric);
  const canSearch = Boolean(city.trim());

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedCity = city.trim();
    if (!trimmedCity) return;

    onSearch(trimmedCity, units);
  };

  const handleCityChange = (event: ChangeEvent<HTMLInputElement>) => {
    setCity(event.target.value);
  };

  const handleUnitsChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const { value } = event.target;
    if (isUnits(value)) {
      setUnits(value);
    }
  };

  return (
    <form className={styles.searchBar} onSubmit={handleSubmit}>
      <label className={styles.field} htmlFor="city">
        <span className={styles.label}>City</span>
        <input className={styles.input} value={city} onChange={handleCityChange} id="city" />
      </label>

      <div className={styles.actions}>
        <label className={styles.field}>
          <span className={styles.label}>Units</span>
          <select className={styles.select} value={units} onChange={handleUnitsChange}>
            <option value={metric}>Metric</option>
            <option value={imperial}>Imperial</option>
          </select>
        </label>
        <button className={styles.submit} type="submit" disabled={!canSearch}>
          Search
        </button>
      </div>
    </form>
  );
};

export default SearchBar;
