import { Navigate, Outlet, useParams, useSearchParams } from 'react-router';
import { Pagination, SearchBar } from '../../components';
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
  const pageParam = searchParams.get('page');

  if (id !== undefined && !isPositiveInteger(id)) {
    return <NotFoundPage />;
  }

  if (!isPositiveInteger(pageParam)) {
    return <Navigate to={`?${withPageOne(searchParams).toString()}`} replace />;
  }

  const currentPage = Number(pageParam);

  return (
    <section className={styles.catalogPage}>
      <h2>Catalog</h2>
      <SearchBar />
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
      {request.status === success && page !== null && page.info.pages > 0 && (
        <Pagination currentPage={currentPage} pageCount={page.info.pages} />
      )}
      <Outlet />
    </section>
  );
};

export default CatalogPage;
