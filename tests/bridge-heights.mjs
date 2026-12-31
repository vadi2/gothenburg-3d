// Road bridges on land run straight from bank to bank, where the ground is as high as they are, instead of following the valley below.
// Works out heights the way the build does (src/bridges/raised.js, plan.js). Needs no browser.
// run-all: 9 s
import { readFileSync } from 'node:fs';
import { cutRailBridges, findRaised, widthOf } from '../src/bridges/raised.js';
import { feet, isJetty, leans, openPlan, packPlan } from '../src/bridges/plan.js';
import { crossesStreet, streetsBeside } from '../src/bridges/streets-beside.js';
import { endWalls, isSolid, onGround, roomFor } from '../src/bridges/passages.js';
import { CELL, overHoles } from '../src/bridges/holes.js';
import { DOOR, DOORS, doorBlocks, isUpstairs } from '../src/bridges/indoors.js';
import { openBends, openWedges } from '../src/bridges/wedges.js';
import { besideRoads } from '../src/bridges/beside-road.js';
import { levelAsphalt } from '../src/bridges/level-asphalt.js';
import { bendRails, trackEnds } from '../src/core/rail-curve.js';
import { noRailAt } from '../src/bridges/clear-rails.js';
import { taperDecks } from '../src/bridges/tapers.js';
import { loosePanels } from '../src/bridges/loose-rails.js';
import { tiltDecks } from '../src/bridges/tilt.js';
import { isLattice } from '../src/bridges/lattice-place.js';
import { isStone } from '../src/bridges/stone-place.js';
import { buildShore } from '../src/bridges/shore.js';
import { terrainField } from '../src/core/terrain-mesh.js';
import { inflate } from '../src/core/unpack.js';
import { distSqToSegment, pointInRing } from '../src/core/geo.js';
import { roadWidth } from '../src/core/road-width.js';
import { LEGS, isLisebergBridge, out, world } from '../src/landmarks/liseberg-bridge-plan.js';
import { Grid } from '../src/core/spatial.js';
import { readLayer } from './lib/sense.mjs';
import { streetY, thingY } from '../src/core/street-height.js';

/** Square of the distance from (x, z), m, to the line p of the map, which is in dm. */
const distSqToLine = (x, z, p) => { let d = Infinity; for (let i = 2; i < p.length; i += 2) d = Math.min(d, distSqToSegment(x, z, p[i - 2] / 10, -p[i - 1] / 10, p[i] / 10, -p[i + 1] / 10)); return d; };

const STEPS = 15; // 5 now, of 21 to 59 cm
const ROADWAY_STEPS = 180; // 148 now, 379 before
const WALKS = new Set(['footway', 'path', 'pedestrian', 'steps', 'bridleway', 'track', 'cycleway']);
let failed = 0;
const check = (name, ok, detail) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} (${detail})`); if (!ok) failed++; };

// ---------- Made-up places.
const line = (t, c, p, more) => ({ t, c, p: p.map((v) => v * 10), ...more }), road = (p, more) => line('road', 'primary', p, more);
/** The decks that these streets get. ground(x): its height; water: those of them that are bridges over water. */
function decksOf(segments, ground, water = []) {
  const boxes = segments.flatMap(({ p }) => {
    const x = p.filter((_, i) => i % 2 === 0).map((v) => v / 10), z = p.filter((_, i) => i % 2).map((v) => -v / 10);
    return [Math.min(...x), Math.min(...z), Math.max(...x), Math.max(...z)];
  });
  return findRaised({ segments, boxes, ground, owned: new Set(water), fixed: new Map(), bridges: [], viaducts: new Set(), carryOn() {} }).decks;
}
/** The deck over a valley 200 m wide, with banks at 10 m, and a road across it at x = 50 that lies `floor` high. */
function valley(bridges, floor = 0, more = [], water = []) {
  const segments = [road([-200, 0, 0, 0]), ...bridges.map((p) => road(p, { br: 1, lv: 2 })), road([200, 0, 400, 0]), road([50, -100, 50, 100]), ...more];
  return decksOf(segments, (x) => (x <= 0 || x >= 200 ? 10 : floor), water).filter((d) => d.s.c === 'primary').flatMap((d) => d.pts).filter((p) => p.x >= 0 && p.x <= 200);
}
for (const [name, bridges] of [['in one piece', [[0, 0, 200, 0]]], ['in two pieces that meet in the air', [[0, 0, 100, 0], [100, 0, 200, 0]]]]) {
  const y = valley(bridges).map((p) => p.y);
  check(`level across a valley, ${name}`, y.length > 10 && y.every((v) => Math.abs(v - 10) < 0.1), `${y.length} places, ${Math.min(...y).toFixed(1)} to ${Math.max(...y).toFixed(1)} m, banks at 10 m`);
}
const over = valley([[0, 0, 200, 0]], 7).filter((p) => Math.abs(p.x - 50) < 4).map((p) => p.y - 7);
check('raised where the line from bank to bank is too low over a road', over.length > 0 && Math.min(...over) > 4.4, `${Math.min(...over).toFixed(1)} m of room`);
{ // The height of a bridge over water isn't known yet when this one is planned.
  const cycles = line('road', 'cycleway', [150, -100, 150, 100], { br: 1, lv: 1 }), y = valley([[0, 0, 100, 0], [100, 0, 200, 0]], 0, [cycles], [cycles]).filter((p) => p.x > 110 && p.x < 190).map((p) => p.y);
  check('not from bank to bank over a bridge whose height is not known', y.every((v) => v < 9), y.length ? `${Math.max(...y).toFixed(1)} m` : 'no deck');
}
// The lower of two bridges climbs over a street of its own. Tram tracks hold the ends of the upper one down, so that it can't climb as well.
// uppers: the level of its two pieces. A piece on level 1 has its turn before the lower bridge is up.
for (const uppers of [[2, 2], [1, 2]]) {
  const tram = (x) => line('rail', 'tram', [x, -100, x, 100]);
  const upper = uppers.map((lv, i) => road([[0, 0, 8, 0], [8, 0, 30, 0]][i], { br: 1, lv, id: 'upper' })), lower = line('road', 'secondary', [15, -30, 15, 40], { br: 1, lv: 1, id: 'lower' });
  const decks = decksOf([road([-200, 0, -6, 0, 0, 0]), ...upper, road([30, 0, 36, 0, 230, 0]), road([15, -200, 15, -30]), lower, road([15, 40, 15, 200]), road([5, 15, 25, 15]), tram(-6), tram(36)],
    (x) => (x <= 0 || x >= 30 ? 6 : 0));
  const at = (id) => decks.filter((d) => d.s.id === id).flatMap((d) => d.pts).reduce((a, p) => (Math.hypot(p.x - 15, p.z) < Math.hypot((a?.x ?? 99) - 15, a?.z ?? 99) ? p : a), null)?.y;
  check(`no upper bridge without room over the lower one, pieces on levels ${uppers.join(' and ')}`, at('lower') > 4 && (at('upper') === undefined || at('upper') - at('lower') > 4.4), `lower ${at('lower')?.toFixed(1)} m, upper ${at('upper')?.toFixed(1) ?? 'none'}`);
}

{ // Two carriageways that run into each other, one 6.5 m high, the other 5 m, which begins on the ground 60 m before.
  const deck = (z, y, c = 'primary') => ({ s: { c }, hw: 4, land: true, rail: false, pts: Array.from({ length: 41 }, (_, i) => ({ x: i * 5, z: z(i * 5), y: y(i * 5), h: y(i * 5), base: 0, s: i * 5, keep: i === 0 || i === 40 })) });
  const high = deck(() => 0, () => 6.5), low = deck((x) => Math.max(6, 26 - x / 3), (x) => Math.min(5, x / 12)), over = deck(() => 6, () => 10.9), all = (decks) => { levelAsphalt(decks, () => true, (p) => p.x === 0); return low.pts.map((p) => p.y); };
  const under = all([high, low, { ...over, hw: 1, rail: true, pts: over.pts.filter((p) => p.x > 150) }]);
  check('a roadway is as high as the one that it runs into', Math.abs(under[24] - 6.5) < 0.1 && under[0] === 0, `${under[24].toFixed(2)} m beside one of 6.5 m, ${under[0].toFixed(2)} m at its start`);
  check('it comes up gently, and leaves room under a railway', under.every((y, i) => !i || y - under[i - 1] < 1) && under.slice(31).every((y) => y < 6.25), `at most ${Math.max(...under.map((y, i) => (i ? y - under[i - 1] : 0))).toFixed(2)} m on 5 m, ${Math.max(...under.slice(31)).toFixed(2)} m under one of 10.9 m`);
  for (const [what, isCar, right] of [['tram tracks in a roadway come up with it', () => true, 6.5], ['a roadway stays with a railway that crosses it', (d) => !d.rail, 5]]) {
    const lane = deck((x) => Math.max(6, 26 - x / 3), () => 5), track = { ...deck((x) => Math.max(6, 26 - x / 3), () => 5), rail: true, hw: 1.6 };
    levelAsphalt([high, lane, track], isCar, () => false);
    check(what, [lane, track].every((d) => Math.abs(d.pts[30].y - right) < 0.1), `${lane.pts[30].y.toFixed(2)} m, the tracks ${track.pts[30].y.toFixed(2)} m`);
  }
  const lane = deck((x) => Math.max(6, 26 - x / 3), () => 5), track = { ...deck((x) => Math.max(6, 26 - x / 3), () => 5), rail: true, hw: 1.6 };
  levelAsphalt([high, lane, track], () => true, (p) => p.x === 100);
  check('tracks come up more gently than a roadway without them, and theirs with them', [lane, track].every((d) => d.pts[24].y > 5.2 && d.pts[24].y < 5.5), `${lane.pts[24].y.toFixed(2)} m and the tracks ${track.pts[24].y.toFixed(2)} m, 20 m from where they stay at 5 m`);
  const first = deck(() => 0, () => 5), next = deck(() => 0, () => 4.6);
  for (const p of next.pts) p.x += 200;
  levelAsphalt([first, next], () => true, (p) => first.pts.includes(p));
  check('two that meet end to end are as high as each other there', Math.abs(next.pts[0].y - 5) < 0.06, `${next.pts[0].y.toFixed(2)} m, the other 5 m`);
  const fixed = deck((x) => Math.max(6, 26 - x / 3), () => 5);
  levelAsphalt([high, fixed], () => true, (p) => p.x === 100);
  check('and where a street goes on from it', fixed.pts[20].y === 5 && fixed.pts[40].y > 6.4, `${fixed.pts[20].y.toFixed(2)} m there, ${fixed.pts[40].y.toFixed(2)} m further on`);
}

{ // A footway 4 m wide along x = 0 looks 3 m to each side, for gaps; a roadway 3 m wide runs across it and ends 2.5 m beyond its middle.
  const at = (h) => (x, z, nx, nz) => ({ x, z, y: h, h, nx, nz, tilt: 0, piece: {} });
  const cuts = (h, street) => { const p = at(h); return besideRoads([{ hw: 1.5, pts: [p(-9, 5, 0, 1), p(2.5, 5, 0, 1)] }], () => street)(p(0, 0, 1, 0), p(0, 10, 1, 0), 3, 2); };
  const beyond = (c) => c.flatMap((s) => s.free).filter(([r, l]) => l - r > 0.01 && (r >= 2 || l <= -2)).length, low = beyond(cuts(0.4, true)), gap = beyond(cuts(0.4, false)), high = beyond(cuts(4, true));
  check('nothing of a footway hangs over the street where a ramp across it ends; elsewhere it closes the gap', !low && gap > 0 && high === gap, `${low} parts over a street, ${gap} elsewhere, ${high} high above a street`);
  const own = (c) => c.reduce((sum, { a, b, free }) => sum + free.reduce((w, [r, l, r1, l1]) => w + (Math.max(0, Math.min(2, l) - Math.max(-2, r)) + Math.max(0, Math.min(2, l1) - Math.max(-2, r1))) / 2, 0) * Math.abs(b.z - a.z), 0);
  check('and the footway itself stays whole', Math.abs(own(cuts(0.4, true)) - own(cuts(0.4, false))) < 0.01, `${own(cuts(0.4, true)).toFixed(2)} m2 of ${own(cuts(0.4, false)).toFixed(2)}`);
}

// ---------- The city.
const data = new URL('../public/data/', import.meta.url);
const packed = (name) => { const b = readFileSync(new URL(name, data)); return inflate(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const { heightAt } = terrainField(JSON.parse(readFileSync(new URL('terrain.json', data))), await packed('terrain.bin'), await packed('terrain-fine.bin'));
const { segments } = readLayer('roads'), shore = buildShore(readLayer('water').water, JSON.parse(readFileSync(new URL('meta.json', data))).extent_m, heightAt);
const endsOf = (s) => [`${s.p[0]},${s.p[1]}`, `${s.p.at(-2)},${s.p.at(-1)}`];
/** How many streets end at each place. */
const countEnds = () => { const n = new Map(); for (const s of segments) if (s.t === 'road') for (const k of new Set(endsOf(s))) n.set(k, (n.get(k) ?? 0) + 1); return n; };
const pairs = [], ended = countEnds(); // streets that share an end, before the plan changes them
{ const at = new Map(); for (const s of segments) if (s.t === 'road') for (const k of new Set(endsOf(s))) { for (const o of at.get(k) ?? []) pairs.push([o, s, k]); at.set(k, [...(at.get(k) ?? []), s]); } }
const { decks, owned, deckAt: surfaceAt, coveredAt, holes } = openPlan(packPlan({ segments, shore, ground: heightAt, tracks: readLayer('beyond-rails').tracks }), segments);
/** Height of the road deck of class c nearest to (x, z), within 6 m. */
const deckAt = (c, x, z) => {
  let best = 6, y = null;
  for (const d of decks) if (d.s.c === c) for (const p of d.pts) { const l = Math.hypot(p.x - x, p.z - z); if (l < best) { best = l; y = p.y; } }
  return y;
};
{
  const own = decks.filter(isLattice), y = own.flatMap((d) => d.pts.map((p) => p.y)), gaps = own.flatMap((d) => d.pts).filter((p) => p.piece?.gapL || p.piece?.gapR).length;
  check('the lattice footbridge by Liseberg is there, with open water beside it', own.length === 1 && !gaps, `${own.length} deck, ${gaps} pieces with asphalt beside them`);
  check('and it runs straight from bank to bank', Math.max(...y) - Math.min(...y) < 0.2, `${Math.min(...y).toFixed(2)} to ${Math.max(...y).toFixed(2)} m`);
}
{
  const own = decks.filter(isStone), y = own.flatMap((d) => d.pts.map((p) => p.y)), walks = own.filter((d) => d.s.c === 'footway');
  // How far each point of a pavement in the middle of the bridge lies above the carriageway beside it.
  const kerbs = walks.flatMap((d) => d.pts.slice(2, -2).map((p) => {
    for (const side of [1, -1]) { const r = (d.hw + 1.5) * side, o = surfaceAt(p.x + p.nx * r, p.z + p.nz * r, p.y, d); if (o && !WALKS.has(o.piece.d.s.c)) return p.y - o.y; }
    return NaN;
  }));
  check('Kungsportsbron runs straight from bank to bank', own.length === 6 && Math.max(...y) - Math.min(...y) < 0.2, `${own.length} decks, ${Math.min(...y).toFixed(2)} to ${Math.max(...y).toFixed(2)} m`);
  check('and its two pavements lie a kerb above the asphalt', walks.length === 2 && kerbs.every((k) => k > 0.03 && k < 0.15), `${Math.min(...kerbs).toFixed(2)} to ${Math.max(...kerbs).toFixed(2)} m`);
}
for (const [x, z] of [[1891, 1828], [1937, 1925]]) {
  const y = deckAt('motorway', x, z);
  check(`the ramp south of Örgrytemotet is up on its bridge at (${x}, ${z})`, y !== null && y > 8.5, y === null ? 'no deck' : `${y.toFixed(1)} m, the ground ${heightAt(x, z).toFixed(1)} m`);
}
{ // A city street without a bridge of its own is no viaduct: Vegagatan was one for 210 m, on the ramp of the bridge in August Kobbsgatan.
  let most = 0, where = 'none', n = 0;
  for (const d of decks) if (d.land && d.s.ramp && /^(secondary|tertiary|unclassified|residential|living_street|service)$/.test(d.s.c)) {
    let up = 0;
    n++;
    for (let i = 1; i < d.pts.length; i++) if (d.pts[i].h > 1) up += Math.hypot(d.pts[i].x - d.pts[i - 1].x, d.pts[i].z - d.pts[i - 1].z);
    if (up > most) { most = up; where = `${d.s.n ?? d.s.c} by ${Math.round(d.pts[0].x)}, ${Math.round(d.pts[0].z)}`; }
  }
  check('no piece of a city street is more than 1 m up on a ramp for longer than 150 m', n > 50 && most <= 150, `${most.toFixed(0)} m, ${where}; ${n} ramps`);
  const hung = decks.filter((d) => ['Vegagatan', 'Kustgatan'].includes(d.s.n)).flatMap((d) => d.pts.filter((p) => p.h > 0.5));
  check('Vegagatan and Kustgatan lie on the ground beside their bridges', !hung.length, hung.length ? `${hung.length} places, up to ${Math.max(...hung.map((p) => p.h)).toFixed(1)} m, by ${Math.round(hung[0].x)}, ${Math.round(hung[0].z)}` : 'none higher');
}
{ // Högsboleden's bridges run level from bank to bank: no ramp of theirs round the roundabout beside them, and still room for the trams.
  const by = (x, z, r) => decks.filter((d) => d.land).flatMap((d) => d.pts).filter((p) => Math.hypot(p.x - x, p.z - z) < r), round = by(-1968, 3359, 15.5), over = by(-2003.5, 3383, 3), room = Math.min(...over.map((p) => p.y - heightAt(p.x, p.z)));
  const most = Math.max(0, ...round.map((p) => p.h));
  check("the roundabout by Högsboleden's bridges lies on the ground", most < 0.3, `${round.length} places on decks, up to ${most.toFixed(2)} m`);
  check('and the bridge stays up over the trams', over.length > 0 && room > 5.5 && room < 6, `${over.length} places, ${room.toFixed(1)} m`);
}
/** How high the highest deck within 6 m of a place lies above the ground there, m. */
const up = (x, z) => Math.max(0, ...decks.flatMap((d) => d.pts).filter((p) => Math.hypot(p.x - x, p.z - z) < 6).map((p) => p.y - heightAt(p.x, p.z)));
{ // Egnahemsvägen: up on its bridge over Guldhedsgatan, and on the ground with its pavement where it runs down the hill after that.
  const bridge = up(207.5, 1922), hill = Math.max(...[[204, 1855], [198, 1870], [201, 1823], [195, 1825]].map(([x, z]) => up(x, z)));
  check('Egnahemsvägen leaves its bridge for the ground, not for a deck beside the houses', bridge > 5 && hill < 0.6, `bridge ${bridge.toFixed(1)} m, down the hill at most ${hill.toFixed(1)} m`);
}
{ // A path or yard street that just ends, less than a storey up, comes down there. The one by Slottsskogspromenaden ends beside that raised road, level with it.
  const loose = [];
  let ends = 0;
  for (const d of decks) if (d.land && !d.rail) for (const [p, q] of [[d.pts[0], d.pts[1]], [d.pts.at(-1), d.pts.at(-2)]]) {
    const l = Math.hypot(p.x - q.x, p.z - q.z) || 1, on = (m) => surfaceAt(p.x + (p.x - q.x) / l * m, p.z + (p.z - q.z) / l * m, p.y + 1, d);
    ends++;
    if (p.h > 0.3 && p.h < 2.5 && !on(d.hw + 0.4) && !on(-(d.hw + 0.4) * 0.6)) loose.push(`${p.x.toFixed(0)}, ${p.z.toFixed(0)}, ${p.h.toFixed(1)} m up`);
  }
  check('no way ends in the air less than a storey up', ends > 1000 && loose.every((v) => v.startsWith('-1300, 2899')), `${ends} ends; ${loose.join('; ') || 'none'}`);
  const room = up(1682, 1617);
  check('and the footbridge over Lisebergsgatan that comes down like that keeps its height over the street', room > 4.5, `${room.toFixed(1)} m`);
}
{ // No column in the way of what passes below, on the ground or on a lower deck.
  const lines = new Grid(20), deckOf = new Map(decks.map((d) => [d.s, d])), hit = [];
  for (const s of segments) if (s.t === 'road' && !(s.tu && s.lv < 0) && !s.onTracks) for (let i = 2; i < s.p.length; i += 2) {
    const [ax, az, bx, bz] = [s.p[i - 2] / 10, -s.p[i - 1] / 10, s.p[i] / 10, -s.p[i + 1] / 10], w = widthOf(s) / 2 + 0.5;
    lines.insert({ s, w, ax, az, bx, bz }, Math.min(ax, bx) - w, Math.min(az, bz) - w, Math.max(ax, bx) + w, Math.max(az, bz) + w);
  }
  let n = 0;
  for (const d of decks) if (d.land) for (const p of d.pts) if (p.foot) for (const f of feet(d)) {
    const x = p.x + p.nx * d.hw * f, z = p.z + p.nz * d.hw * f, away = (q) => Math.hypot(q.x - x, q.z - z);
    n++;
    const below = lines.at(x, z).find((e) => {
      if (e.s === d.s || distSqToSegment(x, z, e.ax, e.az, e.bx, e.bz) > e.w ** 2) return false;
      const own = deckOf.get(e.s); // up beside this one, or above it?
      return !own || own.pts.reduce((a, b) => (away(b) < away(a) ? b : a)).y < p.y - 2;
    });
    if (below) hit.push(`${below.s.n ?? below.s.c} by ${x.toFixed(0)}, ${z.toFixed(0)}`);
  }
  check('no column of a bridge stands in a street or path below', n > 1500 && !hit.length, `${n} columns; ${hit.length} in the way: ${hit.slice(0, 8).join('; ') || 'none'}`);
  const under = decks.filter((d) => d.land && d.s.c === 'tram' && d.pts.some((p) => Math.hypot(p.x - 172, p.z + 463) < 60 && p.h > 3)).map((d) => d.pts.filter((p) => p.foot).length);
  check('the tracks up to Hisingsbron stand on columns, though a street shares their deck', under.length > 0 && Math.max(...under) > 3, `${under.join(', ')} columns`);
}
{ // Mölndal, beyond the old edge of the map: bridges over the E6 and over Mölndalsån, and no viaduct for the street along the river.
  const over = [[2861, 4719], [2910, 4729], [2946, 5057]].map(([x, z]) => up(x, z)), river = [[2707, 4597], [2822, 5046]].map(([x, z]) => up(x, z));
  const along = Math.max(...segments.filter((s) => s.n === 'Södra Ågatan' && !s.br).flatMap(({ p }) => p.flatMap((v, i) => (i % 2 ? [] : [up(v / 10, -p[i + 1] / 10)]))));
  check('streets in Mölndal cross the E6 and the river on bridges', Math.min(...over) > 4.4 && Math.min(...river) > 0.3 && along < 0.6, `${over.map((y) => y.toFixed(1)).join(', ')} m over the E6, ${river.map((y) => y.toFixed(1)).join(', ')} m by the river, Södra Ågatan at most ${along.toFixed(1)} m`);
}
{ // Traffic goes from one street to the next where both have an end.
  // A bridge that is cut into parts hands an end on to the last of them; a joint may move, if both streets go with it.
  const now = countEnds();
  const lost = pairs.filter(([a, b, k]) => !(now.get(k) >= ended.get(k)) && !endsOf(a).some((e) => endsOf(b).includes(e))).map(([, , k]) => k);
  check('bridges keep the streets joined end to end', pairs.length > 1000 && !lost.length, `${pairs.length} pairs, lost: ${lost.slice(0, 6).join('; ') || 'none'}`);
}
{ // Kerbs, lines and wear of a street go under a bridge with it, instead of across the bridge.
  const ctx = { groundAt: heightAt, heightAt: (x, z) => surfaceAt(x, z)?.y ?? heightAt(x, z) };
  for (const [x, z, what] of [[-3743, 2248, 'Älvsborgsbron'], [178, -710, 'Hisingsbron'], [1393, -2488, 'the railway by Marieholm']]) {
    const above = ctx.heightAt(x, z) - heightAt(x, z), y = streetY(ctx, x, z) - heightAt(x, z);
    check(`the street under ${what} has its kerbs on the ground`, above > 3 && y === 0, `${y.toFixed(1)} m, the bridge ${above.toFixed(1)} m`);
  }
}
{ // A path, a track or a short bridge at street level has no kerb across the lanes of a street, but keeps the one along it.
  const inStreet = streetsBeside(segments, owned, decks), left = [], kept = [];
  for (const d of decks) for (let i = 0; i + 1 < d.pts.length; i++) {
    const a = d.pts[i], b = d.pts[i + 1], q = a.piece;
    for (const [gap, o] of q ? [[q.gapL, q.l], [q.gapR, -q.r]] : []) if (gap === null) (crossesStreet(d, a, b, o, inStreet, heightAt) ? left : kept).push([(a.x + b.x) / 2 + a.nx * o, (a.z + b.z) / 2 + a.nz * o, d.s.c]);
  }
  const by = (list, r, c, x, z) => list.filter((e) => e[2] === c && Math.hypot(e[0] - x, e[1] - z) < r).length;
  const across = [['cycleway', 1380, 310], ['cycleway', -144, 770], ['footway', 4004, -1770]].map((e) => by(left, 12, ...e)), along = by(left, 12, 'tram', -872, 2261);
  check('no kerb of a low bridge or path lies across the lanes of a street', left.length > 60 && across.every((n) => n), `${left.length} pieces left out; ${across.join(', ')} by Gårdavägen, Nya Allén and Kaggeledsgatan`);
  // Streets with a pavement on one side only: right by Hisingsbron, left in Storkgatan. By Hjalmar Brantingsgatan the edges lie on the side without one.
  const walks = [['cycleway', 207.8, -594], ['footway', 2311.8, -1645.1]].map((e) => by(left, 2, ...e)), bare = [['cycleway', -412.2, -1359.4], ['cycleway', -2812.8, -1225.8]].map((e) => [by(left, 2, ...e), by(kept, 2, ...e)]);
  check('nor that of a path across a pavement, but it stays where there is none', walks.every((n) => n) && bare.every(([gone, stay]) => !gone && stay), `left out ${walks.join(', ')}; without a pavement ${bare.map((n) => n.join(' of ')).join(', ')}`);
  check('a tram track along a lane keeps its kerb', !along, `${along} pieces left out south of Slottsskogen`);
}
{ // Trees, bins and signs below a bridge stand on the ground there; bins that are on a bridge over the river stay on it.
  const ctx = { groundAt: heightAt, heightAt: (x, z) => surfaceAt(x, z)?.y ?? heightAt(x, z), bridges: { deckUnder: surfaceAt },
    nearestRoad: (x, z, r) => segments.find((s) => s.t === 'road' && !s.br && Math.sqrt(distSqToLine(x, z, s.p)) < r) ?? null };
  const tree = streetY(ctx, -3804.5, 2071.5) - heightAt(-3804.5, 2071.5), [bin, sign, river, bank] = [[-3732.1, 2196.2], [-3774.2, 2070.1], [77.5, -803.5], [-20.6, -949.2]].map(([x, z]) => thingY(ctx, x, z) - heightAt(x, z));
  check('a tree, a bin and a sign below Älvsborgsbron stand on the ground', !tree && !bin && !sign, `${[tree, bin, sign].map((v) => v.toFixed(1)).join(', ')} m above it`);
  check('bins on Hisingsbron stay on the bridge, over the river and over its bank', river > 5 && bank > 5, `${river.toFixed(1)} and ${bank.toFixed(1)} m`);
}
/** How high the paths of class c are above the ground within 8 m of (x, z). */
const lifted = (c, x, z) => Math.max(0, ...decks.filter((d) => d.s.c === c).flatMap((d) => d.pts).filter((p) => Math.hypot(p.x - x, p.z - z) < 8).map((p) => p.h));
{ // From the top of the ramp in the ground to the other bank, without falling to the water in between.
  const z = [-2210, -2220, -2230, -2240, -2250, -2260, -2270, -2280], y = z.map((v) => deckAt('secondary', 2443 - (v + 2210) * 0.16, v) ?? NaN);
  check('Gamlestadsvägen comes down evenly over the canal', y[0] > 4 && y.every((v, i) => !i || (y[i - 1] - v > 0.2 && y[i - 1] - v < 0.7)), `${y.map((v) => v.toFixed(1)).join(', ')} m`);
  check('and the pavement beside its ramp gets no deck of its own', deckAt('footway', 2448, -2203) === null, `${lifted('footway', 2448, -2203).toFixed(1)} m above the ground`);
}
{ // Hisingsbron's ramp in Nordstan, 2.0 to 5.8 m on the city's laser scan: up on each track in turn, one deck for each, and beside and below it lies flat ground.
  const [x0, z0, x1, z1] = [231, -289, 217, -345], ramp = Array.from({ length: 12 }, (_, i) => [x0 + ((x1 - x0) * i) / 11, z0 + ((z1 - z0) * i) / 11]), y = ramp.map(([x, z]) => deckAt('tram', x, z) ?? NaN);
  check('Hisingsbron climbs evenly from Nordstan', y[0] > 2.5 && y[11] > 4.8 && y.every((v, i) => !i || (v - y[i - 1] > 0.05 && v - y[i - 1] < 0.6)), `${y.map((v) => v.toFixed(1)).join(', ')} m`);
  const ground = ramp.flatMap(([x, z]) => [-9, 9].map((o) => heightAt(x + o, z + o / 4)));
  check('and the ground beside its ramp is flat', Math.max(...ground) < 2, `${Math.min(...ground).toFixed(1)} to ${Math.max(...ground).toFixed(1)} m`);
  const spots = decks.filter((d) => d.s.c === 'tram').flatMap((d) => d.pts.slice(1, -1)).filter((p) => p.x > 195 && p.x < 245 && p.z > -410 && p.z < -255).map((p) => `${p.x.toFixed(1)},${p.z.toFixed(1)}`);
  check('with no track laid twice', spots.length > 20 && new Set(spots).size === spots.length, `${spots.length} places`);
  const pieces = decks.filter((d) => d.land && d.s.c === 'tram').flatMap((d) => d.pts.slice(1).map((b, i) => [d.pts[i], b])).filter((q) => q.every((p) => p.x > 210 && p.x < 240 && p.z > -345 && p.z < -290));
  const below = segments.filter((s) => s.n === 'Hisingsbron' && s.t === 'road' && !s.onTracks).flatMap(({ p }) => p.filter((v, i) => i % 2 && p[i - 1] > 2050 && p[i - 1] < 2450 && v > 2900 && v < 4950));
  check('filled between walls, with the busway on top and not below', pieces.length > 10 && pieces.every(([a, b]) => isSolid(a, b)) && !below.length, `${pieces.length} pieces, ${below.length} corners of it on the ground`);
  const lane = [[229.7, -293], [230.8, -277.7], [233, -262.6]], on = []; // for buses, comes down beside the ramp
  for (let i = 0, y; i < lane.length - 1; i++) for (let k = 0; k < 15; k++) { const [x, z] = [0, 1].map((v) => lane[i][v] + ((lane[i + 1][v] - lane[i][v]) * k) / 15); y = surfaceAt(x, z, y ?? 20)?.y ?? heightAt(x, z) + 0.14; on.push(y); }
  const step = Math.max(...on.slice(1).map((y, i) => Math.abs(y - on[i])));
  check('and the lane for buses beside it comes down without a step', on[0] > 2.5 && step < 0.45, `from ${on[0].toFixed(1)} to ${on.at(-1).toFixed(1)} m, at most ${step.toFixed(2)} m from metre to metre`);
}
{ // Södra Sälöfjordsgatan at 18.5 m in an open cutting; the road, two cycle paths and the trams cross it at 22 to 23 m, and come to it on the ground (laser scan).
  const street = [-760, -750, -740, -730, -720, -710].map((z) => heightAt(-3839.5, z)), span = Math.max(...street) - Math.min(...street);
  check('Södra Sälöfjordsgatan runs level below its bridges', Math.max(...street) < 19.3 && span < 1, `${street.map((y) => y.toFixed(1)).join(', ')} m`);
  const over = [['cycleway', -753], ['secondary', -744.5], ['secondary', -734.5], ['cycleway', -727], ['tram', -710.7], ['tram', -706.6]].map(([c, z]) => deckAt(c, -3839.5, z) ?? NaN);
  check('and all six of them lie as high as the ground beside it, 22.7 m', over.every((y) => y > 22.4 && y < 23.2), `${over.map((y) => y.toFixed(1)).join(', ')} m`);
  const beside = [[-3885, -732.7], [-3790, -747], [-3795, -717.8], [-3808, -714.5], [-3870, -699.4], [-3880, -697]].map(([x, z]) => up(x, z));
  check('with no ramp up to them, or the tram stop beside the cutting has no platforms', Math.max(...beside) < 0.1, `${beside.map((h) => h.toFixed(1)).join(', ')} m above the ground`);
  const climbs = [[-3832, -705.1, -3812, -711.2], [-3831.3, -695.6, -3811, -707], [-3861, -717.6, -3846.5, -718]].map(([ax, az, bx, bz]) => {
    const n = Math.floor(Math.hypot(bx - ax, bz - az) / 2), y = Array.from({ length: n + 1 }, (_, i) => heightAt(ax + ((bx - ax) * i) / n, az + ((bz - az) * i) / n));
    return Math.max(...y.slice(1).map((v, i) => Math.abs(v - y[i]) / 2));
  });
  check('and the footways that climb out of the cutting do so evenly, not up a cliff', Math.max(...climbs) < 0.6, `steepest ${climbs.map((s) => s.toFixed(2)).join(', ')}`);
}
{
  const y = deckAt('service', 201, -396);
  check('no lane 1.5 m above the streets where there is no room for a bridge, at Hisingsbron', y === null || y - heightAt(201, -396) > 4.4, y === null ? 'no deck' : `${y.toFixed(1)} m`);
}
// Paths over low decks: up to them and down again, but an underpass stays one, and no ramp becomes a wall.
for (const [c, x, z, what] of [['cycleway', -1642, 3944, 'under the road'], ['footway', 2474, -2349, 'under the road'], ['footway', 246.6, 1839.6, 'beside Holtermansgatan']]) {
  const h = lifted(c, x, z);
  check(`the ${c} at (${x}, ${z}) stays on the ground ${what}`, h < 0.5, `${h.toFixed(1)} m above it`);
}
{ // Near its end a deck is solid down to the ground, but not where a street or path passes below with room enough.
  const walls = [], raised = new Set(decks.map((d) => d.s));
  let open = 0;
  for (const s of segments) if (onGround(s, raised)) for (let i = 0; i + 3 < s.p.length; i += 2) {
    const l = Math.hypot(s.p[i + 2] - s.p[i], s.p[i + 3] - s.p[i + 1]) || 1, n = Math.ceil(l / 10), nx = (s.p[i + 3] - s.p[i + 1]) / l, nz = (s.p[i + 2] - s.p[i]) / l;
    // Its middle, and half way to its edges.
    for (let k = 0; k < n; k++) for (const side of [0, -1, 1]) {
      const o = side * widthOf(s) / 4, x = (s.p[i] + (s.p[i + 2] - s.p[i]) * k / n) / 10 + nx * o, z = -(s.p[i + 1] + (s.p[i + 3] - s.p[i + 1]) * k / n) / 10 + nz * o, on = surfaceAt(x, z, Infinity), q = on?.piece;
      if (!q || on.cap || q.d.major || Math.sqrt(on.off) > q.d.hw || on.y - heightAt(x, z) < roomFor(s) + 0.05) continue;
      if (isSolid(q.a, q.b)) walls.push(`${s.c} at (${x.toFixed(0)}, ${z.toFixed(0)})`); else if (q.open && !side) open++;
    }
  }
  check('no wall of a bridge stands across a street, path or track that has room to pass below', open > 20 && !walls.length, `${open} m opened, walls: ${walls.slice(0, 5).join(', ') || 'none'}`);
  // Nor do the walls that end the solid parts reach further into one than a fifth of its width.
  const ways = new Grid(20), into = new Set();
  let ends = 0;
  for (const s of segments) if (onGround(s, raised)) for (let i = 0; i + 3 < s.p.length; i += 2) {
    const [ax, az, bx, bz] = [s.p[i] / 10, -s.p[i + 1] / 10, s.p[i + 2] / 10, -s.p[i + 3] / 10];
    ways.insert({ s, ax, az, bx, bz }, Math.min(ax, bx) - 9, Math.min(az, bz) - 9, Math.max(ax, bx) + 9, Math.max(az, bz) + 9);
  }
  for (const d of decks) if (d.land && !d.sides) for (const { p, l, r } of endWalls(d, surfaceAt)) {
    ends++;
    for (let o = -r; o <= l; o += 0.2) {
      const x = p.x + p.nx * o, z = p.z + p.nz * o, room = p.y - heightAt(x, z);
      for (const { s, ax, az, bx, bz } of ways.at(x, z)) if (room >= roomFor(s) + 0.05 && distSqToSegment(x, z, ax, az, bx, bz) < (0.29 * widthOf(s)) ** 2) into.add(`${s.c} at (${x.toFixed(0)}, ${z.toFixed(0)})`);
    }
  }
  check('nor one of those that end its solid parts', ends > 100 && !into.size, `${ends} of them, in a way: ${[...into].slice(0, 5).join(', ') || 'none'}`);
}
{
  const steep = [];
  for (const d of decks) if (d.s.c === 'cycleway') d.pts.forEach((p, i) => {
    const q = d.pts[i - 1], l = q && Math.hypot(p.x - q.x, p.z - q.z), slope = Math.abs(p.y - q?.y) / l;
    if (l > 0.5 && slope > Math.max(0.2, Math.abs(p.base - q.base) / l) + 0.03) steep.push([slope, p]);
  });
  steep.sort((a, b) => b[0] - a[0]);
  check('no ramp for bikes steeper than 23%', !steep.length, steep.length ? steep.slice(0, 6).map(([v, p]) => `${Math.round(v * 100)}% at (${p.x.toFixed(0)}, ${p.z.toFixed(0)})`).join(', ') : 'none');
}
{ // Where they share a point of the map: over 6 cm apart, but not one passing above the other.
  const at = new Map(), apart = [];
  for (const d of decks) if (!d.rail) for (const p of d.pts) {
    const k = `${p.x.toFixed(1)},${p.z.toFixed(1)}`, o = at.get(k), gap = o && Math.abs(o.p.y - p.y);
    if (gap > 0.06 && gap < 0.6 && (d.land || o.land) && [d.s.c, o.c].some((c) => c === 'cycleway' || c === 'steps')) apart.push([gap, p]);
    if (!o) at.set(k, { p, land: d.land, c: d.s.c });
  }
  apart.sort((a, b) => b[0] - a[0]);
  check('raised cycle paths and stairs lie as high as what they meet, at most 10 places excepted', apart.length <= 10, `${apart.length} places: ${apart.slice(0, 5).map(([v, p]) => `${Math.round(v * 100)} cm at (${p.x.toFixed(0)}, ${p.z.toFixed(0)})`).join(', ')}`);
}
{ // The end of a path's deck meets the other decks there, except in the places that are known.
  const ends = new Map(), key = (p) => `${Math.round(p.x * 10)},${Math.round(p.z * 10)}`, high = [];
  for (const d of decks) for (const p of new Set([d.pts[0], d.pts.at(-1), ...d.pts])) (ends.get(key(p)) ?? ends.set(key(p), []).get(key(p))).push([d, p.y]);
  for (const d of decks) if (['footway', 'path', 'cycleway', 'pedestrian'].includes(d.s.c)) for (const p of [d.pts[0], d.pts.at(-1)]) {
    const steps = ends.get(key(p)).filter(([o, y]) => o !== d && Math.abs(y - p.y) < 2).map(([, y]) => Math.abs(y - p.y));
    if (steps.length && Math.min(...steps) > 0.2) high.push([Math.min(...steps), p]);
  }
  high.sort((a, b) => b[0] - a[0]);
  check('the footway meets the end of the bridge at (-1152, 1473)', !high.some(([, p]) => Math.hypot(p.x + 1152, p.z - 1473) < 3), 'by 20 cm');
  check('paths on decks meet without a step of more than 20 cm', high.length <= STEPS, `${high.length}, at most ${STEPS}: ${high.map(([h, p]) => `${h.toFixed(2)} at (${p.x.toFixed(0)}, ${p.z.toFixed(0)})`).join(', ')}`);
}
{ // A track runs on from one deck to the next in one line, also where the map lets its bridge begin a few centimetres from a corner (cutRailBridges, joinTracks).
  const ends = trackEnds(segments), at = new Map();
  for (const d of decks) if (d.rail && d.s.c === 'tram') {
    const rails = bendRails(d.pts, d.s, ends);
    for (const [p, deck, q] of [[rails[0], d.pts[0], rails[1]], [rails.at(-1), d.pts.at(-1), rails.at(-2)]]) { const k = `${p.x.toFixed(1)}, ${p.z.toFixed(1)}`, l = at.get(k); if (l) l.push({ p, deck, q }); else at.set(k, [{ p, deck, q }]); }
  }
  const across = (a, b) => Math.acos(Math.min(1, Math.abs(a.nx * b.nx + a.nz * b.nz))) * 57.3, way = ({ p, q }) => Math.atan2(q.z - p.z, q.x - p.x);
  const joints = [...at].filter(([, l]) => l.length === 2 && Math.cos(way(l[0]) - way(l[1])) < -0.35).map(([k, [a, b]]) => ({ k, bend: Math.abs(Math.PI - Math.abs(way(a) - way(b))) * 57.3, gap: Math.max(across(a.deck, b.deck) / 0.2, across(a.p, b.p) / 0.5) }));
  const bent = joints.filter(({ bend }) => bend > 4), open = joints.filter(({ gap }) => gap > 1);
  check('tram rails run on from deck to deck without a kink', joints.length > 30 && !bent.length, `${joints.length} joints, ${bent.length} with more than 4 degrees ${bent.slice(0, 5).map(({ k, bend }) => `${k}: ${bend.toFixed(0)}`).join('; ')}`);
  check('... and no wedge stays open between the decks or their rails', !open.length, `${open.length} joints ${open.slice(0, 5).map(({ k }) => k).join('; ')}`);
  // The asphalt of all decks of a track lies on one layer, and on another one than that of a track over it: else both show at once.
  const trams = decks.filter((d) => d.rail && d.s.c === 'tram'), torn = trams.filter((d) => d.next?.some((o) => o.layer !== d.layer));
  let over = 0, same = 0;
  for (const d of trams) for (const o of trams) if (o !== d && !d.next?.includes(o)) for (const p of d.pts) if (o.pts.some((q) => Math.hypot(q.x - p.x, q.z - p.z) < 2 && Math.abs(q.y - p.y) < 0.3)) { over++; if (o.layer === d.layer) same++; }
  check('decks of one track carry their asphalt at one height, those over each other do not', !torn.length && over > 50 && same < over * 0.05, `${torn.length} joints, ${same} of ${over} points`);
  // A bridge that begins or ends within 1.5 m of the end of its track runs to that end, also where a corner of the map is nearer: no piece of 60 cm is left.
  const [made] = cutRailBridges([{ t: 'rail', c: 'tram', p: [0, 0, 500, 0, 994, 0, 1000, 0], bs: [300, 991] }], () => false), parts = made?.parts.map(({ p }) => `${p[0]} to ${p.at(-2)}`).join(', ');
  check('a track is not cut just before its end', parts === '0 to 300, 300 to 1000', parts);
  const [east, west] = [[96.3, -413.4], [94.3, -416.7]].map(([x, z]) => surfaceAt(x, z, 3)?.y ?? NaN);
  check('the two tracks onto Hisingsbron are equally high', Math.abs(east - west) < 0.1, `${east.toFixed(2)} and ${west.toFixed(2)} m`);
  // The two tracks by Slottsskogen are level too, and that does not make either a steeper climb: 14% now, and 16% when only their heights count.
  let steep = 0;
  for (const d of decks) if (d.rail && d.s.c === 'tram') d.pts.forEach((b, i, l) => { const a = l[i - 1]; if (a && Math.hypot(b.x + 862, b.z - 2272) < 20) { const m = Math.hypot(b.x - a.x, b.z - a.z); if (m > 0.7) steep = Math.max(steep, Math.abs(b.y - a.y) / m); } });
  check('the trams climb no steeper than 15% by Slottsskogen', steep > 0.05 && steep < 0.15, `${(steep * 100).toFixed(1)}%`);
}
{ // Lisebergsbron is a closed tube of its own (landmarks/liseberg-bridge.js): no open deck there, no stair or ramp up to it, and its legs stand beside the lanes.
  const up = [[1475, 1098], [1469, 1045], [1477, 1130], [1470, 1130]].map(([x, z]) => Math.max(...['footway', 'steps', 'pedestrian'].map((c) => lifted(c, x, z))));
  check('no open deck or stair at the covered bridge to Liseberg', Math.max(...up) < 0.5, `${up.map((h) => h.toFixed(1)).join(', ')} m`);
  check('its street is on the map, and no deck', segments.some(isLisebergBridge) && !decks.some((d) => isLisebergBridge(d.s)), `${segments.filter(isLisebergBridge).length} pieces`);
  const lanes = segments.filter((s) => (s.t === 'road' && !isLisebergBridge(s)) || s.c === 'tram');
  const free = (x, z) => lanes.reduce((least, s) => Math.min(least, Math.sqrt(distSqToLine(x, z, s.p)) - (s.t === 'rail' ? 1.6 : roadWidth(s) / 2)), Infinity);
  const room = LEGS.flatMap(([x, r]) => [-1, 1].map((side) => Math.min(...[[-r, -r], [r, -r], [r, r], [-r, r]].map(([u, v]) => free(...world(x + u, side * out(r) + v)))))); // from their corners
  check('the legs of the bridge to Liseberg stand clear of every street and track', Math.min(...room) > 0, `${room.map((v) => v.toFixed(2)).join(', ')} m`);
}
{ // Where the roadways of two decks run into each other they are as high as each other (src/bridges/level-asphalt.js), unless a street on the ground begins too near.
  const cars = decks.filter((d) => d.land && !d.rail && !WALKS.has(d.s.c)), steps = [];
  for (const d of cars) for (const p of d.pts) for (const side of [-1, 0, 1]) {
    const x = p.x + p.nx * d.hw * side, z = p.z + p.nz * d.hw * side, o = surfaceAt(x, z, p.y, d), e = o && !o.cap && !o.piece.d.rail && !WALKS.has(o.piece.d.s.c) ? Math.abs(o.y - p.y) : 0;
    if (e > 0.3 && e < 1.8) steps.push([x, z, e]);
  }
  // Nor do the tracks in a roadway stand out of it: 0 now, 11 before the two came up together.
  const tracks = decks.filter((d) => d.land && d.rail && d.s.c === 'tram').flatMap((d) => d.pts.slice(1).map((b, i) => ({ d, a: d.pts[i], b }))), out = [];
  for (const d of cars) for (const p of d.pts) for (const { a, b } of tracks) {
    const dx = b.x - a.x, dz = b.z - a.z, t = ((p.x - a.x) * dx + (p.z - a.z) * dz) / (dx * dx + dz * dz || 1), above = a.y + (b.y - a.y) * t - p.y;
    if (t >= 0 && t <= 1 && above > 0.3 && above < 1.8 && Math.hypot(p.x - a.x - dx * t, p.z - a.z - dz * t) < d.hw) { out.push(p); break; }
  }
  check('no tram tracks high above the roadway that they lie in', out.length < 10, `${out.length} places of more than 30 cm: ${out.slice(0, 3).map((p) => `${p.x.toFixed(0)}, ${p.z.toFixed(0)}`).join('; ') || 'none'}`);
  steps.sort((a, b) => b[2] - a[2]);
  check('hardly any steps where two roadways run into each other', steps.length < ROADWAY_STEPS, `${steps.length} places of more than 30 cm, the highest: ${steps.slice(0, 3).map((s) => `${s[2].toFixed(2)} m at ${s[0].toFixed(0)}, ${s[1].toFixed(0)}`).join('; ')}`);
}
{ // Danmarksterminalen: the ways of the map one floor up inside the house are no decks, and the bridges end at its doors at full height.
  const upstairs = segments.filter(isUpstairs), at = DOORS.map(([x, z, x1, z1]) => surfaceAt(x + (z1 - z), z - (x1 - x), DOOR + 1)?.y ?? 0), yard = surfaceAt(-1330, 671, DOOR + 1)?.y ?? 0;
  check('the footbridges at Danmarksterminalen end at its doors, one floor up', at.every((y) => y > 4.3 && y < 5.4) && yard > 4.3, `${at.map((y) => y.toFixed(1)).join(', ')} m, over the yard ${yard.toFixed(1)} m`);
  // What stops a bike at the doors leaves the bridges themselves free: people.js closes a way with something solid on it.
  const blocks = doorBlocks(), toDoors = segments.filter((s) => s.t === 'road' && s.lv > 0 && !isUpstairs(s) && DOORS.some(([x, z]) => distSqToLine(x, z, s.p) < 1));
  const shut = toDoors.filter(({ p }) => { for (let i = 2; i < p.length; i += 2) for (let k = 0; k <= 200; k++) { const t = k / 200, x = p[i - 2] + (p[i] - p[i - 2]) * t, n = p[i - 1] + (p[i + 1] - p[i - 1]) * t; if (blocks.some((b) => pointInRing(x / 10, -n / 10, b))) return true; } return false; });
  check('... and people can walk up to them', toDoors.length >= 3 && !shut.length, `${shut.length} of ${toDoors.length} ways shut`);
  check('... and nothing of them is drawn inside', upstairs.length === 2 && !decks.some((d) => isUpstairs(d.s)), `${upstairs.length} ways of the map`);
}
{ // Where a skew bridge meets its street, the wedge between their square ends is filled: from the middle of the joint to both corners.
  const wedges = openWedges(decks, segments), near = (x, z) => wedges.filter(({ tip }) => Math.hypot(tip[0] - x, tip[1] - z) < 1);
  for (const [name, x, z, px, pz] of [['Östra Stampbron', 664.4, -37.8, 661, -36], ['Folkungagatan', 1082.7, -38.3, 1078, -38.1]]) {
    const w = near(x, z)[0], off = (q) => (w ? Math.hypot(q[0] - px, q[1] - pz) : Infinity), open = w ? Math.hypot(w.deck[0] - w.street[0], w.deck[1] - w.street[1]) : 0;
    check(`the wedge at the end of ${name} is filled`, open > 0.2 && open < 1 && Math.min(off(w.deck), off(w.street)) < 1.5, w ? `${open.toFixed(2)} m wide, its corners ${off(w.deck).toFixed(1)} and ${off(w.street).toFixed(1)} m from where the water showed` : 'none');
  }
  // On the outer side the middle of the mouth lies beyond the end of the deck; on the inner side it would lie on the deck.
  const ends = decks.filter((d) => !d.land && d.pts.length > 1).flatMap(({ pts }) => [[pts[0], pts[1]], [pts.at(-1), pts.at(-2)]]);
  const inner = wedges.filter(({ tip, deck, street }) => {
    const mx = (deck[0] + street[0]) / 2 - tip[0], mz = (deck[1] + street[1]) / 2 - tip[1];
    return !ends.some(([e, before]) => Math.hypot(e.x - tip[0], e.z - tip[1]) < 0.11 && Math.abs((deck[0] - tip[0]) * (e.x - before.x) + (deck[1] - tip[1]) * (e.z - before.z)) < 0.1 && mx * (e.x - before.x) + mz * (e.z - before.z) > 0);
  });
  check('every wedge lies on the outer side of its bend', wedges.length > 40 && !inner.length, `${wedges.length}, of which ${inner.length} on the inner side`);
}
{ // A motorway and a path beside it are bridges of their own.
  const shared = decks.filter((d) => d.land && d.s.c === 'cycleway').flatMap((d) => d.pts.map((p) => p.piece).filter((q) => q && Math.min(q.a.h, q.b.h) > 1 && [[1, q.gapL], [-1, q.gapR]].some(([side, gap]) => {
    if (gap === null) return false;
    const o = (d.hw + gap) * side, n = surfaceAt((q.a.x + q.b.x) / 2 + q.a.nx * o, (q.a.z + q.b.z) / 2 + q.a.nz * o, (q.a.y + q.b.y) / 2);
    return n?.piece.d.land && n.piece.d.s.c === 'motorway';
  })));
  check("no cycle path shares its deck with a motorway", !shared.length, `${shared.length} stretches${shared.slice(0, 3).map((q) => `, (${q.a.x.toFixed(0)}, ${q.a.z.toFixed(0)})`).join("")}`);
}
{ // Corners that decks leave open between them are closed, about as high as those; the water beside bridges and jetties is not.
  const cover = overHoles(holes), at = (x, z) => cover(x, z, Infinity), corners = [[1673.4, 1677.3], [1502.2, 769.2], [1530, 1085], [671, -36.5], [885, -1052], [893, -1046.75], [2224, 2475.75], [2198, 2519], [2205, 2531], [2209, 2504], [2217, 2492]], open = corners.filter(([x, z]) => at(x, z) === null);
  check('small corners between decks are closed', !open.length, `open: ${open.map((p) => p.join(', ')).join('; ') || 'none'}`);
  let most = 0, least = 0, where = '', n = 0;
  for (const { i, j } of holes) {
    const x = (i + 0.5) * CELL, z = (j + 0.5) * CELL, on = surfaceAt(x, z);
    if (!on || on.cap || Math.sqrt(on.off) > on.piece.d.hw - 0.1) continue; // only the rim that reaches under a deck
    n++;
    least = Math.min(least, at(x, z) - on.y);
    if (at(x, z) - on.y > most) { most = at(x, z) - on.y; where = `${x}, ${z}`; }
  }
  // Below them passes a street: whoever rides there, or lands there, must not find themselves up on the bridge.
  const lifted = [[2224.5, 2059.8], [-2894.2, 1391.8], [-2230.6, 884.1], [2093.7, 2588.4]].filter(([x, z]) => at(x, z) === null || cover(x, z) !== null || cover(x, z, heightAt(x, z)) !== null || cover(x, z, at(x, z)) === null);
  check('high up, they are a floor for who is there, and none for who is below', !lifted.length, `not so: ${lifted.map((p) => p.join(', ')).join('; ') || 'none'}`);
  check('what closes them stays just below the decks around', n > 100 && most < 0.05 && least > -0.5, `from ${least.toFixed(2)} to ${most.toFixed(2)} m${where && ` at ${where}`}, ${n} places`);
  // The same for traffic islands, beside ramps as they are drawn, with their crossfall. Where two of them overlap there is more than one height.
  tiltDecks(decks, heightAt, leans);
  taperDecks(segments, decks);
  // At the outer side of a bend between two ramps: asphalt in the triangle, and a railing across its mouth where nothing goes on.
  const bends = openBends(decks, surfaceAt, (x, z, y) => cover(x, z, y) !== null || noRailAt(coveredAt, x, z, y, null)), bendsAt = (x, z) => bends.filter(({ tip }) => Math.hypot(tip[0] - x, tip[2] - z) < 1), railed = bends.filter((b) => b.open);
  check('the corner in the cycle path by the motorway over Ånäsvägen is closed', bendsAt(2325.3, -1666.7).some((b) => b.colour === 'cycle' && b.open), `${bendsAt(2325.3, -1666.7).length} bends`);
  check('and the notch in the bridge at (2229, 2069)', bendsAt(2229, 2069).some((b) => b.colour === 'asphalt' && b.open && Math.hypot(b.a[0] - b.b[0], b.a[2] - b.b[2]) > 3), `${bendsAt(2229, 2069).length} bends`);
  const down = bends.filter(({ tip, a, b }) => (b[2] - tip[2]) * (a[0] - tip[0]) - (b[0] - tip[0]) * (a[2] - tip[2]) <= 0);
  check('every such triangle looks up', bends.length > 100 && !down.length, `${bends.length}, ${down.length} of them down`);
  const filled = [[1762.4, 1030.1], [1804.1, -234.6], [2204.7, 2498.6], [-3022.2, 3458.8], [-2012.1, 3385], [2038, 2584.4], [-411.2, -1870.5], [2717.8, 3727.4], [212.5, 1901.5]].filter(([x, z]) => bendsAt(x, z).some((b) => b.open));
  check('no railing stands across asphalt that goes on, or in a fork', railed.length > 10 && !filled.length, `${railed.length} railings, ${filled.length} of 9 places have one`);
  const loose = railed.filter(({ a, b }) => [a, b].some(([x, y, z]) => !decks.some((d) => (d.drawn ?? d.pts).some((p) => [1, -1].some((s) => Math.hypot(p.x + p.nx * d.hw * s - x, p.z + p.nz * d.hw * s - z) < 0.05)))));
  check('and each reaches from one drawn edge to the other', !loose.length, `${loose.length} do not`);
  const slim = decks.flatMap((d) => (roadWidth(d.s) > 7 ? d.pts.filter((p) => Math.hypot(p.x - 1598.9, p.z + 767.8) < 1).map((p) => p.slim ?? 0) : []));
  check('a wide ramp narrows where two that lie on each other go on from it', slim.length === 1 && slim[0] > 1, `at Redbergsvägen by ${slim.map((v) => v.toFixed(2)).join(', ')} m`);
  // The deck of a path stops at its own edge above a lower path, unless that one ends on it: there its railing would shut the top of the stairs.
  const foot = decks.filter((d) => d.land && !d.rail && WALKS.has(d.s.c)), tongues = [];
  for (const d of foot) for (const { piece: q } of d.pts) if (q) for (const [side, gap] of [[1, q.gapL], [-1, q.gapR]]) if (gap) {
    const { a, b } = q, o = (d.hw + gap) * side, y = (a.y + b.y) / 2, n = surfaceAt((a.x + b.x) / 2 + a.nx * o, (a.z + b.z) / 2 + a.nz * o, y, d);
    if (!n || !foot.includes(n.piece.d) || y - n.y < 0.6) continue;
    const { pts } = n.piece.d, joins = [pts[0], pts[pts.length - 1]].some((p) => p.y > Math.min(a.y, b.y) - 0.6 && p.y < Math.max(a.y, b.y) + 0.6 && distSqToSegment(p.x, p.z, a.x, a.z, b.x, b.z) < d.hw ** 2);
    if (!joins) tongues.push([a.x.toFixed(0), a.z.toFixed(0)]);
  }
  check('a path beside a lower one does not hang over it', !tongues.length, `at ${tongues.slice(0, 5).join(' ') || 'none'}, of ${foot.length} paths`);
  const stairs = [[-888.7, 2486.4, 'gapR'], [-357, -1458.7, 'gapL']].filter(([x, z, side]) => !foot.some((d) => d.s.c === 'cycleway' && d.pts.some((p) => Math.hypot(p.x - x, p.z - z) < 0.3 && p.piece?.[side])));
  check('it stays open where stairs come up to it', !stairs.length, `shut: ${stairs.join(' ') || 'none'}`);
  let ramps = 0;
  const above = [];
  for (const { i, j, land } of holes) if (land) {
    const x = (i + 0.5) * CELL, z = (j + 0.5) * CELL, on = surfaceAt(x, z, at(x, z));
    if (!on || on.cap || Math.sqrt(on.off) > on.piece.d.hw - 0.1) continue;
    ramps++;
    if (at(x, z) - on.y > 0.05) above.push([x, z, (at(x, z) - on.y).toFixed(2)]);
  }
  check('nor do they lie on the ramps around them', ramps > 5000 && above.length * CELL * CELL < 3, `${ramps} places, ${(above.length * CELL * CELL).toFixed(1)} m2 on a ramp: ${above.slice(0, 5).join(' ') || 'none'}`);
  const wet = holes.filter((h) => !h.land).length, water = [[-600, 130], [1403, 325], [-172, 675], [2007, 2578.1]].filter(([x, z]) => at(x, z) !== null);
  check('the water beside bridges and between jetties stays open', !water.length && wet < 4000, `${wet} cells, closed: ${water.join(' ') || 'none'}`);
  // August Kobbsgatan at Vegagatan (2), Norra Gubberogatan by Willinsbron, Örgrytevägen; and lawns inside a loop of ramps, which stay lawns.
  const pits = [[-1116, 1490], [-1113, 1508], [1812, -233], [1768, 1039]].filter(([x, z]) => at(x, z) === null), lawns = [[1255, -1220], [-1717, 3852], [1555, -826]].filter(([x, z]) => at(x, z) !== null);
  check('traffic islands between ramps are no pits, and lawns there no paving', !pits.length && !lawns.length, `${holes.length - wet} cells, open: ${pits.join(' ') || 'none'}, paved: ${lawns.join(' ') || 'none'}`);
  const kind = (x, z) => decks.filter((d) => d.s.c === 'footway' && d.wet && d.pts.some((p) => Math.hypot(p.x - x, p.z - z) < 4)).map(isJetty);
  check('the pavement of Levgrensvägen is no jetty, and Pir 4 is one', kind(1403, 314).length && !kind(1403, 314).includes(true) && kind(-2853, 700).includes(true), `${kind(1403, 314)}; ${kind(-2853, 700)}`);
}
{ // Railings between two cuts, on a roadway 21 m wide and 5 m up, x -10.5 to 10.5, z -50 to 50.
  const roadway = (cap) => (x, z) => (Math.abs(x) < 10.5 && Math.abs(z) < 50 ? { y: 5, cap, off: x * x, piece: { d: { hw: 3 } } } : null);
  const rail = (x, from, to, more) => ({ a: [x, 5, from], b: [x, 5, to], ...more });
  const alone = rail(0, 0, 3), two = [rail(-8, 20, 22), rail(-7.8, 22.2, 24)], edge = [rail(10.3, 0, 3), rail(10.3, 3, 6)], long = [0, 1, 2, 3, 4].map((k) => rail(4, k * 3, k * 3 + 3)), post = rail(10.3, 20, 20.3);
  const closed = [rail(-4, 0, 2), rail(-4, 2, 3, { fixed: true })], all = [alone, ...two, ...edge, ...long, post, ...closed], loose = loosePanels(all, roadway(false));
  check('a railing alone in the roadway goes, and so does a lone post', [alone, ...two, post].every((p) => loose.has(p)) && loose.size === 4, `${loose.size} of ${all.length}`);
  const joined = loosePanels([rail(8.9, 0, 3), rail(8.9, 3, 6)], roadway(false));
  check('one along an edge, a long one, and one that closes a gap stay', !joined.size && ![...edge, ...long, ...closed].some((p) => loose.has(p)), `${joined.size} along the edge`);
  const guessed = loosePanels([rail(4, 0, 3)], roadway(true)).size;
  check('nor does one go where deckAt only guesses past the end of a deck', guessed === 0, `${guessed} of 1`);
}
if (failed) process.exit(1);
