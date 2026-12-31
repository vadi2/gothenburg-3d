// Streets and cycle paths lie level from side to side: measures the ground 4 m to the left and right of the middle of every street, and at both edges of every cycle path and pavement, as the game sees it.
// Needs no browser. What to do if it fails: the heights (terrain.bin) or the streets have changed, so run `python3 pipeline/level_streets.py` again.
import { readFileSync } from 'node:fs';
import { USUAL } from '../src/core/near-kerb.js';
import { KERBED, noPavement, roadWidth } from '../src/core/road-width.js';
import { terrainField } from '../src/core/terrain-mesh.js';
import { inflate } from '../src/core/unpack.js';
import { readLayer } from './lib/sense.mjs';

let failed = 0;
const check = (name, ok, detail) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} (${detail})`); if (!ok) failed++; };
const data = new URL('../public/data/', import.meta.url), packed = (name) => { const b = readFileSync(new URL(name, data)); return inflate(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const land = terrainField(JSON.parse(readFileSync(new URL('terrain.json', data))), await packed('terrain.bin'), await packed('terrain-fine.bin'));
const [west, south, east, north] = JSON.parse(readFileSync(new URL('meta.json', data))).extent_m;
const STREETS = new Set(['motorway', 'trunk', 'primary', 'secondary', 'tertiary', 'residential', 'unclassified', 'living_street', 'service']);
const STEP = 4, SIDE = 4; // m
const LIMIT = 0.0025; // share of all streets, near bridges, tunnels and water most of all
const PATHS = 0.009; // of all cycle paths, likewise; 0.0069 on 25 December, 0.081 before the ground was levelled for them

let all = 0, tilted = 0;
const PAVEMENTS = 0.0046; // of all pavements, likewise; 0.0038 on 31 December
const steep = {}, high = (e, n) => land.heightAt(e, -n);
/** Every place along a street, STEP m apart: calls fn(east, north, tilt, height). side: m from the middle to where the tilt is measured. */
function along({ p }, fn, side = SIDE) {
  for (let i = 0, from = STEP / 2; i + 3 < p.length; i += 2) {
    const [ax, ay, bx, by] = p.slice(i, i + 4).map((v) => v / 10), len = Math.hypot(bx - ax, by - ay);
    if (!len) continue;
    const ux = (bx - ax) / len, uy = (by - ay) / len;
    let t = from;
    for (; t < len; t += STEP) {
      const e = ax + ux * t, n = ay + uy * t;
      fn(e, n, Math.abs(high(e - uy * side, n + ux * side) - high(e + uy * side, n - ux * side)) / (2 * side), high(e, n));
    }
    from = t - len;
  }
}
const streets = readLayer('roads').segments.filter((s) => s.t === 'road' && STREETS.has(s.c) && !s.br && !s.tu);
for (const s of streets) along(s, (e, n, tilt) => {
  if (e < west || e > east || n < south || n > north) return;
  all += STEP;
  if (tilt > 0.12) { tilted += STEP; steep[s.n ?? 'no name'] = (steep[s.n ?? 'no name'] ?? 0) + STEP; }
});
const worst = Object.entries(steep).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([name, m]) => `${name} ${m}`).join(', ');
check('streets tilt no more than 12 % sideways', tilted / all < LIMIT, `${tilted} m of ${Math.round(all / 1000)} km do, at most ${Math.round(LIMIT * all)} m; ${worst}`);

// A cycle path from edge to edge.
let paths = 0, leaning = 0, steepest = 0, where = '';
for (const s of readLayer('roads').segments) {
  if (s.t !== 'road' || !(s.c === 'cycleway' || (s.c === 'path' && s.w)) || s.br || s.tu) continue;
  along(s, (e, n, tilt) => {
    if (e < west || e > east || n < south || n > north) return;
    paths += STEP;
    if (tilt > 0.12) leaning += STEP;
    if (tilt > steepest) { steepest = tilt; where = `${Math.round(e)},${Math.round(-n)}`; }
  }, (s.w ?? 30) / 20);
}
check('cycle paths tilt no more than 12 % sideways', leaning / paths < PATHS, `${leaning} m of ${Math.round(paths / 1000)} km do, at most ${Math.round(PATHS * paths)} m; most ${(steepest * 100).toFixed(0)} % at ${where}`);

// A pavement from the kerb to its back, at its measured or usual width: a hill or a drop that begins behind it must not pull it up or down. Lay-bys are left out, junctions and paved ground up to a house not told apart.
let walked = 0, sloping = 0;
const stretches = [], NEAR = 30; // m: slopes of one street this near each other are told as one
for (const s of streets) {
  if (!KERBED.has(s.c)) continue;
  const half = roadWidth(s) / 2;
  let m = 0; // along the street, for noPavement()
  for (let i = 0; i + 3 < s.p.length; i += 2) {
    const [ax, ay, bx, by] = s.p.slice(i, i + 4).map((v) => v / 10), len = Math.hypot(bx - ax, by - ay);
    for (let t = 1; t < len; t += 2) {
      const ux = (bx - ax) / len, uy = (by - ay) / len, e = ax + ux * t, n = ay + uy * t, none = noPavement(s.np, m + t);
      if (e < west || e > east || n < south || n > north) continue;
      for (const [bit, left] of [[1, 1], [2, -1]]) {
        if (none & bit) continue;
        const wide = s.pv?.[bit - 1] / 10 || USUAL, spot = (d) => [e - uy * left * (half + d), n + ux * left * (half + d)], back = spot(wide - 0.1);
        const tilt = Math.abs(high(...back) - high(...spot(0.2))) / (wide - 0.3);
        walked += 2;
        if (tilt <= 0.2) continue;
        sloping += 2;
        let one = stretches.find((o) => o.n === s.n && Math.hypot(o.e - back[0], o.y - back[1]) < NEAR);
        if (!one) stretches.push(one = { n: s.n, m: 0, tilt: 0 });
        one.m += 2;
        if (tilt > one.tilt) Object.assign(one, { tilt, e: back[0], y: back[1] });
      }
    }
    m += len;
  }
}
const told = stretches.sort((a, b) => b.m * b.tilt - a.m * a.tilt).slice(0, 8).map((o) => `${o.n ?? 'no name'} ${o.m} m, ${(o.tilt * 100).toFixed(0)} % at ${Math.round(o.e)},${Math.round(-o.y)}`).join('; ');
check('pavements tilt no more than 20 % sideways', walked > 5e5 && sloping / walked < PAVEMENTS, `${sloping} m of ${Math.round(walked / 1000)} km do, at most ${Math.round(PAVEMENTS * walked)} m; ${told}`);

// Herkulesgatan below Ramberget, and the roundabout it ends in: the hill begins beside the pavement.
let most = 0, bump = 0, places = 0;
for (const s of streets) {
  if (s.n !== 'Herkulesgatan') continue;
  let one = null, two = null;
  along(s, (e, n, tilt, h) => {
    if (e < -1500 || e > -1330 || n < 630 || n > 775) { one = two = null; return; }
    places++;
    most = Math.max(most, tilt);
    if (two !== null) bump = Math.max(bump, Math.abs(h - 2 * one + two));
    two = one; one = h;
  });
}
check('Herkulesgatan is level below Ramberget', places > 30 && most < 0.08, `at most ${(most * 100).toFixed(1)} % at ${places} places`);
check('and even along its length', bump < 0.3, `it bends by at most ${(bump * 100).toFixed(0)} cm over ${STEP} m`);
process.exit(failed ? 1 : 0);
