import { NavLink, Outlet } from 'react-router';
import { useProductsRequest } from '../../api';
import { CartSummary, ThemeSwitch } from '../../components';
import styles from './RootLayout.module.css';

const RootLayout = () => {
  useProductsRequest();

  return (
    <div className={styles.rootLayout}>
      <header className={styles.header}>
        <h1 className={styles.title}>Mini-shop</h1>
        <ThemeSwitch />
      </header>
      <div className={styles.bar}>
        <nav className={styles.nav}>
          <NavLink to="/" className={styles.link}>
            Products
          </NavLink>
          <NavLink to="/cart" end className={styles.link}>
            Cart
          </NavLink>
        </nav>
        <CartSummary />
      </div>
      <main>
        <Outlet />
      </main>
    </div>
  );
};

export default RootLayout;
