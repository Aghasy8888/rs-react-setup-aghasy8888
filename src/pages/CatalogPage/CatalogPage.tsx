import { Navigate, Outlet, useParams, useSearchParams } from 'react-router';
import { CharacterList, Pagination, SearchBar } from '../../components';
import { STATUS } from '../../constants';
import { isPositiveInteger, withPageOne } from '../../helpers';
import { useCharacter, useCharacterPage } from '../../hooks';
import NotFoundPage from '../NotFoundPage/NotFoundPage.tsx';
import styles from './CatalogPage.module.css';

const { loading, success, error: failed, missing } = STATUS;

const CatalogPage = () => {
  const [searchParams] = useSearchParams();
  const { id } = useParams<{ id: string }>();
  const request = useCharacterPage();
  const characterRequest = useCharacter();
  const page = request.status === success ? request.data : null;
  const pageParam = searchParams.get('page');

  if (id !== undefined && !isPositiveInteger(id)) {
    return <NotFoundPage />;
  }

  if (!isPositiveInteger(pageParam)) {
    return <Navigate to={`?${withPageOne(searchParams).toString()}`} replace />;
  }

  if (characterRequest.status === missing) {
    return <NotFoundPage />;
  }

  const currentPage = Number(pageParam);

  return (
    <section className={styles.catalogPage}>
      <h2>Catalog</h2>
      <SearchBar />
      <div className={styles.catalogBody}>
        <div className={styles.catalogList}>
          {request.status === loading && (page === null || page.results.length === 0) && (
            <p>Loading…</p>
          )}
          {request.status === failed && <p>{request.message}</p>}
          {request.status === success && page !== null && page.results.length === 0 && (
            <p>No characters found</p>
          )}
          {page !== null && page.results.length > 0 && (
            <CharacterList characters={page.results} busy={request.status === loading} />
          )}
        </div>
        <div className={styles.catalogDetail}>
          <Outlet context={characterRequest} />
        </div>
      </div>
      {request.status === success && page !== null && page.info.pages > 0 && (
        <Pagination currentPage={currentPage} pageCount={page.info.pages} />
      )}
    </section>
  );
};

export default CatalogPage;
