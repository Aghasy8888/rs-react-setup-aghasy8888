import { joinClasses } from '../../helpers';
import { useImageReady } from '../../hooks';
import styles from './ProductImage.module.css';

interface ProductImageProps {
  src: string;
}

const ProductImage = ({ src }: ProductImageProps) => {
  const { ready, failed, onLoad, onError } = useImageReady(src);

  if (failed) {
    return (
      <div className={styles.productImageFailed} aria-hidden="true">
        No image
      </div>
    );
  }

  return (
    <img
      className={joinClasses(styles.productImage, ready && styles.productImageReady)}
      loading="lazy"
      src={src}
      alt=""
      onLoad={onLoad}
      onError={onError}
    />
  );
};

export default ProductImage;
