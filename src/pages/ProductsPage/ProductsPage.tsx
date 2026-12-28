import { useGetProductsQuery } from '../../api';
import { Button, ProductCard } from '../../components';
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
      <title>Products – Mini-shop</title>
      <h2 className={styles.title}>Products</h2>
      <output>
        {isFetching && 'Loading products…'}
        {isError && productsErrorMessage(error)}
        {isEmpty && 'There are no products yet.'}
        {hasProducts && `Products found: ${products.length}`}
      </output>
      {canRetry && (
        <Button className={styles.retry} aria-disabled={isFetching} onClick={handleRetry}>
          Try again
        </Button>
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
