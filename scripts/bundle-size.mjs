// Reports the gzipped size of the built JS and CSS and fails if a budget is exceeded.
import { appendFileSync, readdirSync, readFileSync } from 'node:fs';
import { extname, join } from 'node:path';
import { gzipSync } from 'node:zlib';

const BUDGETS_KB = { '.js': 80, '.css': 10 };
const dir = 'dist/assets';

const totals = { '.js': 0, '.css': 0 };
const rows = [];
for (const file of readdirSync(dir)) {
  const type = extname(file);
  if (!(type in totals)) continue;
  const kb = gzipSync(readFileSync(join(dir, file))).length / 1024;
  totals[type] += kb;
  rows.push(`| ${file} | ${kb.toFixed(1)} KB |`);
}

const over = Object.keys(BUDGETS_KB).filter((type) => totals[type] > BUDGETS_KB[type]);
const report = [
  '### Bundle size (gzipped)', '', '| File | Size |', '| --- | --- |', ...rows, '',
  ...Object.keys(BUDGETS_KB).map(
    (type) => `- ${type}: ${totals[type].toFixed(1)} KB of ${BUDGETS_KB[type]} KB ${over.includes(type) ? '❌' : '✅'}`,
  ), '',
].join('\n');

console.log(report);
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, report);
if (rows.length === 0 || over.length > 0) {
  console.error(rows.length ? `Over budget: ${over.join(', ')}` : `No assets found in ${dir}`);
  process.exit(1);
}
