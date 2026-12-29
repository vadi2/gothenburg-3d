// Counts houses with an impossible height, as the game settles them: without a browser, in a second.
// Usage: npm run build && node tests/heights.mjs        The limits are what is left today and some room; a fix lowers them.
// run-all: 1 s
import { readFileSync } from 'node:fs';
import { settleHeights, storeys } from '../src/buildings/classify.js';
import { unpackLayer } from '../src/core/unpack.js';
import { LOOKS } from '../src/buildings/suburbs.js';
import { surveyed } from './lib/survey-area.js';

const { buildings } = await unpackLayer(Uint8Array.from(readFileSync('dist/data/buildings.bin')).buffer); // with the floors, which are not in the JSON
settleHeights({ stats: {} }, buildings);

const OUTBUILDING = new Set(['garage', 'garages', 'shed', 'carport', 'hut', 'allotment_house']);
const HOME = new Set(['detached', 'house', 'semidetached_house', 'terrace']);
const RULES = {
  // Two limits, see docs/reference/heights.md. The first only goes down. The second may go up by the number of real houses with a guessed height that take the place of boxes of outskirts.js,
  // in the same pull request as they, which says so (issue #1911).
  'still on a guess, where the city has been surveyed': { limit: 3950, is: (b) => b.g && !b.e && surveyed(...middle(b.r[0])) },
  'still on a guess, beyond the survey': { limit: 2950, is: (b) => b.g && !b.e && !surveyed(...middle(b.r[0])) },
  'a garage or shed over 7 m': { limit: 30, is: (b, h) => OUTBUILDING.has(b.c) && h > 7 },
  'a one-family house over 14 m': { limit: 20, is: (b, h) => HOME.has(b.c) && h > 14 },
  'more than four times as high as it is wide, over 12 m': { limit: 35, is: (b, h, area) => h > 12 && h > 4 * Math.sqrt(area) },
  'flats lower than a door': { limit: 40, is: (b, h, area) => b.c === 'apartments' && area > 100 && h < 2.3 },
  'the data without its roofs (run pipeline/set_roofs.py)': { limit: 0, is: (b) => b === buildings[0] && !(buildings.some((o) => o.ro) && buildings.some((o) => o.rx)) },
  'the data without its floors (run pipeline/set_floors.py)': { limit: 0, is: (b) => b === buildings[0] && !(buildings.some((o) => o.f > 0) && buildings.some((o) => o.f < 0)) },
  'a floor under 2.4 or over 6.5 m': { limit: 0, is: (b, h) => b.f && b.e === b.h && (b.f > 0 || !b.look) && !(floor(b, h) >= 2.4 && floor(b, h) <= 6.5) },
  'over 30 m on a guess': { limit: 0, is: (b, h) => b.g && !b.e && !b.look && h > 30 },
};
const middle = (r) => [0, 1].map((o) => ((o ? -1 : 1) * r.reduce((sum, v, i) => (i % 2 === o ? sum + v : sum), 0)) / (r.length * 5)); // x, z in m
const floor = (b, h, above = LOOKS[b.look]?.set?.[0] ?? 0) => (h - above) / storeys(b, h - above, null, b.look, above); // as drawn: the top one may stand set back
const area = (r) => { let a = 0; for (let i = 0; i < r.length; i += 2) { const k = (i + 2) % r.length; a += r[i] * r[k + 1] - r[k] * r[i + 1]; } return Math.abs(a) / 200; };

let bad = 0;
for (const [name, { limit, is }] of Object.entries(RULES)) {
  const found = buildings.filter((b) => !b.mh && is(b, b.h / 10, area(b.r[0])));
  const ok = found.length <= limit;
  if (!ok) bad++;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}: ${found.length} (at most ${limit})`);
  if (!ok || process.argv.includes('--list')) for (const b of found.slice(0, 25)) console.log(`       ${b.r[0][0] / 10},${-b.r[0][1] / 10}  ${b.c ?? '-'} ${b.n ?? ''} ${b.h / 10} m, ${Math.round(area(b.r[0]))} m2${b.e ? ', measured' : ''}`);
}
process.exit(bad ? 1 : 0);
