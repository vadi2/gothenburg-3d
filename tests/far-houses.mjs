// The houses beyond the height grid of the city (public/data/far-houses.json): without a browser, in a second or two.
// Usage: node tests/far-houses.mjs
import { readFileSync } from 'node:fs';
import * as THREE from 'three';

globalThis.location = { search: '' }; // passages.js reads the address
const { settleHeights } = await import('../src/buildings/classify.js');
const { extruder } = await import('../src/buildings/extrude.js');
const { HOUSES } = await import('../src/buildings/districts/eastern-estates.js');
const { boxMiddle } = await import('../src/buildings/districts/settle.js');

let bad = 0;
const check = (ok, what) => { if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`); };
const read = (name) => JSON.parse(readFileSync(`public/data/${name}.json`, 'utf8')).buildings;
const houses = read('far-houses'), near = ([x, z], [u, v]) => Math.hypot(x - u, z - v) < 2;

const middles = houses.map((b) => boxMiddle(b.r[0]));
const lost = HOUSES.filter((h) => !middles.some((m) => near(m, h)));
check(!lost.length, `each of the ${HOUSES.length} houses with a look of its own is there${lost.map((h) => ` ${h[0]},${h[1]}`)}`);
const city = read('buildings').map((b) => boxMiddle(b.r[0])).filter(([x]) => x > 3600);
const twice = middles.filter((m) => city.some((c) => near(m, c)));
check(!twice.length, `none of them stands in buildings.json as well${twice.map((m) => ` ${m}`)}`);
const odd = houses.filter((b) => !(b.h >= 18 && b.h < 420));
check(!odd.length, `${houses.length} houses from 1.8 to 42 m high${odd.map((b) => ` ${boxMiddle(b.r[0])}: ${b.h}`)}`);

settleHeights({ stats: {} }, houses);
const wrong = HOUSES.filter((h) => h[4] && houses.find((b) => near(boxMiddle(b.r[0]), h))?.h !== h[3]);
check(!wrong.length && HOUSES.some((h) => h[4]), `heights set by hand are kept${wrong.map((h) => ` ${h[0]},${h[1]}`)}`);
const { tiles, stacks } = extruder.build({ THREE, heightAt: () => 0 }, houses, new Map());
check(tiles.length > 5 && tiles.every((t) => t.position.every(Number.isFinite)), `${tiles.length} pieces of walls and roofs, every corner somewhere`);
check(stacks.length > 1000, 'balconies on the long houses');
process.exit(bad ? 1 : 0);
