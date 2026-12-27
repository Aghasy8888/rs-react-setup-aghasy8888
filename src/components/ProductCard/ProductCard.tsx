import { formatPrice } from '../../helpers';
import { useAppDispatch } from '../../hooks';
import { add } from '../../store';
import type { Product } from '../../types';
import Button from '../Button/Button.tsx';
import ProductImage from '../ProductImage/ProductImage.tsx';
import styles from './ProductCard.module.css';

interface ProductCardProps {
  product: Product;
}

const ProductCard = ({ product }: ProductCardProps) => {
  const { title, price, image } = product;
  const dispatch = useAppDispatch();

  const handleAdd = () => {
    dispatch(add(product));
  };

  return (
    <article className={styles.productCard}>
      <ProductImage src={image} />
      <h3 className={styles.title}>{title}</h3>
      <p className={styles.price}>{formatPrice(price)}</p>
      <Button aria-label={`Add to cart: ${title}`} onClick={handleAdd}>
        Add to cart
      </Button>
    </article>
  );
};

export default ProductCard;
