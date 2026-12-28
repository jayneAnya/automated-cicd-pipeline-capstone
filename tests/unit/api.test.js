import { afterEach, expect, it, vi } from 'vitest';
import { fetchChecks } from '../../src/api.js';

afterEach(() => vi.unstubAllGlobals());

it('starts every check from the API as not done', async () => {
  vi.stubGlobal('fetch', async () => Response.json({ checks: [{ id: 'a', label: 'A' }] }));
  expect(await fetchChecks()).toEqual([{ id: 'a', label: 'A', done: false }]);
});

it('rejects when the API reports an error', async () => {
  vi.stubGlobal('fetch', async () => new Response('', { status: 503 }));
  await expect(fetchChecks()).rejects.toThrow('503');
});
