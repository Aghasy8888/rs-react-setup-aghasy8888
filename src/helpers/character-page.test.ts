import { readCharacter, readCharacterPage } from './character-page.ts';

const rick = {
  id: 1,
  name: 'Rick Sanchez',
  status: 'Alive',
  species: 'Human',
  gender: 'Male',
  image: '/favicon.svg',
};

describe('readCharacter', () => {
  it('returns a valid character', () => {
    expect(readCharacter(rick)).toEqual(rick);
  });

  it('rejects a payload that is missing a field', () => {
    expect(() => readCharacter({ id: 1, name: 'Rick Sanchez' })).toThrow(
      'Could not read the character.',
    );
  });
});

describe('readCharacterPage', () => {
  it('returns a valid page', () => {
    const page = { info: { pages: 2 }, results: [rick] };

    expect(readCharacterPage(page)).toEqual(page);
  });

  it('rejects a broken page payload', () => {
    expect(() => readCharacterPage(null)).toThrow('Could not read the character page.');
    expect(() => readCharacterPage({ info: { pages: -1 }, results: [rick] })).toThrow(
      'Could not read the character page.',
    );
    expect(() => readCharacterPage({ info: { pages: 1 }, results: [{ id: 1 }] })).toThrow(
      'Could not read the character page.',
    );
  });
});
