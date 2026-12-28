import { Link } from 'react-router';
import styles from './NotFoundPage.module.css';

const NotFoundPage = () => {
  return (
    <section className={styles.notFoundPage}>
      <title>Page not found – Mini-shop</title>
      <h2 className={styles.title}>Page not found</h2>
      <p className={styles.text}>There is no page at this address.</p>
      <Link to="/" className={styles.link}>
        Go to the products
      </Link>
    </section>
  );
};

export default NotFoundPage;
