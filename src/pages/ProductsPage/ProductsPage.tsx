import { useGetProductsQuery } from '../../api';
import { ProductCard } from '../../components';
import { productsErrorMessage } from '../../helpers';
import styles from './ProductsPage.module.css';

const ProductsPage = () => {
  const { data: products, error, isError, isFetching, refetch } = useGetProductsQuery();
  const isEmpty = products?.length === 0;
  const hasProducts = products !== undefined && products.length > 0;
  const canRetry = error !== undefined;

  const handleRetry = () => {
    void refetch();
  };

  return (
    <section className={styles.productsPage}>
      <h2 className={styles.title}>Products</h2>
      <div aria-live="polite">
        {isFetching && <p className={styles.message}>Loading products…</p>}
        {isError && <p className={styles.message}>{productsErrorMessage(error)}</p>}
        {isEmpty && <p className={styles.message}>There are no products yet.</p>}
        {hasProducts && <p className={styles.message}>Products found: {products.length}</p>}
      </div>
      {canRetry && (
        <button
          className={styles.retry}
          type="button"
          aria-disabled={isFetching}
          onClick={handleRetry}
        >
          Try again
        </button>
      )}
      {hasProducts && (
        <ul className={styles.list}>
          {products.map((product) => (
            <li key={product.id}>
              <ProductCard product={product} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

export default ProductsPage;
