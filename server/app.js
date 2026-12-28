import { readdirSync, readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, relative, sep } from 'node:path';
import { collectDefaultMetrics, Histogram, Registry } from '@prometheus-io/client';
import { handleApi } from './api.js';

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
};

// Reading the build once at startup means requests never touch the file system.
function loadFiles(dir) {
  const files = new Map();
  for (const entry of readdirSync(dir, { recursive: true, withFileTypes: true })) {
    if (!entry.isFile()) continue;
    const file = join(entry.parentPath, entry.name);
    const path = `/${relative(dir, file).split(sep).join('/')}`;
    files.set(path, { body: readFileSync(file), type: TYPES[extname(file)] ?? 'application/octet-stream' });
  }
  if (files.has('/index.html')) files.set('/', files.get('/index.html'));
  return files;
}

export function createApp({ distDir }) {
  const files = loadFiles(distDir);
  const registry = new Registry();
  collectDefaultMetrics({ register: registry });
  const duration = new Histogram({
    name: 'http_request_duration_seconds',
    help: 'Time taken to answer HTTP requests',
    labelNames: ['method', 'route', 'status'],
    buckets: [0.001, 0.005, 0.01, 0.05, 0.1, 0.5, 1],
    registers: [registry],
  });

  async function respond(method, pathname) {
    if (pathname.startsWith('/api/')) {
      const response = handleApi(new Request(`http://localhost${pathname}`, { method }));
      return {
        route: pathname === '/api/checks' ? pathname : 'other',
        status: response.status,
        headers: Object.fromEntries(response.headers),
        body: await response.text(),
      };
    }
    if (method !== 'GET' && method !== 'HEAD') {
      return { route: 'other', status: 405, headers: { allow: 'GET, HEAD' }, body: 'Method not allowed' };
    }
    if (pathname === '/healthz') return { route: pathname, status: 200, body: 'ok' };
    if (pathname === '/metrics') {
      return { route: pathname, status: 200, headers: { 'content-type': registry.contentType }, body: await registry.metrics() };
    }
    const file = files.get(pathname);
    if (!file) return { route: 'other', status: 404, body: 'Not found' };
    return { route: 'static', status: 200, headers: { 'content-type': file.type }, body: file.body };
  }

  return createServer(async (req, res) => {
    const stop = duration.startTimer({ method: req.method });
    let result;
    try {
      result = await respond(req.method, req.url.split('?')[0]);
    } catch (error) {
      console.error(error);
      result = { route: 'other', status: 500, body: 'Internal server error' };
    }
    res.writeHead(result.status, {
      'content-type': 'text/plain; charset=utf-8',
      'x-content-type-options': 'nosniff',
      ...result.headers,
    });
    res.end(req.method === 'HEAD' ? undefined : result.body);
    stop({ route: result.route, status: result.status });
  });
}
