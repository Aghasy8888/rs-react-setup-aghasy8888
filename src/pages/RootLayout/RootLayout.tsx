import { NavLink, Outlet } from 'react-router';
import styles from './RootLayout.module.css';

const RootLayout = () => {
  return (
    <div className={styles.rootLayout}>
      <header className={styles.header}>
        <h1 className={styles.title}>Mini-shop</h1>
        <nav className={styles.nav}>
          <NavLink to="/" className={styles.link}>
            Products
          </NavLink>
          <NavLink to="/cart" end className={styles.link}>
            Cart
          </NavLink>
        </nav>
      </header>
      <main>
        <Outlet />
      </main>
    </div>
  );
};

export default RootLayout;
