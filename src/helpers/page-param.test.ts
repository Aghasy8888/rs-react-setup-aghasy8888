import { isPositiveInteger, withPage, withPageOne, withSearch } from './page-param.ts';

describe('isPositiveInteger', () => {
  it('accepts canonical page ids and rejects the rest', () => {
    expect(isPositiveInteger('1')).toBe(true);
    expect(isPositiveInteger('12')).toBe(true);
    expect(isPositiveInteger(null)).toBe(false);
    expect(isPositiveInteger('')).toBe(false);
    expect(isPositiveInteger('0')).toBe(false);
    expect(isPositiveInteger('05')).toBe(false);
    expect(isPositiveInteger('1.5')).toBe(false);
  });
});

describe('withPage', () => {
  it('writes the page and keeps the other query values', () => {
    const next = withPage(3)(new URLSearchParams('page=1&search=rick'));

    expect(next.get('page')).toBe('3');
    expect(next.get('search')).toBe('rick');
  });
});

describe('withPageOne', () => {
  it('sets page to 1', () => {
    const next = withPageOne(new URLSearchParams('page=4&search=morty'));

    expect(next.get('page')).toBe('1');
    expect(next.get('search')).toBe('morty');
  });
});

describe('withSearch', () => {
  it('trims the name, writes search, and resets the page', () => {
    const next = withSearch('  rick  ')(new URLSearchParams('page=3'));

    expect(next.get('search')).toBe('rick');
    expect(next.get('page')).toBe('1');
  });

  it('removes search when the name is empty', () => {
    const next = withSearch('   ')(new URLSearchParams('page=2&search=rick'));

    expect(next.get('search')).toBeNull();
    expect(next.get('page')).toBe('1');
  });
});
