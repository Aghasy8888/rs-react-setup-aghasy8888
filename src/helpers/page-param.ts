const canonicalPage = /^[1-9]\d*$/u;

export const isPositiveInteger = (value: string | null): value is string => {
  if (value === null) {
    return false;
  }

  return canonicalPage.test(value);
};

export const withPage =
  (page: number) =>
  (current: URLSearchParams): URLSearchParams => {
    const next = new URLSearchParams(current);
    next.set('page', String(page));

    return next;
  };

export const withPageOne = (current: URLSearchParams): URLSearchParams => {
  const next = new URLSearchParams(current);
  next.set('page', '1');

  return next;
};

export const withSearch =
  (search: string) =>
  (current: URLSearchParams): URLSearchParams => {
    const next = new URLSearchParams(current);
    const trimmed = search.trim();

    if (trimmed === '') {
      next.delete('search');
    } else {
      next.set('search', trimmed);
    }

    next.set('page', '1');

    return next;
  };
