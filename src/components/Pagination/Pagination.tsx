import { useSearchParams } from 'react-router';
import { pageItems, withPage } from '../../helpers';
import PageNumbers from '../PageNumbers/PageNumbers.tsx';
import PageStep from '../PageStep/PageStep.tsx';
import styles from './Pagination.module.css';

interface PaginationProps {
  currentPage: number;
  pageCount: number;
}

const Pagination = ({ currentPage, pageCount }: PaginationProps) => {
  const [, setSearchParams] = useSearchParams();

  const handlePage = (page: number) => {
    if (page === currentPage) {
      return;
    }

    setSearchParams(withPage(page));
  };

  return (
    <nav className={styles.pagination} aria-label="Pagination">
      <PageStep
        label="Previous"
        mark="<"
        disabled={currentPage === 1}
        onStep={() => handlePage(currentPage - 1)}
      />
      <PageNumbers currentPage={currentPage} items={pageItems(currentPage, pageCount)} />
      <PageStep
        label="Next"
        mark=">"
        disabled={currentPage >= pageCount}
        onStep={() => handlePage(currentPage + 1)}
      />
    </nav>
  );
};

export default Pagination;
