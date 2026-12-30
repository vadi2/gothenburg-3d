// Raised tram tracks that run into or across each other are level there, and so are they with the railway and the bridges over water beside
// them: otherwise the rails of the lower deck vanish. Plans all bridges like the build does (src/bridges/tram-decks.js). Needs no browser.
// run-all: 7 s
import { readFileSync } from 'node:fs';
import { buildShore } from '../src/bridges/shore.js';
import { openPlan, packPlan } from '../src/bridges/plan.js';
import { terrainField } from '../src/core/terrain-mesh.js';
import { inflate } from '../src/core/unpack.js';
import { clearShips } from '../src/landmarks/afloat.js';
import { readLayer } from './lib/sense.mjs';

let failed = 0;
const check = (name, ok, detail) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} (${detail})`); if (!ok) failed++; };
const data = new URL('../public/data/', import.meta.url), json = (name) => JSON.parse(readFileSync(new URL(name, data)));
const packed = (name) => { const b = readFileSync(new URL(name, data)); return inflate(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const { heightAt } = terrainField(json('terrain.json'), await packed('terrain.bin'), await packed('terrain-fine.bin'));
const { segments } = readLayer('roads'), { buildings } = readLayer('buildings'), { water } = readLayer('water');
clearShips({ buildings, water, segments });
const shore = buildShore(water, json('meta.json').extent_m, heightAt);
const { decks } = openPlan(packPlan({ segments, shore, ground: heightAt, tracks: json('beyond-rails.json').tracks }), segments);

const trams = decks.filter((d) => d.land && d.s.c === 'tram'), railways = decks.filter((d) => d.land && d.rail && d.s.c !== 'tram');
/** The largest step from a raised tram sample to the decks of `others` within `reach` m; more than `apart` m higher or lower is another floor. */
function worst(others, reach, apart) {
  let most = 0, at = '', n = 0;
  for (const d of trams) for (const p of d.pts) if (p.up) for (const o of others) if (o !== d) for (let i = 1; i < o.pts.length; i++) {
    const a = o.pts[i - 1], b = o.pts[i];
    if (Math.min(a.x, b.x) - reach > p.x || Math.max(a.x, b.x) + reach < p.x || Math.min(a.z, b.z) - reach > p.z || Math.max(a.z, b.z) + reach < p.z || (!a.up && !b.up)) continue;
    const dx = b.x - a.x, dz = b.z - a.z, t = ((p.x - a.x) * dx + (p.z - a.z) * dz) / (dx * dx + dz * dz || 1);
    if (t < 0 || t > 1 || Math.hypot(p.x - a.x - dx * t, p.z - a.z - dz * t) > reach) continue;
    const step = Math.abs(a.y + (b.y - a.y) * t - p.y);
    if (step > apart) continue;
    n++;
    if (step > most) { most = step; at = `${Math.round(p.x)}, ${Math.round(p.z)}`; }
  }
  return { most, n, detail: `${most.toFixed(2)} m at ${at}, ${n} places` };
}
/** The same where two decks end in one point. */
function joints(others) {
  let most = 0, at = '', n = 0;
  for (const d of trams) for (const p of [d.pts[0], d.pts.at(-1)]) for (const o of others) if (o !== d) for (const q of [o.pts[0], o.pts.at(-1)]) {
    if (Math.hypot(p.x - q.x, p.z - q.z) > 0.1 || !p.up || !q.up) continue;
    n++;
    if (Math.abs(p.y - q.y) > most) { most = Math.abs(p.y - q.y); at = `${Math.round(p.x)}, ${Math.round(p.z)}`; }
  }
  return { most, n, detail: `${most.toFixed(3)} m at ${at}, ${n} places` };
}
/** The same where a railway on land ends in the middle or at the end of another railway's deck: a switch. */
function switches() {
  let most = 0, at = '', n = 0;
  for (const d of railways) for (const p of [d.pts[0], d.pts.at(-1)]) for (const o of decks) if (o !== d && o.rail && o.s.c !== 'tram') for (const q of o.pts) {
    if (Math.hypot(p.x - q.x, p.z - q.z) > 0.1 || (!p.up && !q.up)) continue;
    n++;
    if (Math.abs(p.y - q.y) > most) { most = Math.abs(p.y - q.y); at = `${Math.round(p.x)}, ${Math.round(p.z)}`; }
  }
  return { most, n, detail: `${most.toFixed(2)} m at ${at}, ${n} places` };
}
/** Between two switches at Olskroken a second track runs beside the viaduct, as high as that. */
function beside() {
  let most = 0, at = '', n = 0;
  const near = (d) => d.pts.filter((p) => p.x > 1940 && p.x < 1994 && p.z < -1455 && p.z > -1507), viaduct = decks.filter((d) => !d.land && d.s.n === 'Godstågsviadukten').flatMap(near);
  for (const p of railways.flatMap(near)) for (const q of viaduct) if (Math.hypot(p.x - q.x, p.z - q.z) < 5) {
    n++;
    if (Math.abs(p.y - q.y) > most) { most = Math.abs(p.y - q.y); at = `${Math.round(p.x)}, ${Math.round(p.z)}`; }
  }
  return { most, n, detail: `${most.toFixed(2)} m at ${at}, ${n} places` };
}
for (const [name, limit, { most, n, detail }] of [
  ['tram decks that cross or part are level', 0.2, worst(trams, 3, 1.2)],
  ['tram decks are level with the railway beside them', 0.2, worst(railways, 6, 1.2)],
  ['tram decks that go on into each other meet', 0.01, joints(trams)],
  ['tram decks meet the bridges over water', 0.15, joints(decks.filter((d) => !d.land && d.rail))],
  ['railway decks that part at a switch are level', 0.2, switches()],
  ['the second track of the viaduct at Olskroken is as high as the first', 0.3, beside()]
]) check(name, n > 0 && most < limit, `at most ${limit} m: ${detail}`);
process.exitCode = failed ? 1 : 0;
