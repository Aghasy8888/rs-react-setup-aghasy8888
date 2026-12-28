import { useState } from 'react';
import { CartRow } from '../../components';
import { formatPrice } from '../../helpers';
import { useAppDispatch, useAppSelector } from '../../hooks';
import { remove, selectCartItems, selectCartTotal } from '../../store';
import type { CartItem } from '../../types';
import styles from './CartPage.module.css';

const CartPage = () => {
  const dispatch = useAppDispatch();
  const items = useAppSelector(selectCartItems);
  const total = useAppSelector(selectCartTotal);
  const [lastRemoved, setLastRemoved] = useState<CartItem | null>(null);
  const isEmpty = items.length === 0;
  const isStillRemoved = lastRemoved !== null && items.every(({ id }) => id !== lastRemoved.id);

  const handleRemove = (item: CartItem) => {
    dispatch(remove(item.id));
    setLastRemoved(item);
  };

  return (
    <section className={styles.cartPage}>
      <title>Cart – Mini-shop</title>
      <h2 className={styles.title}>Cart</h2>
      <output>
        {isStillRemoved && `Removed: ${lastRemoved.title}. `}
        {isEmpty && 'Your cart is empty.'}
      </output>
      {!isEmpty && (
        <>
          <ul className={styles.list}>
            {items.map((item) => (
              <li key={item.id}>
                <CartRow item={item} onRemove={handleRemove} />
              </li>
            ))}
          </ul>
          <p className={styles.total}>Total: {formatPrice(total)}</p>
        </>
      )}
    </section>
  );
};

export default CartPage;
