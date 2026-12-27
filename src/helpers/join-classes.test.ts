import { joinClasses } from './join-classes.ts';

describe('joinClasses', () => {
  it('joins the names with a space and skips empty ones', () => {
    expect(joinClasses('image', false, null, undefined, 'ready')).toBe('image ready');
  });
});
