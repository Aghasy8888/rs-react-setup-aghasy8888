/**
 * Placeholder starting point.
 *
 * This is a coaching starter, not a finished app. Do NOT ask the AI to fill in
 * the whole Weather Dashboard here — read TASK.md, plan the approach with your
 * assistant, and build it in small, understood steps. Replace this component as
 * you go, and record each decision in CHANGELOG.md.
 */
import { useReducer } from 'react';
import styles from './App.module.css';
import { SavedLocations, SearchBar, WeatherCard } from './components';
import { SAVED_LOCATION_ACTION, STATUS } from './constants';
import { hasSameCoordinates } from './helpers';
import { useWeatherSearch } from './hooks/use-weather-search';
import { savedLocationsReducer } from './reducers/saved-locations';
import type { SavedLocation } from './types';

const { add, remove } = SAVED_LOCATION_ACTION;
const { success } = STATUS;

export const App = () => {
  const { units, searchState, search } = useWeatherSearch();
  const [locations, dispatch] = useReducer(savedLocationsReducer, []);
  const place = searchState.status === success ? searchState.weather : null;
  const alreadySaved = place !== null && locations.some((item) => hasSameCoordinates(item, place));

  const handleSave = (location: SavedLocation) => {
    dispatch({ type: add, location });
  };

  const handleRemove = (id: string) => {
    dispatch({ type: remove, id });
  };

  return (
    <main className={styles.app}>
      <h1 className={styles.title}>Weather Dashboard</h1>
      <SearchBar onSearch={search} />
      <WeatherCard
        units={units}
        searchState={searchState}
        alreadySaved={alreadySaved}
        onSave={handleSave}
      />
      <SavedLocations locations={locations} onRemove={handleRemove} />
    </main>
  );
};
