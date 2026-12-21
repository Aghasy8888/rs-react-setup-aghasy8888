import { http, HttpResponse } from 'msw/http';
import { charactersUrl, defaultCharacterPages, defaultCharacters } from './characters.ts';

const readId = (value: string | readonly string[] | undefined): string => {
  if (typeof value === 'string') {
    return value;
  }

  return '';
};

const missingPage = () => HttpResponse.json({ error: 'There is nothing here' }, { status: 404 });

export const handlers = [
  http.get(`${charactersUrl}/:id`, ({ params }) => {
    const id = Number(readId(params.id));
    const character = defaultCharacters.find((item) => item.id === id);

    if (character === undefined) {
      return HttpResponse.json({ error: 'Character not found' }, { status: 404 });
    }

    return HttpResponse.json(character);
  }),
  http.get(charactersUrl, ({ request }) => {
    const url = new URL(request.url);
    const page = Number(url.searchParams.get('page') ?? '1');
    const name = url.searchParams.get('name')?.trim().toLowerCase() ?? '';

    if (name === '') {
      const fixture = defaultCharacterPages[page - 1];

      if (fixture === undefined) {
        return missingPage();
      }

      return HttpResponse.json(fixture);
    }

    const results = defaultCharacters.filter((character) =>
      character.name.toLowerCase().includes(name),
    );

    if (results.length === 0 || page !== 1) {
      return missingPage();
    }

    return HttpResponse.json({ info: { pages: 1 }, results });
  }),
];
