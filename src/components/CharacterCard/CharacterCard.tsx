import { Link, useSearchParams } from 'react-router';
import { useImageReady } from '../../hooks';
import type { Character } from '../../types';
import styles from './CharacterCard.module.css';

interface CharacterCardProps {
  character: Character;
}

const CharacterCard = ({ character }: CharacterCardProps) => {
  const [searchParams] = useSearchParams();
  const { imageKey, ready, onLoad, onError } = useImageReady(character.image);

  return (
    <article className={styles.characterCard}>
      <div className={styles.characterCardPortrait}>
        <img
          key={imageKey}
          className={
            ready
              ? `${styles.characterCardImage} ${styles.characterCardImageReady}`
              : styles.characterCardImage
          }
          src={character.image}
          alt=""
          decoding="async"
          onLoad={onLoad}
          onError={onError}
        />
      </div>
      <Link
        className={styles.characterCardName}
        to={{
          pathname: `/${character.id}`,
          search: searchParams.toString(),
        }}
      >
        {character.name}
      </Link>
    </article>
  );
};

export default CharacterCard;
