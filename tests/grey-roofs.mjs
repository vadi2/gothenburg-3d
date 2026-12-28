// A roof of grey sheet stays grey. The paint gives sheet with a breath of green the brown streaks of copper that has not turned green yet (src/buildings/facade-shader.js), and on grey that looks like camouflage.
// Without a browser: every house is built alone, and the colours of its sheet are read back. If this fails: give the colour as much blue as green, '#7f8a82' -> '#7f8a8a', or a few steps more
// red, '#858a82': the paint takes it for grey then, and nobody sees the difference. Is it copper in the photo? Then make it greener, or name its look in COPPER.
// Usage: node tests/grey-roofs.mjs
// run-all: 40 s
import { readFileSync } from 'node:fs';
import { near } from './lib/near.mjs';
import { readLayer } from './lib/sense.mjs';
import { settleHeights } from '../src/buildings/classify.js';
import { colourRoofs } from '../src/buildings/roof-colours.js';
import { boxMiddle } from '../src/buildings/districts/settle.js';
import { ROOF_METAL } from '../src/buildings/styles.js';

const GREY = 14; // between the strongest and the weakest of red, green and blue, 0 to 255: nearly all greys had 5 to 14 on 27 December. Four pale or greenish paints up to 17 were repaired too and are not caught here: the copper that the builder makes of the photo's colours starts at 15
const SMALL = 20; // m2: a hood or the top of a bay
const COPPER = ['ltYellow', 'ltSheetGrey', 'schoolTiledSun', 'schoolTiledSunSouth', 'schoolTiledSunNorth', 'njTopsCorner', 'njEntitanTops']; // looked at in the photo of 2025: greenish copper, patched and streaked
// Team A's, grey or painted, not repaired yet. Nothing is added here: a look that is repaired comes out.
const LEFT = ['sheetHall', 'brickHall', 'yardMansard', 'hangmattan', 'hoppetFront', 'hoppetEast', 'hoppetSouth', 'hoppetWest', 'hoppetYard', 'sagangenFront', 'sagangenSouth', 'sagangenEast', 'sagangenWest', 'sagangenYard', 'vasaCollege', 'bakery',
  'hedasGreenRoof', 'hedasPaleRoof', 'kabelgatanNorth', 'vikSchool', 'jakobsdal1937x1417', 'molinGrey', 'fgCream', 'slottGreyBoards', 'kungsRound', 'klippanLawn', 'ordnanceCorner'];
const PLAIN = 34; // houses without a look, whose colour the builder makes of the photo's (`faint` in extrude.js)

globalThis.location ??= { search: '', href: 'http://localhost/' };
const THREE = await import('three'), { extruder } = await import('../src/buildings/extrude.js');
let bad = 0;
const check = (ok, text) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${text}`); if (!ok) bad++; };

const rule = /base\.g > base\.r \* ([\d.]+) && base\.g > base\.b/.exec(readFileSync('src/buildings/facade-shader.js', 'utf8')), more = Number(rule?.[1]);
check(more > 1, `the paint takes sheet for copper when its green is ${more} times its red, and above its blue`);

const { buildings } = readLayer('buildings'), far = readLayer('far-houses').buildings;
colourRoofs(buildings, readLayer('roofs'));
for (const b of far) b.rc = b.k; // as eastern-estates.js does
const all = [buildings, far].flatMap((list) => { settleHeights({ stats: {} }, list); return list; });

const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), colour = new THREE.Color();
/** m2 of sheet on a house that is grey and gets streaks, by colour. */
function streaked(house) {
  const found = new Map();
  for (const { position, color, aFac, index } of extruder.build({ THREE, heightAt: () => 0, stats: {} }, [house], new Map(), []).tiles) for (let i = 0; i < index.length; i += 3) {
    const k = index[i], [r, g, bl] = color.subarray(k * 4, k * 4 + 3);
    if ((aFac[k * 4] & 15) !== ROOF_METAL || g <= r * more || g <= bl) continue;
    const hex = `#${colour.setRGB(r / 255, g / 255, bl / 255).getHexString()}`, seen = [1, 3, 5].map((n) => parseInt(hex.slice(n, n + 2), 16));
    if (Math.max(...seen) - Math.min(...seen) > GREY) continue;
    a.fromArray(position, k * 3); b.fromArray(position, index[i + 1] * 3).sub(a); c.fromArray(position, index[i + 2] * 3).sub(a);
    found.set(hex, (found.get(hex) ?? 0) + b.cross(c).length() / 2);
  }
  return [...found].filter(([, m2]) => m2 >= SMALL);
}
const { warn } = console;
console.warn = () => {}; // what the builder says about a house belongs to other tests
const wrong = all.flatMap((house) => streaked(house).map(([hex, m2]) => ({ look: house.look, at: boxMiddle(house.r[0]).map(Math.round), hex, m2 })));
console.warn = warn;
const line = ({ look, at, hex, m2 }) => `\n       ${at} ${look ?? 'no look'} ${hex} ${m2.toFixed(0)} m2`;
const fresh = wrong.filter(({ look }) => look && !COPPER.includes(look) && !LEFT.includes(look)), plain = wrong.filter(({ look }) => !look);
check(all.length > 70000, `${all.length} houses built`);
check(!fresh.length, `grey sheet that is painted as copper, on houses with a look of their own: ${fresh.length}${fresh.map(line).join('')}`);
check(plain.length <= PLAIN, `and on others: ${plain.length} (limit ${PLAIN})${plain.map(line).join('')}`);
near('grey roofs painted as copper, on houses without a look', plain.length, PLAIN);
const done = [...COPPER, ...LEFT].filter((look) => !wrong.some((o) => o.look === look));
if (done.length) console.log(`     repaired, take out of the lists above: ${done.join(', ')}`); // no fault: two pull requests may meet here
process.exit(bad ? 1 : 0);
