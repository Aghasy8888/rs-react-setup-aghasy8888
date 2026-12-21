import { STATUS } from '../constants';
import { characterPageKey, shouldResetPage } from './character-request.ts';

const { loading, success } = STATUS;

describe('characterPageKey', () => {
  it('joins the page and search', () => {
    expect(characterPageKey(2, 'rick')).toBe('2:rick');
  });
});

describe('shouldResetPage', () => {
  it('resets an overflow page and leaves a matching page', () => {
    expect(shouldResetPage(2, { status: loading })).toBe(false);
    expect(shouldResetPage(2, { status: success, data: { info: { pages: 0 }, results: [] } })).toBe(
      true,
    );
    expect(shouldResetPage(1, { status: success, data: { info: { pages: 0 }, results: [] } })).toBe(
      false,
    );
    expect(shouldResetPage(3, { status: success, data: { info: { pages: 2 }, results: [] } })).toBe(
      true,
    );
    expect(shouldResetPage(2, { status: success, data: { info: { pages: 2 }, results: [] } })).toBe(
      false,
    );
  });
});
