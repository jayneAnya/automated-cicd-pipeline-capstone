export const STORAGE_KEY = 'release-checklist';

export const defaultItems = [
  { id: 'lint', label: 'Linting passes', done: false },
  { id: 'unit', label: 'Unit tests pass', done: false },
  { id: 'e2e', label: 'End-to-end tests pass', done: false },
  { id: 'staging', label: 'Staging has been checked', done: false },
];

export function addItem(items, label, id = crypto.randomUUID()) {
  const trimmed = label.trim();
  if (!trimmed) return items;
  return [...items, { id, label: trimmed, done: false }];
}

export function toggleItem(items, id) {
  return items.map((item) => (item.id === id ? { ...item, done: !item.done } : item));
}

export function removeItem(items, id) {
  return items.filter((item) => item.id !== id);
}

export function summarize(items) {
  const done = items.filter((item) => item.done).length;
  return { done, total: items.length, ready: items.length > 0 && done === items.length };
}

export function loadItems(storage = localStorage) {
  try {
    const saved = JSON.parse(storage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved : defaultItems;
  } catch {
    return defaultItems;
  }
}

export function saveItems(items, storage = localStorage) {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Storage can be blocked or full; the list still works for this visit.
  }
}
