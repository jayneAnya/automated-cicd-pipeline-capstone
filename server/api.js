// The API, written against the web-standard Request and Response so that the
// Node server (server/app.js) and the Netlify function share one implementation.
export const checks = [
  { id: 'lint', label: 'Linting passes' },
  { id: 'unit', label: 'Unit tests pass' },
  { id: 'e2e', label: 'End-to-end tests pass' },
  { id: 'scans', label: 'Security scans pass' },
  { id: 'staging', label: 'Staging has been checked' },
];

export function handleApi(request) {
  const { pathname } = new URL(request.url);
  if (pathname !== '/api/checks') return Response.json({ error: 'Not found' }, { status: 404 });
  if (request.method !== 'GET') {
    return Response.json({ error: 'Method not allowed' }, { status: 405, headers: { Allow: 'GET' } });
  }
  return Response.json({ checks }, { headers: { 'Cache-Control': 'no-cache' } });
}
