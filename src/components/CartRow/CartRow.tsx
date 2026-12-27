import { formatPrice } from '../../helpers';
import { useAppDispatch } from '../../hooks';
import { changeQuantity } from '../../store';
import type { CartItem } from '../../types';
import Button from '../Button/Button.tsx';
import ProductImage from '../ProductImage/ProductImage.tsx';
import styles from './CartRow.module.css';

interface CartRowProps {
  item: CartItem;
  onRemove: (item: CartItem) => void;
}

const CartRow = ({ item, onRemove }: CartRowProps) => {
  const { id, title, price, image, quantity } = item;
  const dispatch = useAppDispatch();
  const isMinimum = quantity === 1;

  const handleDecrease = () => {
    dispatch(changeQuantity({ id, quantity: quantity - 1 }));
  };

  const handleIncrease = () => {
    dispatch(changeQuantity({ id, quantity: quantity + 1 }));
  };

  const handleRemove = () => {
    onRemove(item);
  };

  return (
    <article className={styles.cartRow}>
      <ProductImage src={image} />
      <div className={styles.details}>
        <h3 className={styles.title}>{title}</h3>
        <p className={styles.price}>{formatPrice(price)} each</p>
        <div className={styles.controls}>
          <Button
            aria-label={`Decrease quantity: ${title}`}
            aria-disabled={isMinimum}
            onClick={handleDecrease}
          >
            <span aria-hidden="true">−</span>
          </Button>
          <output className={styles.quantity}>{quantity}</output>
          <Button aria-label={`Increase quantity: ${title}`} onClick={handleIncrease}>
            <span aria-hidden="true">+</span>
          </Button>
          <Button aria-label={`Remove: ${title}`} onClick={handleRemove}>
            Remove
          </Button>
        </div>
        <p className={styles.rowTotal}>{formatPrice(price * quantity)}</p>
      </div>
    </article>
  );
};

export default CartRow;
