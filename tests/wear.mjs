// Wear is the exception: about one house in ten has stained walls, none where people know the streets, and no estate as a whole. Without a browser.
// Usage: node tests/wear.mjs
// run-all: 20 s
import { settleHeights } from '../src/buildings/classify.js';
import { INDUSTRY, isWorn, WALL } from '../src/buildings/styles.js';
import { LOOKS } from '../src/buildings/suburbs.js';
import { readLayer } from './lib/sense.mjs';

const HOUSES = 40000;            // that there must be at least
const SOME = 0.05, MOST = 0.15;  // share of all houses that look worn, as the owner wants it
const KNOWN = 1900;            // m round Gustaf Adolfs torg where no house does, but for works
const ESTATE = 7, HALF = 0.6;    // houses of one look that count as an estate, and the share of them that may be worn

globalThis.location ??= { search: '', href: 'http://localhost/' };
const THREE = await import('three'), { extruder } = await import('../src/buildings/extrude.js');
const { buildings } = readLayer('buildings');
settleHeights({ stats: {} }, buildings);
const { walls } = extruder.build({ THREE, heightAt: () => 0, stats: {} }, buildings, new Map(), []);

const wrong = [], all = [0, 0], looks = new Map();
buildings.forEach((b, i) => {
  const [, eaves, style, seed, floors] = walls.subarray(i * WALL);
  if (!floors || !eaves) return; // none is built
  const counts = [all];
  if (LOOKS[b.look]) { if (!looks.has(b.look)) looks.set(b.look, [0, 0]); counts.push(looks.get(b.look)); }
  const worn = isWorn(seed);
  if (worn && (style & 15) !== INDUSTRY && Math.hypot(b.r[0][0], b.r[0][1]) / 10 < KNOWN) wrong.push(`(${Math.round(b.r[0][0] / 10)}, ${Math.round(-b.r[0][1] / 10)}) ${b.look ?? ''}`);
  for (const c of counts) { c[0] += worn; c[1]++; }
});

let failed = 0;
const check = (ok, text) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${text}`); if (!ok) failed++; };
const share = ([n, of]) => n / of, percent = (c) => `${(100 * share(c)).toFixed(1)} %`;
check(all[1] >= HOUSES, `${all[1]} houses (at least ${HOUSES})`);
check(share(all) > SOME && share(all) < MOST, `${percent(all)} of them look worn (${100 * SOME} to ${100 * MOST} %)`);
check(!wrong.length, `${wrong.length} worn houses within ${KNOWN} m of the middle, works aside: give their look another \`seed\` ${wrong.join(', ')}`);
const spoilt = [...looks].filter(([, c]) => c[1] >= ESTATE && share(c) > HALF).map(([name, c]) => `${name} (${percent(c)} of ${c[1]})`);
check(!spoilt.length, `${spoilt.length} estates where most houses are worn: give their look another \`seed\` ${spoilt.join(', ')}`);
process.exit(failed ? 1 : 0);
