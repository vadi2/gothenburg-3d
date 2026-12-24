// The packed layers the game loads say the same as the JSON in git, after the build (pipeline/pack.py). No browser, a second.
// Usage: npm run build && node tests/packed-layers.mjs
import { readFileSync } from 'node:fs';
import { isDeepStrictEqual } from 'node:util';
import { unpackLayer } from '../src/core/unpack.js';

let bad = 0;
const check = (what, ok, more = '') => { if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}${ok ? '' : ` ${more}`}`); };
const json = (dir, name) => JSON.parse(readFileSync(`${dir}/data/${name}.json`, 'utf8'));
const inOrder = (list) => [...list.filter((i) => !i.new), ...list.filter((i) => i.new).map(({ new: _, ...i }) => i)];

for (const name of ['buildings', 'roads', 'water', 'landuse', 'furniture', 'trees', 'places', 'roofs']) {
  const want = json('public', name), bytes = readFileSync(`dist/data/${name}.bin`);
  for (const key in want) if (Array.isArray(want[key]) && !Array.isArray(want[key][0])) want[key] = inOrder(want[key]);
  if (name === 'places') want.places = want.places.map((p) => p.slice(0, 3)); // the real names stay behind
  const got = await unpackLayer(Uint8Array.from(bytes).buffer);
  const wrong = Object.keys(want).flatMap((key) => (Array.isArray(want[key]) ? want[key].map((v, i) => (isDeepStrictEqual(v, got[key][i]) ? 0 : `${key}[${i}]`)) : [isDeepStrictEqual({ ...want[key] }, { ...got[key] }) ? 0 : key])).filter(Boolean);
  check(`${name}: ${Object.values(want).map((v) => v.length ?? Object.keys(v).length).join(' + ')} items`, !wrong.length, `differs at ${wrong.slice(0, 5)}`);
  if (name === 'buildings') check('buildings.json in the build has the same order', isDeepStrictEqual(json('dist', name), want));
}

// Two pull requests that change the same house, and a merge that keeps both.
const seen = new Map(), twice = json('public', 'buildings').buildings.filter((b) => { const k = String(b.r); return seen.has(k) || !seen.set(k, 1); });
check('no house is there twice', !twice.length, twice.slice(0, 5).map((b) => b.r[0].slice(0, 2)).join('; '));
process.exit(bad ? 1 : 0);
