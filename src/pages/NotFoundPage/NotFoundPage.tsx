import { Link } from 'react-router';
import styles from './NotFoundPage.module.css';

const NotFoundPage = () => {
  return (
    <section className={styles.notFoundPage}>
      <h2>Page not found</h2>
      <Link to="/?page=1">Back to the catalog</Link>
    </section>
  );
};

export default NotFoundPage;
