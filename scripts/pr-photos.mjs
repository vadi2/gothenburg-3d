#!/usr/bin/env node
// Puts a before and an after picture side by side and stores them on the branch `pr-photos`, outside the game's history.
// Prints the line to paste into the PR body:
//   node scripts/pr-photos.mjs before.png after.png "Avenyn, Cinematic, 19:15" --at=545,800
// --at: x,z of the place in the picture (the game's metres, as in ?ride&x=..&z=..). For the pins on the city that show visitors what changed where (T50).
// Leave it out if the change has no place of its own. Both pictures come from the same camera. Only pictures of the game: this repository is public.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const REPO = 'vadi2/gothenburg-3d', BRANCH = 'pr-photos';
const args = process.argv.slice(2), at = args.find((a) => a.startsWith('--at='))?.slice(5);
const [before, after, caption = ''] = args.filter((a) => !a.startsWith('--'));
if (!after || args.includes('--at')) { console.error('usage: node scripts/pr-photos.mjs <before> <after> "<place, quality level, time>" [--at=x,z]'); process.exit(2); }
const place = /^(-?\d{1,5}(?:\.\d+)?),\s*(-?\d{1,5}(?:\.\d+)?)$/.exec(at ?? '');
if (at !== undefined && !place) { console.error(`--at=${at} is not x,z in metres, such as --at=545,800`); process.exit(2); }

const dir = mkdtempSync(join(tmpdir(), 'pr-photos-')), jpg = join(dir, 'pair.jpg');
try {
  const half = (file) => ['(', file, '-resize', '960x960>', ')'];
  execFileSync('convert', [...half(before), ...half(after), '-background', 'white', '-gravity', 'north', '+smush', '8', '-strip', '-quality', '82', jpg]);
  const from = execFileSync('git', ['branch', '--show-current']).toString().trim().replace(/[^\w.-]+/g, '-') || 'detached';
  const name = `${from}/${new Date().toISOString().replace(/\D/g, '').slice(0, 14)}-${process.pid}.jpg`;
  // A small repository of its own, so that neither your checkout nor its branch is touched.
  const git = (...args) => execFileSync('git', args, { cwd: dir, stdio: ['ignore', 'pipe', 'pipe'] }).toString().trim();
  const origin = execFileSync('git', ['remote', 'get-url', 'origin']).toString().trim();
  git('init', '-q', `--object-format=${execFileSync('git', ['rev-parse', '--show-object-format']).toString().trim()}`); git('remote', 'add', 'origin', origin);
  // Two sessions that store a picture in the same moment collide: fetch again and retry.
  for (let attempt = 1; ; attempt++) {
    try {
      git('fetch', '-q', '--depth=1', '--filter=blob:none', 'origin', BRANCH);
      git('read-tree', 'FETCH_HEAD');
      git('update-index', '--add', '--cacheinfo', `100644,${git('hash-object', '-w', jpg)},${name}`);
      const commit = git('-c', 'user.name=Claude', '-c', 'user.email=noreply@anthropic.com', 'commit-tree', git('write-tree', '--missing-ok'), '-p', 'FETCH_HEAD', '-m', `${name}: ${caption}`);
      git('push', '-q', 'origin', `${commit}:refs/heads/${BRANCH}`);
      break;
    } catch (e) {
      if (attempt === 6) { console.error(`Not stored: ${String(e.stderr ?? e.message).trim().slice(0, 400)}\nOpen the PR without it.`); process.exit(1); }
      await new Promise((r) => setTimeout(r, 500 + Math.random() * 2500));
    }
  }
  console.log(`**Before | After** ${caption}\n![Before and after: ${caption.replace(/[[\]]/g, '')}](https://raw.githubusercontent.com/${REPO}/${BRANCH}/${name}${place ? `#at=${Math.round(place[1])},${Math.round(place[2])}` : ''})`);
  if (!place) console.error('No --at=x,z given: this change can get no pin on the city. Add it if the picture has a place.');
} finally { rmSync(dir, { recursive: true, force: true }); }
