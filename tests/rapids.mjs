// The rapids in Liseberg: the water only falls, between walls, where the ground is cut open; a bike stops at it; the rafts follow the course, and wait out of sight while the park is closed.
// Build first (npm run build). Usage: node tests/rapids.mjs
// run-all: 25 s
import { alongRapids, bankShrubs, isRapids, levelAt, stations } from '../src/bridges/rapids-plan.js';
import { lowRings } from '../src/core/low-water.js';
import { distSqToSegment, flatToXZArray, pointInRing } from '../src/core/geo.js';
import { readLayer } from './lib/sense.mjs';
import { cityPage } from './lib/city-page.mjs';

let failed = 0;
const check = (name, ok, detail = '') => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} (${detail})`); if (!ok) failed++; };
const all = readLayer('water').water.filter(isRapids), course = all.find((w) => w.r), middle = all.find((w) => w.l);
check('the map has its outline and its middle, once each', all.length === 2 && course && middle, all.length);
const line = alongRapids(middle), rings = course.r.map(flatToXZArray), wet = (x, z) => pointInRing(x, z, rings[0]) && !rings.slice(1).some((r) => pointInRing(x, z, r));
check('its middle lies in the water', line.slice(3, -3).every((p) => wet(p.x, p.z)), `${line.length} points`);
check('it only falls', line.every((p, i) => !i || levelAt(p.s) <= levelAt(line[i - 1].s)), `${levelAt(0)} to ${levelAt(line.at(-1).s)} m`);
const where = stations(line, rings), lost = line.slice(3, -3).filter((p) => Math.abs(where(p.x + p.dz, p.z - p.dx).s - p.s) > 2).length; // a metre beside the middle
check('a place in a lane belongs to that lane, not to the one beside it', !lost, `${lost} points astray`);
const RAFT = 1.45; // m, half as wide as it is
const toShore = (x, z) => Math.min(...rings.map((r) => { let d = Infinity; for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) d = Math.min(d, distSqToSegment(x, z, r[j], r[j + 1], r[i], r[i + 1])); return Math.sqrt(d); }));
const tight = Math.min(...line.slice(4, -3).map((p) => toShore(p.x, p.z)));
check('a raft gets round every bend between the walls', tight > RAFT, `${tight.toFixed(2)} m from the middle to the nearest wall`);
const holes = lowRings(all, []), shut = line.slice(3, -3).filter(({ x, z }) => !holes.some(([ring]) => pointInRing(x, z, ring))).length;
check('the ground is cut open all along it', !shut, `${shut} points closed`);
const shrubs = bankShrubs(rings, () => true);
check('no shrub grows in the water', shrubs.length > 100 && !shrubs.some((b) => wet(b.x, b.z)), `${shrubs.filter((b) => wet(b.x, b.z)).length} of ${shrubs.length}`);
let city;
try {
  city = await cityPage({ x: 1690, z: 1478 });
  const r = await city.page.evaluate(async ({ from, to }) => {
    const { ctx, player, land } = window.__game, { scene, THREE } = ctx;
    land(1690, 1478);
    const box = (name) => new THREE.Box3().setFromBufferAttribute(scene.getObjectByName(name).geometry.attributes.position);
    const [water, wall] = [box('rapids-water'), box('rapids-walls')].map((b) => [b.min.y, b.max.y, b.min.x, b.max.x, b.min.z, b.max.z]);
    const mesh = scene.getObjectByName('rapids-rafts'), m = new THREE.Matrix4(), v = new THREE.Vector3();
    const rafts = () => Array.from({ length: mesh.count }, (_, i) => { mesh.getMatrixAt(i, m); v.setFromMatrixPosition(m); return m.elements[15] && m.determinant() ? [v.x, v.z, v.y] : null; });
    const step = (n) => { for (let i = 0; i < n; i++) ctx._update(0.05); };
    ctx.sky.setTime(13); step(5);
    const seen = [rafts()];
    for (let i = 0; i < 6; i++) { step(100); seen.push(rafts()); }
    ctx.sky.setTime(3); step(6000); // five minutes after closing
    const night = rafts().filter(Boolean).length;
    ctx.sky.setTime(13); step(2400);
    const again = rafts().filter(Boolean), apart = Math.min(...again.flatMap((a, i) => again.slice(i + 1).map((b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]))));
    // Straight at the bay from the paving west of it.
    player.spawn(from[0], from[1], Math.atan2(to[0] - from[0], to[1] - from[1]));
    player.autopilot = { throttle: 1, steer: 0 };
    let near = Infinity;
    for (let i = 0; i < 120; i++) { ctx._update(0.05); near = Math.min(near, Math.hypot(player.position.x - to[0], player.position.z - to[1])); }
    player.autopilot = null;
    const last = [player.position.x, player.position.z];
    land(1690, 1478);
    return { water, wall, seen, night, again: again.length, apart, near, last };
  }, { from: [1690, 1478], to: [1690, 1471] });
  const m = (n) => (n ?? NaN).toFixed(2);
  check('walls stand all round the water, higher than it', r.wall[1] > r.water[1] && r.wall[0] < r.water[0] && [2, 4].every((i) => r.wall[i] < r.water[i] + 0.5 && r.wall[i + 1] > r.water[i + 1] - 0.5), `water ${m(r.water[0])} to ${m(r.water[1])} m, walls ${m(r.wall[0])} to ${m(r.wall[1])} m`);
  const out = r.seen.flat().filter((p) => p && where(p[0], p[1]).s > 4 && where(p[0], p[1]).s < line.at(-1).s - 4 && !wet(p[0], p[1])).length, aside = Math.max(...r.seen.flat().filter(Boolean).map((p) => Math.abs(where(p[0], p[1]).off)));
  check('the rafts stay in the course', !out && aside < 0.6, `${out} outside, at most ${m(aside)} m from its middle`);
  const moved = r.seen[0].filter((p, i) => p && r.seen[1][i] && Math.hypot(p[0] - r.seen[1][i][0], p[1] - r.seen[1][i][1]) > 2).length;
  check('and move', moved > 8, `${moved} of ${r.seen[0].length}`);
  check('they are gone when the park is closed, and come back', r.night === 0 && r.again > 5, `${r.night} at night, ${r.again} two minutes after opening`);
  check('and do not stand in each other', r.apart > 2.9, `${m(r.apart)} m between the nearest two`);
  check('a bike stops at the water', !wet(...r.last) && r.near > 0.5 && r.near < 5, `${m(r.near)} m from a point in it`);
  const errors = await city.errors();
  check('no errors', !errors.length, errors.join('\n'));
} catch (e) { console.error(e); failed++; }
await city?.close();
process.exit(failed ? 1 : 0);
