// The tunnel of the trams is found on the map's tracks, one for each direction, and cut out of them. It checks the cut (src/core/tram-tunnels.js),
// not what is laid along it: if a new map moves the tracks by a metre, rails, wires and crossings are back on the hill, in the court of a hospital.
// And the ground that falls evenly in front of its mouths (src/core/tram-courts.js).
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

const ways = readLayer('roads').segments.filter((s) => s.t !== 'rail').map((s) => ({ ...s, p: flatToXZArray(s.p) }));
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
  // The bare ground has large squares beside small ones. Both sides of the line between them must stay together, or the sky shows through.
  const bare = [], tri = [], x0 = Math.round((c.x + c.fx * 12) / 16) * 16, z0 = Math.floor(c.z / 16) * 16;
  for (const [from, to, step] of [[-64, 0, 3.2], [0, 64, 1.6]]) for (let i = from; i < to - 0.01; i += step) for (let j = -64; j < 63.99; j += step) {
    const n = bare.length / 3;
    for (const [a, b] of [[0, 0], [step, 0], [0, step], [step, step]]) { const x = x0 + i + a, z = z0 + j + b, k = Math.floor((j + b) / 3.2 + 1e-6) * 3.2, f = (j + b - k) / 3.2; bare.push(x, i + a === 0 && f > 0.01 && f < 0.99 ? hill(x, z0 + k) * (1 - f) + hill(x, z0 + k + 3.2) * f : hill(x, z), z); }
    tri.push(n, n + 1, n + 2, n + 2, n + 1, n + 3);
  }
  const { attrs: { position: q }, lists: [list] } = sink(c, hill, { position: { array: Float32Array.from(bare), size: 3 } }, [Uint32Array.from(tri)], null, true), sides = [[], []];
  for (let i = 0; i < list.length; i += 3) {
    const v = [0, 1, 2].map((k) => q.subarray(3 * list[i + k], 3 * list[i + k] + 3)), side = sides[v[0][0] + v[1][0] + v[2][0] < 3 * x0 ? 0 : 1];
    for (const [x, y, z] of v) if (Math.abs(x - x0) < 1e-3 && c.at(x, z)[1] > 2) side.push([z, y]);
  }
  for (const side of sides) side.sort((a, b) => a[0] - b[0]);
  let gap = 0, dugAt = 0;
  for (const [mine, other] of [sides, [sides[1], sides[0]]]) for (const [z, y] of mine) {
    const i = other.findIndex((o) => o[0] >= z - 1e-3), b = other[i], a = other[i - 1];
    if (hill(x0, z) - ground(x0, z) > 0.5) dugAt++;
    if (b && Math.abs(b[0] - z) < 1e-3) gap = Math.max(gap, Math.abs(b[1] - y)); else if (a && b) gap = Math.max(gap, Math.abs(a[1] + (b[1] - a[1]) * (z - a[0]) / (b[0] - a[0]) - y));
  }
  check(dugAt > 10 && gap < 0.02, `${c.name}: large and small squares of the ground stay together where it is lowered, ${gap.toFixed(3)} m apart at most in ${dugAt} places`);
  let over = -Infinity, deepAt = 0; // the bare ground keeps out of what lies on it, also where it was drawn too high or too low on the hill
  for (const i of list) { const [x, y, z] = q.subarray(3 * i, 3 * i + 3); if (c.at(x, z)[1] > 0.01 && hill(x, z) - ground(x, z) > 1.01) { deepAt++; over = Math.max(over, y - ground(x, z)); } }
  check(deepAt > 100 && over < -0.1, `${c.name}: the bare ground lies at least ${(-over * 100).toFixed(0)} cm below the floor in ${deepAt} corners where more than a metre is dug`);
  // The tracks' floor cuts across streets and cycle paths: they may dip there, but not fall into a ditch.
  let ditch = 0, where = 'none';
  for (const { p, c: kind, lv = 0, br, tu } of ways) {
    if (lv || br || tu || kind === 'steps') continue;
    for (let i = 0; i + 3 < p.length; i += 2) {
      const l = Math.hypot(p[i + 2] - p[i], p[i + 3] - p[i + 1]), dx = (p[i + 2] - p[i]) / l, dz = (p[i + 3] - p[i + 1]) / l;
      for (let m = 0; m < l; m += 0.5) {
        const [a, b] = [-1, 1].map((o) => [p[i] + dx * (m + o), p[i + 1] + dz * (m + o)]), dig = [a, b].map(([x, z]) => hill(x, z) - ground(x, z));
        if (Math.max(...dig) < 0.1 || c.at(...a)[1] < 1 || c.at(...b)[1] < 1) continue;
        const fall = Math.abs(ground(...a) - ground(...b)) / 2 - Math.max(0.12, Math.abs(hill(...a) - hill(...b)) / 2);
        if (fall > ditch) { ditch = fall; where = `${a.map(Math.round)}, ${kind}`; }
      }
    }
  }
  check(ditch < 0.02, `${c.name}: streets that cross the lowered ground are at most ${(ditch * 100).toFixed(0)}% steeper than 12% and than the hill was there, at ${where}`);
  // The streets on the hill behind the wall: held at an old height round the mouths, they would run through a hollow.
  let steep = 0, at = 'none';
  for (const { p, lv = 0, br, tu, c: kind } of ways) {
    if (lv || br || tu || kind === 'steps' || kind === 'footway' || kind === 'path') continue;
    for (let i = 0; i + 3 < p.length; i += 2) {
      const l = Math.hypot(p[i + 2] - p[i], p[i + 3] - p[i + 1]), n = Math.ceil(l);
      for (let k = 0; k < n; k++) {
        const x = p[i] + (p[i + 2] - p[i]) * k / n, z = p[i + 1] + (p[i + 3] - p[i + 1]) * k / n, dx = (p[i + 2] - p[i]) / l * 2, dz = (p[i + 3] - p[i + 1]) / l * 2, [u, t] = c.at(x, z);
        if (t > -4 || t < -40 || u < -30 || u > c.width + 30) continue;
        const fall = Math.abs(hill(x + dx, z + dz) - hill(x - dx, z - dz)) / 4;
        if (fall > steep) { steep = fall; at = `${[x, z].map(Math.round)}, ${kind}`; }
      }
    }
  }
  const stairs = [];
  let pit = 0, by = 'none'; // and no pit below a stair there
  for (const { p, c: kind } of ways) {
    const [u, t] = c.at(p[0], p[1]);
    if (kind !== 'steps' || t > -4 || t < -40 || u < -40 || u > c.width + 40) continue;
    const e = p.length, foot = Math.min(hill(p[0], p[1]), hill(p[e - 2], p[e - 1]));
    for (let i = 0; i + 3 < e; i += 2) for (let k = 0; k <= 20; k++) { const x = p[i] + (p[i + 2] - p[i]) * k / 20, z = p[i + 1] + (p[i + 3] - p[i + 1]) * k / 20, d = foot - hill(x, z); if (d > pit) { pit = d; by = [x, z].map(Math.round); } }
    const top = p.slice(-2), rise = hill(...top) - hill(p[0], p[1]);
    stairs.push(`${p.slice(0, 2).map(Math.round)}: ${rise.toFixed(1)}`);
  }
  check(pit < 1, `${c.name}: the ground of stairs behind the wall lies at most ${pit.toFixed(1)} m below their foot, at ${by} (${stairs.join('; ')})`);
  check(steep < 0.25, `${c.name}: streets on the hill behind the wall are at most ${(steep * 100).toFixed(0)}% steep, at ${at}`);
  bend.sort((a, b) => a - b);
  check(Math.abs(whole - left) < 1, `${c.name}: lowering the ground loses ${Math.abs(whole - left).toFixed(2)} of ${whole.toFixed(0)} m2`);
  check(bend.length > 200 && bend[bend.length >> 1] < 0.35, `${c.name}: the sheet follows the new ground, half of ${bend.length} corners within ${bend[bend.length >> 1].toFixed(2)} m`);
}
process.exit(bad ? 1 : 0);
