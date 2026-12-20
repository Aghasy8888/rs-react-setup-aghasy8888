import { Link, useSearchParams } from 'react-router';
import { PAGE_ITEM } from '../../constants';
import { withPage } from '../../helpers';
import type { PageItem } from '../../types';
import styles from './PageNumbers.module.css';

const { ellipsis } = PAGE_ITEM;

interface PageNumbersProps {
  currentPage: number;
  items: PageItem[];
}

const PageNumbers = ({ currentPage, items }: PageNumbersProps) => {
  const [searchParams] = useSearchParams();

  return (
    <div className={styles.pageNumbers}>
      {items.map((item, index) => {
        if (item === ellipsis) {
          return (
            <span key={`${ellipsis}-${index}`} className={styles.ellipsis} aria-hidden="true">
              …
            </span>
          );
        }

        if (item === currentPage) {
          return (
            <span key={item} className={styles.page} aria-current="page">
              {item}
            </span>
          );
        }

        return (
          <Link
            key={item}
            className={styles.page}
            aria-label={`Page ${item}`}
            to={{ search: `?${withPage(item)(searchParams).toString()}` }}
          >
            {item}
          </Link>
        );
      })}
    </div>
  );
};

export default PageNumbers;
