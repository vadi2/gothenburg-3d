// The tunnel of the trams is found on the map's tracks, one for each direction, and cut out of them. It checks the cut (src/core/tram-tunnels.js),
// not what is laid along it: if a new map moves the tracks by a metre, rails, wires and crossings are back on the hill, in the court of a hospital.
// And the level ground in front of its mouths (src/core/tram-courts.js).
import { readFileSync } from 'node:fs';
import { TUNNELS, tunnelIn, outsideTunnel } from '../src/core/tram-tunnels.js';
import { findCourts, dug, sink, tubesOf, wallSpan, nearestCourt } from '../src/core/tram-courts.js';
import { flatToXZArray } from '../src/core/geo.js';
import { terrainField } from '../src/core/terrain-mesh.js';
import { inflate } from '../src/core/unpack.js';
import { readLayer } from './lib/sense.mjs';

let bad = 0;
const check = (ok, text) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${text}`); if (!ok) bad++; };
const length = (xz) => { let m = 0; for (let i = 2; i < xz.length; i += 2) m += Math.hypot(xz[i] - xz[i - 2], xz[i + 1] - xz[i - 1]); return m; };

const tracks = readLayer('roads').segments.filter((s) => s.c === 'tram').map((s) => ({ s, xz: flatToXZArray(s.p) }));
const through = tracks.map((t) => ({ ...t, hole: tunnelIn(t.xz) })).filter((t) => t.hole);
check(through.length === TUNNELS.length, `${through.length} tracks run through a tunnel, ${TUNNELS.length} expected`);
check(through.every((t) => t.s.lv < 0), 'all of them are below level 0 on the map');
for (const { xz, hole } of through) {
  const parts = outsideTunnel(xz), left = parts.reduce((m, p) => m + length(p), 0), inside = hole[1] - hole[0];
  check(inside > 1000, `a tunnel of ${inside.toFixed(0)} m`);
  check(parts.length === 2 && Math.abs(left + inside - length(xz)) < 0.1, `${left.toFixed(0)} m of rails outside it, at ${parts.length} ends`);
}
const doubled = [...through[0].xz].flatMap((v, i, a) => (i % 2 ? [] : [v, a[i + 1], v, a[i + 1]]));
check(Math.abs(tunnelIn(doubled)[1] - through[0].hole[1]) < 0.01, 'points that the map repeats do not move the mouths');

// ---------- The ground in front of the mouths.
const open = async (name) => { const b = readFileSync(`public/data/${name}`); return inflate(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const { heightAt: hill } = terrainField(JSON.parse(readFileSync('public/data/terrain.json')), await open('terrain.bin'), await open('terrain-fine.bin'));
const lines = tracks.map((t) => t.xz), courts = findCourts(lines), ground = dug(courts, hill), tubes = tubesOf(courts, lines);
check(courts.length === 2 && tubes.length === 4, `${courts.length} walls with ${tubes.length} openings, 2 and 4 expected`);
for (const c of courts) {
  let climb = 0, was = 0, roof = Infinity; // climb: m the track lies off its even slope towards the wall
  for (const p of c.tracks) for (let i = 0, m = 0; i + 3 < p.length && m < c.reach; i += 2) {
    const l = Math.hypot(p[i + 2] - p[i], p[i + 3] - p[i + 1]), n = Math.ceil(l);
    for (let k = 0; k < n && m + l * k / n < c.reach; k++) { const x = p[i] + (p[i + 2] - p[i]) * k / n, z = p[i + 1] + (p[i + 3] - p[i + 1]) * k / n; const slope = c.level + c.grade * Math.max(0, c.at(x, z)[1]); climb = Math.max(climb, Math.abs(ground(x, z) - slope)); was = Math.max(was, hill(x, z) - slope); }
    m += l;
  }
  check(climb < 0.3 && was > 3 && c.grade < 0.06, `${c.name}: the tracks fall evenly towards the wall by ${(c.grade * 100).toFixed(1)}%, ${climb.toFixed(2)} m off at most; the hill itself lies ${was.toFixed(1)} m above that`);
  for (const { xz, y } of tubes) if (y === c.level) for (let i = 0; i < xz.length; i += 2) if (c.at(xz[i], xz[i + 1])[1] < -4) roof = Math.min(roof, hill(xz[i], xz[i + 1]) - y);
  check(roof > 5.9, `${c.name}: at least ${roof.toFixed(1)} m of height from the track to the hill above, 5.9 needed`);
  let edge = 0; // nothing is dug where the box ends, so that no step is left
  for (let u = -80; u < c.width + 80; u++) for (const [a, t] of [[u, 63], [-80, u], [c.width + 80, u]]) { const x = c.x + c.ux * a + c.fx * t, z = c.z + c.uz * a + c.fz * t; if (c.at(x, z)[1] > 0) edge = Math.max(edge, hill(x, z) - ground(x, z)); }
  check(edge < 0.01, `${c.name}: ${edge.toFixed(2)} m dug at the edge of the place`);

  // The ground is cut at the wall's back, so it must reach as far as anything is dug there.
  const [from, to] = wallSpan(c, hill, -2.5, c.width + 2.5);
  let slit = 0;
  for (let o = 0; o < 40; o += 0.1) for (const u of [from - o, to + o]) for (const t of [c.behind, 0, c.deep]) { const x = c.x + c.ux * u + c.fx * t, z = c.z + c.uz * u + c.fz * t; slit = Math.max(slit, hill(x, z) - ground(x, z)); }
  check(slit < 0.15, `${c.name}: ${slit.toFixed(2)} m of cut earth beside the wall`);
  const mine = tubes.filter(({ y }) => y === c.level);
  check(mine.length === 2 && mine.every(({ xz }) => nearestCourt(courts, ...xz.slice(-2)) === c), `${c.name}: trams keep its height to the end of the part that is drawn`);

  // A sheet that lies half a metre above the hill lies as much above the new ground afterwards, with nothing missing.
  const pos = [], idx = [], N = 41, D = 4;
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const x = c.x + (i - N / 2) * D, z = c.z + (j - N / 2) * D; pos.push(x, hill(x, z) + 0.5, z); }
  for (let i = 0; i + 1 < N; i++) for (let j = 0; j + 1 < N; j++) { const a = i * N + j; idx.push(a, a + 1, a + N, a + N, a + 1, a + N + 1); }
  const flat = (p, l) => { let a = 0; for (let i = 0; i < l.length; i += 3) { const [q, r, s] = [3 * l[i], 3 * l[i + 1], 3 * l[i + 2]]; a += ((p[r + 2] - p[q + 2]) * (p[s] - p[q]) - (p[r] - p[q]) * (p[s + 2] - p[q + 2])) / 2; } return a; };
  const made = sink(c, hill, { position: { array: Float32Array.from(pos), size: 3 } }, [Uint32Array.from(idx)]), p = made.attrs.position, all = made.lists[0], bend = [];
  const whole = flat(pos, idx), left = flat(p, all);
  for (const i of all) { const x = p[3 * i], z = p[3 * i + 2], [u, t] = c.at(x, z); if (t > 0.01 && u > -1 && u < c.width + 1 && t < 20) bend.push(Math.abs(p[3 * i + 1] - 0.5 - ground(x, z))); }
  // Packed normals (pack-geometry.js) come out as the plain ones do.
  const up = (Type, full) => ({ array: Type.from(pos, (_, i) => (i % 3 === 1 ? full : 0)), size: 3, full }), lit = ([Type, full]) => sink(c, hill, { position: { array: Float32Array.from(pos), size: 3 }, normal: up(Type, full) }, [Uint32Array.from(idx)]).attrs.normal;
  const plain = lit([Float32Array, 1]), packed = lit([Int16Array, 32767]), off = plain.reduce((m, v, i) => Math.max(m, Math.abs(v - packed[i] / 32767)), 0);
  check(plain.length > pos.length && off < 1e-4, `${c.name}: packed light on the lowered ground is at most ${off.toExponential(1)} off`);
  bend.sort((a, b) => a - b);
  check(Math.abs(whole - left) < 1, `${c.name}: lowering the ground loses ${Math.abs(whole - left).toFixed(2)} of ${whole.toFixed(0)} m2`);
  check(bend.length > 200 && bend[bend.length >> 1] < 0.35, `${c.name}: the sheet follows the new ground, half of ${bend.length} corners within ${bend[bend.length >> 1].toFixed(2)} m`);
}
process.exit(bad ? 1 : 0);
