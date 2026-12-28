import { useEffect, useState } from 'react';
import { fetchChecks } from './api.js';
import { addItem, defaultItems, loadItems, removeItem, saveItems, summarize, toggleItem } from './checklist.js';
import { config } from './config.js';

export default function App() {
  const [items, setItems] = useState(() => loadItems());
  const [draft, setDraft] = useState('');
  const { done, total, ready } = summarize(items);

  // First visit: replace the built-in list with the API's, unless it was already edited.
  // If the API is unreachable, the built-in list stays.
  useEffect(() => {
    if (loadItems() !== defaultItems) return;
    fetchChecks()
      .then((checks) => setItems((current) => (current === defaultItems ? checks : current)))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (items !== defaultItems) saveItems(items);
  }, [items]);

  function handleSubmit(event) {
    event.preventDefault();
    setItems(addItem(items, draft));
    setDraft('');
  }

  return (
    <main>
      <header>
        <h1>Release Checklist</h1>
        <p role="status" className={ready ? 'status ready' : 'status'}>
          {ready ? 'Ready to ship' : `${done} of ${total} checks done`}
        </p>
      </header>

      <ul>
        {items.map((item) => (
          <li key={item.id}>
            <label>
              <input
                type="checkbox"
                checked={item.done}
                onChange={() => setItems(toggleItem(items, item.id))}
              />
              <span>{item.label}</span>
            </label>
            <button
              type="button"
              className="remove"
              aria-label={`Remove ${item.label}`}
              onClick={() => setItems(removeItem(items, item.id))}
            >
              Remove
            </button>
          </li>
        ))}
      </ul>

      <form onSubmit={handleSubmit}>
        <label htmlFor="new-check">New check</label>
        <div className="row">
          <input id="new-check" value={draft} onChange={(event) => setDraft(event.target.value)} />
          <button type="submit">Add</button>
        </div>
      </form>

      <footer>
        Environment: <strong data-testid="environment">{config.environment}</strong> · Commit:{' '}
        <code data-testid="commit">{config.commit}</code>
      </footer>
    </main>
  );
}
