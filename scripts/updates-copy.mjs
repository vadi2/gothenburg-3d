#!/usr/bin/env node
// Writes the copy of the latest updates that updates.html shows at once, and when GitHub does not answer. CI runs it on main:
//   GH_TOKEN=... node scripts/updates-copy.mjs site/updates.json
import { writeFileSync } from 'node:fs';
import { closedUrl, openUrl, readClosed, readOpen } from '../public/updates/parse.js';

const file = process.argv[2];
if (!file) { console.error('usage: node scripts/updates-copy.mjs <file>'); process.exit(2); }
const token = process.env.GH_TOKEN;
const ask = async (url) => {
  const answer = await fetch(url, { headers: token ? { authorization: `Bearer ${token}` } : {}, signal: AbortSignal.timeout(30_000) });
  if (!answer.ok) throw new Error(`GitHub answered ${answer.status}`);
  return answer.json();
};
const PER_PAGE = 100, at = Date.now(); // before asking: what is merged meanwhile may be missing
const [open, ...pages] = await Promise.all([openUrl, ...[1, 2, 3, 4].map((page) => closedUrl(PER_PAGE, page))].map(ask));
// A merge between the two answers can put the same one on both pages.
const pulls = [...new Map(pages.flat().map((p) => [p.number, p])).values()];
const copy = { at, ...readClosed(pulls, pages.at(-1).length < PER_PAGE ? Infinity : 0), open: readOpen(open) };
writeFileSync(file, JSON.stringify(copy));
console.log(`${copy.updates.length} updates, ${copy.updates.reduce((n, u) => n + u.pictures.length, 0)} pictures, ${copy.open.length} being tested`);
