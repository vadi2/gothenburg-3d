// Hipped roofs over every outline on the map (src/buildings/hip-roof.js): without a browser, in a few seconds.
// Usage: node tests/hip-roofs.mjs
// run-all: 5 s
import { readFileSync } from 'node:fs';
import { hipRoof } from '../src/buildings/hip-roof.js';
import { inside, isConvex, orient, orientedBox, signedArea } from '../src/buildings/shapes.js';

const DECKS = 110; // 97 on 24 December, most of them wider than a ridge may be
let bad = 0;
const check = (ok, what) => { if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`); };

// name: outline, slopes, metres from a wall to the highest ridge
const SHAPES = {
  'a square tent': [[[0, 0, 10, 0, 10, 10, 0, 10]], 4, 5],
  'a long house': [[[0, 0, 30, 0, 30, 10, 0, 10]], 4, 5],
  'a corner house': [[[0, 0, 30, 0, 30, 10, 10, 10, 10, 40, 0, 40]], 6, 5],
  'three wings': [[[0, 0, 40, 0, 40, 10, 25, 10, 25, 30, 15, 30, 15, 10, 0, 10]], 8, 5],
  'a closed block round its yard': [[[0, 0, 40, 0, 40, 40, 0, 40], [10, 10, 10, 30, 30, 30, 30, 10]], 8, 5],
};
for (const [name, [rings, slopes, depth]] of Object.entries(SHAPES)) {
  const roof = hipRoof(rings);
  check(roof?.faces.length === slopes && Math.abs(roof.depth - depth) < 0.01, `${name}: ${roof?.faces.length} slopes, ridge ${roof?.depth.toFixed(2)} m from the wall`);
}
check(hipRoof(SHAPES['a long house'][0], 4) === null, 'a house wider than allowed gets none');

const { buildings } = JSON.parse(readFileSync('public/data/buildings.json', 'utf8'));
let asked = 0, none = 0, holes = 0, bent = 0;
for (const b of buildings) {
  const rings = b.r.map((r, i) => orient(r, i === 0)), area = rings.reduce((s, r) => s + signedArea(r), 0);
  if (area < 60 || area > 6000) continue;
  asked++;
  const roof = hipRoof(rings);
  if (!roof) { none++; continue; }
  const flat = roof.faces.map((f) => f.filter((_, i) => i % 3 < 2));
  roof.faces.forEach((f, i) => {
    const [dx, dy] = roof.u[i];
    let off = 0;
    for (let v = 0, n = f.length; v < n; v += 3) {
      off = Math.max(off, Math.abs((f[v + 1] - f[1]) * dx - (f[v] - f[0]) * dy - (f[v + 2] - f[2]))); // every point as high as it is far from the wall
    }
    if (off > 0.15) bent++;
  });
  // Points inside the house lie under exactly one slope; one in forty may fall on a ridge.
  const [o] = rings, at = (k) => { let n = 0; for (const r of rings) n += inside(r, ...k) ? 1 : 0; return n === 1; };
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity, wrong = 0, points = 0;
  for (let v = 0; v < o.length; v += 2) { x0 = Math.min(x0, o[v]); x1 = Math.max(x1, o[v]); y0 = Math.min(y0, o[v + 1]); y1 = Math.max(y1, o[v + 1]); }
  for (let q = 1; q <= 40; q++) {
    const p = [x0 + (x1 - x0) * ((q * 0.754878) % 1), y0 + (y1 - y0) * ((q * 0.569840) % 1)];
    if (!at(p)) continue;
    points++;
    if (flat.reduce((n, f) => n + (inside(f, ...p) ? 1 : 0), 0) !== 1) wrong++;
  }
  if (points && wrong > 1) holes++;
}
check(asked > 10000, `${asked} houses tried`);
check(none <= 11, `${none} outlines too crooked (at most 11)`);
check(!holes, `${holes} roofs with a hole or an overlap`);
check(bent <= 10, `${bent} slopes that are not flat (at most 10)`);

// The roofs as the game builds them: how many of these houses still get a flat deck, too wide or too crooked.
globalThis.location ??= { search: '', href: 'http://localhost/' };
const THREE = await import('three'), { settleHeights } = await import('../src/buildings/classify.js'), { extruder } = await import('../src/buildings/extrude.js'), { LOOKS } = await import('../src/buildings/suburbs.js');
settleHeights({ stats: {} }, buildings);
const { stats } = extruder.build({ THREE, heightAt: () => 0, stats: {} }, buildings, new Map(), []);
// A block round its yard has one hipped roof; cut into its houses, each has a piece that runs on over the next one (`joined` in suburbs.js). Both slope up to a ridge.
// Or a house has ridges and gables, though its outline has an inner corner (`gables` in the data, `wings` in a look, or one ridge over all of it).
// As shares of the houses whose outline and data ask for one, not as a count: a count falls whenever a house gets its real roof from an aerial photo, and turned `main` red with no roof lost.
// The two classes follow planRoof only roughly (some 250 roofs are counted in the other one), so each has slack, and the third share, of both together, has little.
const share = (n, of, least, what) => check(of > 1000 && n / of >= least / 100, `${n} of ${of} ${what}: ${((100 * n) / of).toFixed(1)}% (at least ${least}%)`);
let bentHouses = 0, cornered = 0;
for (const b of buildings) {
  const look = LOOKS[b.look], known = b.rs ?? look?.roof, rings = b.r.map((r, i) => orient(r, i === 0)), area = rings.reduce((s, r) => s + signedArea(r), 0);
  if (known === 'flat' || (!known && b.ro === 'flat') || look?.skirt || look?.set || look?.planted || area < 60 || area > 6000) continue;
  const box = orientedBox(rings[0]), bentBelow = look?.pitch ? 0.5 : known ? 0.72 : 0.84; // the part of its box that the house fills, for planRoof
  const bentPlan = rings.length > 1 || look?.bend || box.hw > 13 || area / (4 * box.hl * box.hw) < bentBelow;
  if (bentPlan && !b.gables && !look?.wings) bentHouses++;
  else if (!isConvex(rings[0])) cornered++;
}
share(stats.hippedRoofs + stats.joinedRoofs, bentHouses, 90, 'bent houses slope up to a ridge from their walls');
share(stats.wingedRoofs, cornered, 98, 'houses with an inner corner have ridges and gables');
share(stats.hippedRoofs + stats.joinedRoofs + stats.wingedRoofs, bentHouses + cornered, 96.5, 'houses of both kinds have a sloping roof');
check(stats.joinedRoofs > 299, `${stats.joinedRoofs} of them run on over the next house (at least 299)`); // a block that is cut must not hide that these get lost
check(stats.roofsWithDeck <= DECKS, `${stats.roofsWithDeck} with a sloping foot round a flat deck (at most ${DECKS})`);
process.exit(bad ? 1 : 0);
