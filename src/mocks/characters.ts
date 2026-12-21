import type { Character, CharacterPage } from '../types';

export const charactersUrl = 'https://rickandmortyapi.com/api/character';

const rickSanchez: Character = {
  id: 1,
  name: 'Rick Sanchez',
  status: 'Alive',
  species: 'Human',
  gender: 'Male',
  image: '/favicon.svg',
};

const mortySmith: Character = {
  id: 2,
  name: 'Morty Smith',
  status: 'Alive',
  species: 'Human',
  gender: 'Male',
  image: '/favicon.svg',
};

const summerSmith: Character = {
  id: 3,
  name: 'Summer Smith',
  status: 'Alive',
  species: 'Human',
  gender: 'Female',
  image: '/favicon.svg',
};

export const defaultCharacterPages: CharacterPage[] = [
  { info: { pages: 2 }, results: [rickSanchez, mortySmith] },
  { info: { pages: 2 }, results: [summerSmith] },
];

export const defaultCharacters: Character[] = defaultCharacterPages.flatMap((page) => page.results);

export const defaultCharacterPage: CharacterPage = defaultCharacterPages[0] ?? {
  info: { pages: 0 },
  results: [],
};
