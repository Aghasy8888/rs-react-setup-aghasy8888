import { Navigate, Outlet, useParams, useSearchParams } from 'react-router';
import { STATUS } from '../../constants';
import { isPositiveInteger, withPageOne } from '../../helpers';
import { useCharacterPage } from '../../hooks';
import NotFoundPage from '../NotFoundPage/NotFoundPage.tsx';
import styles from './CatalogPage.module.css';

const { loading, success, error: failed } = STATUS;

const CatalogPage = () => {
  const [searchParams] = useSearchParams();
  const { id } = useParams<{ id: string }>();
  const request = useCharacterPage();
  const page = request.status === failed ? null : request.page;

  if (id !== undefined && !isPositiveInteger(id)) {
    return <NotFoundPage />;
  }

  if (!isPositiveInteger(searchParams.get('page'))) {
    return <Navigate to={`?${withPageOne(searchParams).toString()}`} replace />;
  }

  return (
    <section className={styles.catalogPage}>
      <h2>Catalog</h2>
      {request.status === loading && (page === null || page.results.length === 0) && (
        <p>Loading…</p>
      )}
      {request.status === failed && <p>{request.message}</p>}
      {request.status === success && page !== null && page.results.length === 0 && (
        <p>No characters found</p>
      )}
      {page !== null && page.results.length > 0 && (
        <ul
          className={request.status === loading ? styles.listLoading : styles.list}
          aria-busy={request.status === loading}
        >
          {page.results.map((character) => (
            <li key={character.id}>{character.name}</li>
          ))}
        </ul>
      )}
      <Outlet />
    </section>
  );
};

export default CatalogPage;
