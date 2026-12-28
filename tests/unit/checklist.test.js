import { describe, expect, it } from 'vitest';
import {
  addItem, defaultItems, loadItems, removeItem, saveItems, STORAGE_KEY, summarize, toggleItem,
} from '../../src/checklist.js';

const items = [
  { id: 'a', label: 'A', done: false },
  { id: 'b', label: 'B', done: true },
];

describe('checklist', () => {
  it('adds a trimmed item', () => {
    expect(addItem(items, '  C ', 'c')).toEqual([...items, { id: 'c', label: 'C', done: false }]);
  });

  it('ignores a blank item', () => {
    expect(addItem(items, '   ')).toBe(items);
  });

  it('toggles only the chosen item', () => {
    expect(toggleItem(items, 'a').map((item) => item.done)).toEqual([true, true]);
  });

  it('removes only the chosen item', () => {
    expect(removeItem(items, 'a')).toEqual([items[1]]);
  });

  it('is ready only when every item is done', () => {
    expect(summarize(items)).toEqual({ done: 1, total: 2, ready: false });
    expect(summarize(toggleItem(items, 'a')).ready).toBe(true);
    expect(summarize([]).ready).toBe(false);
  });

  it('round-trips through storage', () => {
    saveItems(items);
    expect(loadItems()).toEqual(items);
  });

  it('falls back to the defaults when storage is empty or corrupt', () => {
    expect(loadItems()).toBe(defaultItems);
    localStorage.setItem(STORAGE_KEY, '{oops');
    expect(loadItems()).toBe(defaultItems);
  });

  it('survives storage that refuses writes', () => {
    const blocked = { setItem() { throw new Error('blocked'); } };
    expect(() => saveItems(items, blocked)).not.toThrow();
  });
});
