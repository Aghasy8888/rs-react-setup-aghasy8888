import type { Character } from '../../types';
import CharacterCard from '../CharacterCard/CharacterCard.tsx';
import styles from './CharacterList.module.css';

interface CharacterListProps {
  characters: Character[];
  busy: boolean;
}

const CharacterList = ({ characters, busy }: CharacterListProps) => {
  return (
    <ul className={busy ? styles.characterListBusy : styles.characterList} aria-busy={busy}>
      {characters.map((character) => (
        <li key={character.id}>
          <CharacterCard character={character} />
        </li>
      ))}
    </ul>
  );
};

export default CharacterList;
