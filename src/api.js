export async function fetchChecks(baseUrl = '') {
  const response = await fetch(`${baseUrl}/api/checks`);
  if (!response.ok) throw new Error(`The API answered ${response.status}`);
  const { checks } = await response.json();
  return checks.map((check) => ({ ...check, done: false }));
}
