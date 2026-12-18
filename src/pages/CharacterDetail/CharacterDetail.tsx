import { useParams } from 'react-router';

const CharacterDetail = () => {
  const { id } = useParams<{ id: string }>();

  return <h2>Character {id}</h2>;
};

export default CharacterDetail;
