import { PAGE_ITEM } from '../constants';
import type { PageItem } from '../types';

const { ellipsis } = PAGE_ITEM;

const allPages = (pageCount: number): PageItem[] =>
  Array.from({ length: pageCount }, (_, index) => index + 1);

const pageWindow = (currentPage: number, pageCount: number) => {
  if (currentPage <= 4) {
    return { start: 2, end: Math.min(pageCount - 1, 5) };
  }

  if (currentPage >= pageCount - 3) {
    return { start: Math.max(2, pageCount - 4), end: pageCount - 1 };
  }

  return { start: currentPage - 1, end: currentPage + 1 };
};

export const pageItems = (currentPage: number, pageCount: number): PageItem[] => {
  if (pageCount <= 0) {
    return [];
  }

  if (pageCount <= 7) {
    return allPages(pageCount);
  }

  const { start, end } = pageWindow(currentPage, pageCount);
  const items: PageItem[] = [1];

  if (start > 2) {
    items.push(ellipsis);
  }

  for (let page = start; page <= end; page += 1) {
    items.push(page);
  }

  if (end < pageCount - 1) {
    items.push(ellipsis);
  }

  items.push(pageCount);

  return items;
};
