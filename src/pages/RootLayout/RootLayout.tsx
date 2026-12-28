import { NavLink, Outlet } from 'react-router';
import { CartSummary } from '../../components';
import styles from './RootLayout.module.css';

const RootLayout = () => {
  return (
    <div className={styles.rootLayout}>
      <header>
        <h1 className={styles.title}>Mini-shop</h1>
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
