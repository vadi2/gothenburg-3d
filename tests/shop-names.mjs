// Names over the shops are invented: none is the name of a real place in the map's data, and none stands in the lists twice. Without a browser.
// Usage: node tests/shop-names.mjs
// run-all: 1 s
import { readFileSync } from 'node:fs';
import { TYPES } from '../src/features/shops/catalog.js';

const plain = (name) => name.toLowerCase().replace(/&/g, ' och ').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const { places } = JSON.parse(readFileSync(new URL('../public/data/places.json', import.meta.url), 'utf8'));
const real = new Set(places.map((p) => plain(p[3] ?? ''))), names = Object.entries(TYPES).flatMap(([type, t]) => t.names.map((name) => ({ type, name })));

let failed = 0;
const check = (what, bad) => { console.log(`${bad.length ? 'FAIL' : 'ok  '} ${what}${bad.length ? `: ${bad.join('; ')}` : ''}`); if (bad.length) failed++; };
check(`${names.length} names, none of a real place among ${real.size}`, names.filter(({ name }) => real.has(plain(name))).map(({ type, name }) => `${type} "${name}"`));
check('no name twice', names.filter(({ name }, i) => names.findIndex((o) => plain(o.name) === plain(name)) !== i).map(({ type, name }) => `${type} "${name}"`));
check('every trade has at least three names, for neighbours', Object.entries(TYPES).filter(([, t]) => t.names.length < 3).map(([type]) => type));
process.exit(failed ? 1 : 0);
