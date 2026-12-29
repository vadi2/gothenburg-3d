#!/usr/bin/env node
// Writes the copy of the latest updates that updates.html and the card in the game show at once, and when GitHub does not answer,
// and marks the game's page next to it, without which it shows no card. CI runs it on main:
//   GH_TOKEN=... node scripts/updates-copy.mjs site/updates.json
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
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
const [open, ...pages] = await Promise.all([openUrl, ...[1, 2, 3, 4, 5, 6, 7].map((page) => closedUrl(PER_PAGE, page))].map(ask));
// A merge between the two answers can put the same one on both pages.
const pulls = [...new Map(pages.flat().map((p) => [p.number, p])).values()];
// What is in this build: merges go on while the tests run, so the list knows newer ones. `built` is when the last one in it was merged.
const [head, seconds] = execFileSync('git', ['log', '-1', '--format=%H %ct']).toString().trim().split(' ');
const built = Date.parse(pulls.find((p) => p.merge_commit_sha === head)?.merged_at) || seconds * 1000;
const copy = { at, built, ...readClosed(pulls, pages.at(-1).length < PER_PAGE ? Infinity : 0), open: readOpen(open) };
writeFileSync(file, JSON.stringify(copy));
// The mark by which the game knows that it has a list to show (src/features/live-card.js); without it the game asks for nothing.
const game = join(dirname(file), 'index.html'), html = existsSync(game) ? readFileSync(game, 'utf8') : '';
if (!html.includes('</head>')) console.warn(`${game}: not there, so the game will show no card`);
else if (!html.includes('<meta name="updates"')) writeFileSync(game, html.replace('</head>', `<meta name="updates" content="${new Date(built).toISOString()}">\n</head>`));
console.log(`${copy.updates.length} updates, ${copy.updates.reduce((n, u) => n + u.pictures.length, 0)} pictures, ${copy.open.length} being tested`);
