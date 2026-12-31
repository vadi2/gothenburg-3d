// Between the two halves of a street that leads to ramps lies an island, and it keeps out of the lanes. Without a browser, in a few seconds.
// Usage: node tests/ramp-islands.mjs
import * as THREE from 'three';
import { surface } from '../src/bike/ground.js';
import { distSqToSegment, flatToXZArray } from '../src/core/geo.js';
import { linesOf, roadWidth } from '../src/core/road-width.js';
import { gameModule } from './lib/game-module.mjs';
import { readLayer } from './lib/sense.mjs';

const { default: islands, plan } = await gameModule('/src/features/ramp-islands.js');

let bad = 0;
const check = (ok, what) => { if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`); };
const { segments } = readLayer('roads'), runs = plan(segments);
const metres = (name) => runs.filter((r) => r[0].s.n === name).reduce((sum, r) => sum + r.length - 1, 0);
for (const [name, least] of [['Leråkersmotet', 50], ['Cassiopejagatan', 100]]) check(metres(name) >= least, `${name} has ${metres(name)} m of island between its halves (if not: run pipeline/road_widths.py again)`);

const roads = segments.filter((s) => s.t === 'road' && !s.tu).map((s) => ({ s, xz: flatToXZArray(s.p), half: roadWidth(s) / 2 }));
const inLane = [], twice = [], all = runs.flat();
for (const q of all) {
  for (const { s, xz, half } of roads) {
    if ((s.lv ?? 0) !== (q.s.lv ?? 0)) continue;
    let d = Infinity;
    for (let i = 0; i + 3 < xz.length; i += 2) if (Math.min(xz[i], xz[i + 2]) < q.x + 15 && Math.max(xz[i], xz[i + 2]) > q.x - 15) d = Math.min(d, distSqToSegment(q.x, q.z, xz[i], xz[i + 1], xz[i + 2], xz[i + 3]));
    const into = half + q.w / 2 - Math.sqrt(d);
    if (into > 0.6) inLane.push(`${s.n ?? s.c} at ${q.x.toFixed(0)},${q.z.toFixed(0)}: ${into.toFixed(1)} m`);
  }
}
runs.forEach((a, i) => runs.slice(i + 1).forEach((b) => { if (a.some((p) => b.some((q) => Math.hypot(p.x - q.x, p.z - q.z) < 0.8))) twice.push(`${a[0].x.toFixed(0)},${a[0].z.toFixed(0)}`); }));
check(!inLane.length, `no island reaches into a road by more than 0.6 m${inLane.slice(0, 12).map((t) => `\n       ${t}`).join('')}`);
check(!twice.length, `none is laid twice ${twice.join(' ')}`);
const total = runs.reduce((sum, r) => sum + r.length - 1, 0), widths = runs.map((r) => r[r.length >> 1].w), streets = new Set(all.map((q) => q.s.n));
check(streets.size >= 7 && total > 350, `${runs.length} islands on ${streets.size} streets, ${total} m in all`);
check(Math.min(...widths) >= 0.4 && Math.max(...widths) <= 2.2, `halfway along they are ${Math.min(...widths).toFixed(1)} to ${Math.max(...widths).toFixed(1)} m wide`);

// How high they lie, in a flat city where every street of a level above 0 is a deck at 5 m, or 12 cm higher if it runs to the west. The height of a deck is that of its asphalt; on the ground that lies 14 cm higher.
const scene = new THREE.Scene(), DECK = 5, up = (s) => (s.lv ?? 0) > 0, deck = (s) => DECK + (s.p.at(-2) < s.p[0] ? 0.12 : 0);
const ctx = { THREE, scene, stats: {}, load: async () => ({ segments }), materials: { use: () => ({ uniforms: {}, glsl: '' }) }, nearestRoad: () => null,
  heightAt: () => 0, groundAt: () => 0, bridges: { heightOn: (s) => (up(s) ? deck(s) : undefined), poolAt: () => null, deckUnder: () => null } };
await islands.init(ctx);
const drawn = ctx.stats.rampIslands.length ? scene.children[0].children.map((m) => { m.geometry.computeBoundingBox(); return m.geometry.boundingBox; }) : [];
const tops = drawn.map((b) => b.max.y), sunk = drawn.every((b) => b.min.y < (b.max.y > 3 ? DECK : 0.14));
check(tops.some((y) => y > 3) && tops.every((y) => Math.abs(y - 0.23) < 1e-3 || Math.abs(y - DECK - 0.21) < 1e-3) && sunk, 'each stands on its asphalt, 9 cm high, on the ground and on decks');
const across = all.filter((q) => up(q.s) && up(q.other) && q.w > 0.8).map((q) => [q.s, q.other].map((s, i) => { const o = (i - 0.5) * 0.98 * q.w; return ctx.islandAt(q.x + q.nx * o, q.z + q.nz * o, DECK) - deck(s); })).filter((pair) => pair.every((h) => h > -1)); // not where none is laid, because the height steps there
check(across.length > 10 && across.flat().every((h) => Math.abs(h - 0.09) < 0.02), 'and between two decks of different height each side stands on its own');
const on = all.find((q) => !up(q.s) && q.w > 0.6);
check(Math.abs(surface(ctx, on.x, 0, on.z) - 0.23) < 1e-3 && surface(ctx, on.x, 10, on.z) === surface(ctx, on.x + 500, 10, on.z), 'the bike rides on top of it, and not when it is on a bridge above');

const dashes = (s) => linesOf({ t: 'road', c: 'unclassified', w: 70, p: [0, 0, 500, 0], ...s }).filter((l) => l.gap).length;
check(dashes({ ow: 1, ln: 2 }) === 1 && !dashes({ ow: 1, ln: 1 }) && !dashes({}), 'a one-way street of two lanes has dashes between them; one of a single lane and a back street for both directions have none');
process.exit(bad ? 1 : 0);
