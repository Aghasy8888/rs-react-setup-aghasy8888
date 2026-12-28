import { useMatch } from 'react-router';
import { formatPrice } from '../../helpers';
import { useAppSelector } from '../../hooks';
import { selectCartCount, selectCartTotal } from '../../store';
import styles from './CartSummary.module.css';

const CartSummary = () => {
  const count = useAppSelector(selectCartCount);
  const total = useAppSelector(selectCartTotal);
  const isCartScreen = useMatch('/cart') !== null;
  const unit = count === 1 ? 'item' : 'items';

  return (
    <section className={styles.cartSummary} aria-label="Cart summary">
      <output aria-live={isCartScreen ? 'off' : 'polite'}>
        {`Cart: ${count} ${unit}, ${formatPrice(total)}`}
      </output>
    </section>
  );
};

export default CartSummary;
