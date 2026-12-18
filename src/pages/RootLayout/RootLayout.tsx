import { NavLink, Outlet } from 'react-router';
import styles from './RootLayout.module.css';

const RootLayout = () => {
  return (
    <div className={styles.rootLayout}>
      <h1 className={styles.title}>Character Catalog</h1>
      <nav className={styles.nav}>
        <NavLink to="/?page=1">Catalog</NavLink>
        <NavLink to="/about">About</NavLink>
      </nav>
      <Outlet />
    </div>
  );
};

export default RootLayout;
