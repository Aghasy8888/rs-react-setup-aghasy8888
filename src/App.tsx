import { ProductsPage } from './pages';
import styles from './App.module.css';

const App = () => {
  return (
    <main className={styles.app}>
      <h1 className={styles.title}>Mini-shop</h1>
      <ProductsPage />
    </main>
  );
};

export default App;
