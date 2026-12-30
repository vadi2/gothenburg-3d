// The packed layers the game loads say the same as the JSON in git, after the build (pipeline/pack.py). No browser, a second.
// Usage: npm run build && node tests/packed-layers.mjs
import { existsSync, readFileSync } from 'node:fs';
import { isDeepStrictEqual } from 'node:util';
import { filesAhead } from '../src/core/ahead.js';
import { unpackLayer } from '../src/core/unpack.js';

let bad = 0;
const check = (what, ok, more = '') => { if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}${ok ? '' : ` ${more}`}`); };
const json = (dir, name) => JSON.parse(readFileSync(`${dir}/data/${name}.json`, 'utf8'));
const inOrder = (list) => [...list.filter((i) => !i.new), ...list.filter((i) => i.new).map(({ new: _, ...i }) => i)];

for (const name of ['buildings', 'roads', 'water', 'landuse', 'furniture', 'trees', 'places', 'roofs', 'canopy']) {
  const want = json('public', name), bytes = readFileSync(`dist/data/${name}.bin`);
  for (const key in want) if (Array.isArray(want[key]) && !Array.isArray(want[key][0])) want[key] = inOrder(want[key]);
  if (name === 'places') want.places = want.places.map((p) => p.slice(0, 3)); // the real names stay behind
  const got = await unpackLayer(Uint8Array.from(bytes).buffer);
  if (name === 'buildings') { // the number of floors comes from a file of its own, and only into the .bin
    const floors = JSON.parse(readFileSync(`${process.env.PIPELINE ?? 'pipeline'}/storeys.json`, 'utf8')).length, used = got.buildings.filter((b) => b.f).length;
    check(`${used} houses have their number of floors`, used > floors * 0.8 && used <= floors * 1.01, `of ${floors}: run pipeline/set_floors.py`);
    for (const b of got.buildings) delete b.f;
  }
  const wrong = [...new Set([...Object.keys(want), ...Object.keys(got)])].flatMap((key) => {
    const w = want[key], g = got[key];
    if (!Array.isArray(w) || !Array.isArray(g)) return isDeepStrictEqual({ ...w }, { ...g }) && w && g ? [] : [key];
    return Array.from({ length: Math.max(w.length, g.length) }, (_, i) => (i < w.length && i < g.length && isDeepStrictEqual(w[i], g[i]) ? 0 : `${key}[${i}]`)).filter(Boolean);
  });
  check(`${name}: ${Object.values(want).map((v) => v.length ?? Object.keys(v).length).join(' + ')} items`, !wrong.length, `differs at ${wrong.slice(0, 5)}`);
  // Git merges it only so. A flat list of points has a line for each point.
  const lines = readFileSync(`public/data/${name}.json`, 'utf8').split('\n').length, items = Object.values(want).flatMap((v) => (Array.isArray(v) ? [v.length] : Object.values(v).map((p) => p.length / 2))).reduce((a, b) => a + b, 0);
  check(`${name}.json has a line for each item`, lines > items, `(${lines} lines, ${items} items): run python3 -I pipeline/pack.py public/data`);
  if (name !== 'places') check(`${name}.json in the build has the same order`, isDeepStrictEqual(json('dist', name), want));
}

// Two pull requests that change the same house, and a merge that keeps both.
const seen = new Map(), twice = [...json('public', 'buildings').buildings, ...json('dist', 'far-houses').buildings].filter((b) => { const k = String(b.r); return seen.has(k) || !seen.set(k, 1); });
check('no house is there twice, nor in two lists of pipeline/far_layers.py', !twice.length, twice.slice(0, 5).map((b) => b.r[0].slice(0, 2)).join('; '));
// What the game fetches before anybody asks for it
const missing = filesAhead('standard').filter((file) => !existsSync(`dist/${file}`)); // all of them: Cinematic fetches fewer
check('every file in src/core/ahead.js is in the build', !missing.length, missing.join(', '));
process.exit(bad ? 1 : 0);
