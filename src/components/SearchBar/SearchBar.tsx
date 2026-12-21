import { useState, type SubmitEvent } from 'react';
import { useSearchParams } from 'react-router';
import { withSearch } from '../../helpers';
import styles from './SearchBar.module.css';

const SearchBar = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.toString();
  const urlSearch = searchParams.get('search') ?? '';
  const [draft, setDraft] = useState(urlSearch);
  const [querySeen, setQuerySeen] = useState(query);

  if (query !== querySeen) {
    setQuerySeen(query);
    setDraft(urlSearch);
  }

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSearchParams(withSearch(draft));
  };

  return (
    <form className={styles.searchBar} onSubmit={handleSubmit}>
      <label htmlFor="character-search">Name</label>
      <input
        type="search"
        id="character-search"
        className={styles.input}
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
      />
      <button className={styles.button} type="submit">
        Search
      </button>
    </form>
  );
};

export default SearchBar;
