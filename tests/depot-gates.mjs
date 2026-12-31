// The halls that trams and trains drive into: every track that meets a wall has its gate there, no gate is without a track, and the rails before it lie on the ground.
// Needs no browser: node tests/depot-gates.mjs
// run-all: 1 s
import { readFileSync } from 'node:fs';
import '../src/buildings/suburbs.js'; // before the districts: they import each other
import { DEPOT } from '../src/buildings/districts/depot-art.js';
import { DISTRICT_LOOKS, settleDistricts } from '../src/buildings/districts/index.js';
import { TRACKS } from '../src/buildings/districts/rail-halls.js';
import { boxMiddle } from '../src/buildings/districts/settle.js';
import { inside } from '../src/buildings/shapes.js';
import { distSqToSegment } from '../src/core/geo.js';

let failed = 0;
const check = (name, ok, detail) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} (${detail})`); if (!ok) failed++; };
const json = (name) => JSON.parse(readFileSync(new URL(`../public/data/${name}.json`, import.meta.url)));
const rails = json('roads').segments.filter((s) => s.t === 'rail'), { buildings } = json('buildings');
settleDistricts(buildings, () => 0.5);

const HALLS = { // where the middle of each stands, and the look that draws its gates
  ringon: [[4, -1772.5], [389.8, -1918.3]], wash: [[1810.8, -1236.8]], long: [[1322.8, -692.9]], narrow: [[1319, -637.5]], engines: [[3162.2, -2031.3]], backa: [[-367.2, -1607.8]],
};
/** Where a line through `p` (decimetres, y north) crosses the ring, in metres, z south. */
function crossings(ring, p) {
  const out = [];
  for (let i = 0, n = ring.length; i < n; i += 2) {
    const ax = ring[i], ay = ring[i + 1], rx = ring[(i + 2) % n] - ax, ry = ring[(i + 3) % n] - ay;
    for (let j = 0; j + 3 < p.length; j += 2) {
      const sx = p[j + 2] - p[j], sy = p[j + 3] - p[j + 1], k = rx * sy - ry * sx;
      if (Math.abs(k) < 1e-9) continue;
      const t = ((p[j] - ax) * sy - (p[j + 1] - ay) * sx) / k, u = ((p[j] - ax) * ry - (p[j + 1] - ay) * rx) / k;
      if (t >= 0 && t <= 1 && u >= 0 && u <= 1) out.push([(ax + rx * t) / 10, -(ay + ry * t) / 10]);
    }
  }
  return out;
}
const HIDDEN = [[3151.9, -2032.3]]; // behind the house next door: no gate
/** What the art of a hall draws on all its walls, on flat ground: how many gates, and what is wrong with them. */
function draw(hall, art) {
  const r = hall.r[0], n = r.length, eaves = hall.h / 10, wrong = [];
  let area = 0, gates = 0;
  for (let i = 0; i < n; i += 2) area += r[i] * r[(i + 3) % n] - r[(i + 2) % n] * r[i + 1];
  for (let i = 0; i < n; i += 2) {
    const j = (i + 2) % n, [a, b] = area > 0 ? [i, j] : [j, i], ax = r[a] / 10, ay = r[a + 1] / 10, dx = r[b] / 10 - ax, dy = r[b + 1] / 10 - ay, L = Math.hypot(dx, dy);
    if (L < (art.min ?? 4)) continue; // as wall-art.js does
    let colour, end = 0;
    const pen = (u0, u1, y0, y1) => { if (!(u1 > u0 && y1 > y0 && u0 > -0.01 && u1 < L + 0.01 && y1 < eaves + 0.01)) wrong.push([u0, u1, y0, y1].map((v) => v.toFixed(2)).join(' ')); };
    const flat = (u0, u1, y0, y1) => { pen(u0, u1, y0, y1); if (colour === art.hex) { gates++; if (u0 < end) wrong.push(`overlap at ${u0.toFixed(1)}`); end = u1; } };
    DEPOT.trackGates({ paint: (c) => { colour = c; }, plaster: () => { colour = ''; }, brick: () => { colour = ''; }, quad: () => {}, flat, pane: pen, box: pen }, art, { ax, ay, ux: dx / L, uy: dy / L, L, foot: -0.5, eaves, ground: () => 0, turns: [true, true] });
  }
  return { gates, wrong };
}
/** Is the point in the ring, or within half a metre of its edge? */
const within = (r, x, y) => inside(r, x, y) || r.some((_, i) => i % 2 === 0 && distSqToSegment(x, y, r[i], r[i + 1], r[(i + 2) % r.length], r[(i + 3) % r.length]) < 25);
const near = ([x, z], list) => list.some(([a, b]) => Math.hypot(a - x, b - z) < 0.5);

check('every list of tracks belongs to a hall', Object.keys(TRACKS).sort().join() === Object.keys(HALLS).sort().join(), Object.keys(TRACKS).join(', '));
for (const [name, middles] of Object.entries(HALLS)) {
  const meets = [], looks = [], sunk = [], wrong = [];
  let gates = 0;
  for (const [x, z] of middles) {
    const hall = buildings.find((b) => { const [a, c] = boxMiddle(b.r[0]); return Math.hypot(a - x, c - z) < 1.5; });
    if (!hall) { looks.push('no house'); continue; }
    looks.push(hall.look);
    const art = DISTRICT_LOOKS[hall.look]?.art?.find((a) => a.kind === 'trackGates');
    if (art) { const drawn = draw(hall, art); gates += drawn.gates; wrong.push(...drawn.wrong); }
    for (const s of rails) {
      meets.push(...crossings(hall.r[0], s.p).filter((p) => !near(p, HIDDEN)));
      if (s.tu) for (let i = 0; i < s.p.length; i += 2) if (within(hall.r[0], s.p[i], s.p[i + 1])) { sunk.push(`${s.p[i] / 10} ${-s.p[i + 1] / 10}`); break; }
    }
  }
  const bare = meets.filter((p) => !near(p, TRACKS[name])), idle = TRACKS[name].filter((p) => !near(p, meets));
  check(`${name}: a gate for every track, and a track for every gate`, meets.length > 0 && !bare.length && !idle.length, `${meets.length} tracks; without a gate: ${JSON.stringify(bare)}; gates without a track: ${JSON.stringify(idle)}; ${looks.join(', ')}`);
  check(`${name}: they are drawn, inside the wall and below the eaves`, gates === TRACKS[name].length && !wrong.length, `${gates} of ${TRACKS[name].length} gates; ${wrong.slice(0, 3).join(', ') || 'none is wrong'}`);
  check(`${name}: no track dives into a tunnel at the wall`, !sunk.length, sunk.join(', ') || 'none');
}
process.exit(failed ? 1 : 0);
