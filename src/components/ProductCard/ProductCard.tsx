import { formatPrice, joinClasses } from '../../helpers';
import { useImageReady } from '../../hooks';
import type { Product } from '../../types';
import styles from './ProductCard.module.css';

interface ProductCardProps {
  product: Product;
}

const ProductCard = ({ product }: ProductCardProps) => {
  const { title, price, image } = product;
  const { ready, failed, onLoad, onError } = useImageReady(image);

  return (
    <article className={styles.productCard}>
      {failed && (
        <div className={styles.placeholder} aria-hidden="true">
          No image
        </div>
      )}
      {!failed && (
        <img
          className={joinClasses(styles.image, ready && styles.imageReady)}
          loading="lazy"
          src={image}
          alt=""
          onLoad={onLoad}
          onError={onError}
        />
      )}
      <h3 className={styles.title}>{title}</h3>
      <p className={styles.price}>{formatPrice(price)}</p>
    </article>
  );
};

export default ProductCard;
