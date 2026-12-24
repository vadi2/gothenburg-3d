// Streets lie level from side to side: measures the ground 4 m to the left and right of the middle of every street, as the game sees it.
// Needs no browser. What to do if it fails: the heights (terrain.bin) or the streets have changed, so run `python3 pipeline/level_streets.py` again.
import { readFileSync } from 'node:fs';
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

let all = 0, tilted = 0;
const steep = {}, high = (e, n) => land.heightAt(e, -n);
/** Every place along a street, STEP m apart: calls fn(east, north, tilt, height). */
function along({ p }, fn) {
  for (let i = 0, from = STEP / 2; i + 3 < p.length; i += 2) {
    const [ax, ay, bx, by] = p.slice(i, i + 4).map((v) => v / 10), len = Math.hypot(bx - ax, by - ay);
    if (!len) continue;
    const ux = (bx - ax) / len, uy = (by - ay) / len;
    let t = from;
    for (; t < len; t += STEP) {
      const e = ax + ux * t, n = ay + uy * t;
      fn(e, n, Math.abs(high(e - uy * SIDE, n + ux * SIDE) - high(e + uy * SIDE, n - ux * SIDE)) / (2 * SIDE), high(e, n));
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
