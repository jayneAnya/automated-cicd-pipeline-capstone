// Starts the real server and talks to it over HTTP, including through the frontend's own API client.
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { checks } from '../../server/api.js';
import { createApp } from '../../server/app.js';
import { fetchChecks } from '../../src/api.js';

let server;
let base;
let distDir;

beforeAll(async () => {
  distDir = mkdtempSync(join(tmpdir(), 'dist-'));
  mkdirSync(join(distDir, 'assets'));
  writeFileSync(join(distDir, 'index.html'), '<h1>App</h1>');
  writeFileSync(join(distDir, 'assets', 'app.js'), 'export {};');
  server = createApp({ distDir });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});

afterAll(async () => {
  server.closeAllConnections();
  await new Promise((resolve) => server.close(resolve));
  rmSync(distDir, { recursive: true });
});

describe('API', () => {
  it('gives the frontend client the checks', async () => {
    expect(await fetchChecks(base)).toEqual(checks.map((check) => ({ ...check, done: false })));
  });

  it('answers in JSON', async () => {
    const response = await fetch(`${base}/api/checks`);
    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toContain('application/json');
  });

  it('rejects other methods and unknown paths', async () => {
    const post = await fetch(`${base}/api/checks`, { method: 'POST' });
    expect(post.status).toBe(405);
    expect(post.headers.get('allow')).toBe('GET');
    expect((await fetch(`${base}/api/nope`)).status).toBe(404);
  });
});

describe('server', () => {
  it('serves the built frontend', async () => {
    const page = await fetch(base);
    expect(page.headers.get('content-type')).toContain('text/html');
    expect(await page.text()).toContain('App');
    expect((await fetch(`${base}/assets/app.js`)).headers.get('content-type')).toContain('javascript');
  });

  it('does not serve files outside the build', async () => {
    expect((await fetch(`${base}/..%2f..%2fetc/passwd`)).status).toBe(404);
    expect((await fetch(`${base}/package.json`)).status).toBe(404);
  });

  it('reports its health', async () => {
    expect((await fetch(`${base}/healthz`)).status).toBe(200);
  });

  it('counts requests by route and status for Prometheus', async () => {
    await fetchChecks(base);
    const metrics = await (await fetch(`${base}/metrics`)).text();
    expect(metrics).toMatch(/http_request_duration_seconds_count\{method="GET",route="\/api\/checks",status="200"\} [1-9]/);
    expect(metrics).toContain('process_resident_memory_bytes');
  });
});
