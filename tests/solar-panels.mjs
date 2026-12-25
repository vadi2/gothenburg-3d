// Solar panels read off the aerial photo (src/buildings/panels.js, districts/solar-west.js): every line of the list still finds its house, and
// a field lies on one slope. Without a browser, in a second.
// Usage: node tests/solar-panels.mjs
import { readFileSync } from 'node:fs';
import { gabledRoof, houseFrame } from '../src/buildings/gables.js';
import { solarFields } from '../src/buildings/panels.js';
import { roofAt, roofPlanes } from '../src/buildings/roofs.js';
import { orient, signedArea } from '../src/buildings/shapes.js';
import { boxMiddle } from '../src/buildings/districts/settle.js';
import { PANELS, settle } from '../src/buildings/districts/solar-west.js';

let bad = 0;
const check = (ok, what) => { if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`); };
const near = (a, b) => Math.abs(a - b) < 0.01;

const HOUSE = [0, 0, 10, 0, 10, 8, 0, 8], box = houseFrame(HOUSE); // its long side runs east, so R is east and U north
const areas = (text, roof) => solarFields(HOUSE, text, roof).map((f) => signedArea(f.ring));
const gabled = { box, planes: roofPlanes('gabled', box, 3) };
check(near(areas('-3:3,-3:-1', gabled)[0], 12), 'a field on one slope of a plain ridge stays whole');
const [cut] = solarFields(HOUSE, '-3:3,-3:1', gabled), corners = cut?.ring.flatMap((x, i, r) => (i % 2 ? [] : [[x, r[i + 1]]]));
check(corners?.every(([, y]) => y < 4), 'one that runs over the ridge ends below it');
check(corners?.every(([x, y]) => near(roofAt([cut.plane], x, y), roofAt(gabled.planes, x, y))), 'and lies on the roof');
check(near(areas('3:9,-3:-1', gabled)[0], 4), 'nothing hangs out past the wall');
const turned = gabledRoof(HOUSE, 'V', 0.6, 'gabled', 5);
check(near(areas('-4:-1,-3:3', turned)[0], 18), 'a field left of a turned ridge stays whole');
check(solarFields(HOUSE, '-3:3,-3:-1', { kind: 'flat' }).length === 0, 'none on a flat roof');

const { buildings } = JSON.parse(readFileSync('public/data/buildings.json', 'utf8'));
settle(buildings);
const found = buildings.filter((b) => b.solar), at = (b) => boxMiddle(b.r[0]).map(Math.round).join();
const lost = PANELS.filter(([x, z]) => !found.some((b) => at(b) === `${x},${z}`));
check(!lost.length && found.length === PANELS.length, `${found.length} houses for ${PANELS.length} lines${lost.length ? `, none at ${lost.map(([x, z]) => `${x},${z}`).join(' ')}` : ''}`);
const off = PANELS.flatMap(([x, z, text]) => {
  const b = found.find((o) => at(o) === `${x},${z}`), frame = b && houseFrame(orient(b.r[0], true));
  return !frame || text.split(' ').every((f) => { const [u0, u1, v0, v1] = f.split(/[:,]/).map(Number); return u0 < u1 && v0 < v1 && Math.max(-u0, u1) < frame.hl + 0.1 && Math.max(-v0, v1) < frame.hw + 0.1; }) ? [] : [`${x},${z}`];
});
check(!off.length, `every field lies within its house ${off.join(' ')}`);
process.exit(bad ? 1 : 0);
