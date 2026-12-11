/**
 * Placeholder starting point.
 *
 * This is a coaching starter, not a finished app. Do NOT ask the AI to fill in
 * the whole Weather Dashboard here — read TASK.md, plan the approach with your
 * assistant, and build it in small, understood steps. Replace this component as
 * you go, and record each decision in CHANGELOG.md.
 */
import { useState } from 'react';
import styles from './App.module.css';
import { SearchBar, WeatherCard } from './components';
import type { SubmittedQuery, Units } from './types';

export const App = () => {
  const [query, setQuery] = useState<SubmittedQuery | null>(null);

  const handleSearch = (city: string, units: Units) => {
    setQuery((current) => ({
      city,
      units,
      requestId: current === null ? 1 : current.requestId + 1,
    }));
  };

  return (
    <main className={styles.app}>
      <h1 className={styles.title}>Weather Dashboard</h1>
      <SearchBar onSearch={handleSearch} />
      <WeatherCard query={query} />
    </main>
  );
};
