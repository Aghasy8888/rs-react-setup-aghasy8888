import { Outlet } from 'react-router';
import styles from './CatalogPage.module.css';

const CatalogPage = () => {
  return (
    <section className={styles.catalogPage}>
      <h2>Catalog</h2>
      <p>The list comes later.</p>
      <Outlet />
    </section>
  );
};

export default CatalogPage;
