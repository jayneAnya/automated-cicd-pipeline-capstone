import { useEffect, useState } from 'react';
import { addItem, loadItems, removeItem, saveItems, summarize, toggleItem } from './checklist.js';
import { config } from './config.js';

export default function App() {
  const [items, setItems] = useState(() => loadItems());
  const [draft, setDraft] = useState('');
  const { done, total, ready } = summarize(items);

  useEffect(() => saveItems(items), [items]);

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
