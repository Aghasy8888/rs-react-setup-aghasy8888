import { Link, useOutletContext, useSearchParams } from 'react-router';
import { STATUS } from '../../constants';
import { useImageReady } from '../../hooks';
import type { CharacterRequest } from '../../types';
import styles from './CharacterDetail.module.css';

const { loading, success, error: failed } = STATUS;

const CharacterDetail = () => {
  const [searchParams] = useSearchParams();
  const request = useOutletContext<CharacterRequest>();
  const image = request.status === success ? request.data.image : '';
  const { imageKey, ready, onLoad, onError } = useImageReady(image);

  return (
    <section className={styles.characterDetail}>
      <Link
        className={styles.characterDetailClose}
        to={{ pathname: '/', search: searchParams.toString() }}
      >
        Close
      </Link>
      {(request.status === loading || request.status === failed) && (
        <div aria-live="polite">
          {request.status === loading && <p>Loading…</p>}
          {request.status === failed && <p>{request.message}</p>}
        </div>
      )}
      {request.status === success && (
        <>
          <div className={styles.characterDetailPortrait}>
            <img
              key={imageKey}
              className={
                ready
                  ? `${styles.characterDetailImage} ${styles.characterDetailImageReady}`
                  : styles.characterDetailImage
              }
              src={request.data.image}
              alt=""
              decoding="async"
              onLoad={onLoad}
              onError={onError}
            />
          </div>
          <h2 className={styles.characterDetailName}>{request.data.name}</h2>
          <p>Status: {request.data.status}</p>
          <p>Species: {request.data.species}</p>
          <p>Gender: {request.data.gender}</p>
        </>
      )}
    </section>
  );
};

export default CharacterDetail;
