// The coaches and wagons on the sidings at Marieholm (src/features/trams/yard-wagons-list.js) stand on tracks that are there, and none in another or in a house.
// Usage: node tests/yard-wagons.mjs   (reads the data only)
import { readFileSync } from 'node:fs';
import { flatToXZArray, pointInRing } from '../src/core/geo.js';
import { SIDINGS } from '../src/features/trams/yard-wagons-list.js';

const read = (name) => JSON.parse(readFileSync(new URL(`../public/data/${name}.json`, import.meta.url)));
const tracks = read('beyond-rails').tracks.map((t) => flatToXZArray(t.p)), WIDTH = { H: 5.4 };
let failed = 0;
const check = (name, bad, n) => { console.log(`${bad.length ? 'FAIL' : 'ok  '} ${name} (${bad.length ? bad.slice(0, 8).join('; ') : n})`); if (bad.length) failed++; };

const lost = [], short = [], standing = [];
for (const [[x, z], list] of SIDINGS) {
  const near = (p, i) => Math.hypot(p.at(i) - x, p.at(i + 1) - z) < 2, track = tracks.find((p) => near(p, 0) || near(p, -2));
  if (!track) { lost.push(`${x},${z}`); continue; }
  const pts = [];
  for (let i = 0; i < track.length; i += 2) pts.push([track[i], track[i + 1]]);
  if (!near(track, 0)) pts.reverse();
  const at = (s) => { let i = 1, l; while ((l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])) < s && i < pts.length - 1) { s -= l; i++; } return s > l + 0.5 ? null : [0, 1].map((k) => pts[i - 1][k] + (pts[i][k] - pts[i - 1][k]) * s / l); };
  for (const [kind, from, to] of list) {
    const a = at(from), b = at(to), name = `${kind} at ${from} m of ${x},${z}`;
    if (!a || !b) { short.push(name); continue; }
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), w = (WIDTH[kind] ?? 3) / 2, n = [-(b[1] - a[1]) / l * w, (b[0] - a[0]) / l * w];
    standing.push({ name, ring: [[a[0] + n[0], a[1] + n[1]], [b[0] + n[0], b[1] + n[1]], [b[0] - n[0], b[1] - n[1]], [a[0] - n[0], a[1] - n[1]]] });
  }
}
/** How far two convex shapes reach into each other, in metres; 0 or less: they don't. */
const depth = (p, q) => Math.min(...[p, q].flatMap((r) => r.map((c, i) => {
  const d = r[(i + 1) % r.length], l = Math.hypot(d[0] - c[0], d[1] - c[1]) || 1, n = [-(d[1] - c[1]) / l, (d[0] - c[0]) / l];
  const [a, b] = [p, q].map((s) => s.map((v) => v[0] * n[0] + v[1] * n[1]));
  return Math.min(Math.max(...a) - Math.min(...b), Math.max(...b) - Math.min(...a));
})));
const TOUCH = 0.3; // m: at a switch, and where an outline is a little off
const crossed = standing.flatMap((a, i) => standing.slice(i + 1).filter((b) => depth(a.ring, b.ring) > TOUCH).map((b) => `${a.name} and ${b.name}: ${depth(a.ring, b.ring).toFixed(1)} m`));
const houses = read('far-houses').buildings.map((h) => flatToXZArray(h.r[0])).filter((r) => Math.hypot(r[0] - 2210, r[1] + 3100) < 450);
/** Points all over a vehicle, TOUCH inside its outline. */
const points = ([a, b, , d]) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), w = Math.hypot(d[0] - a[0], d[1] - a[1]), out = []; for (let i = 0; i <= 2 * l; i++) for (const v of [TOUCH / w, 0.5, 1 - TOUCH / w]) { const u = TOUCH / l + (1 - 2 * TOUCH / l) * i / Math.ceil(2 * l); out.push([0, 1].map((k) => a[k] + (b[k] - a[k]) * u + (d[k] - a[k]) * v)); } return out; };
const inside = standing.flatMap(({ name, ring }) => { const h = houses.find((h) => points(ring).some(([x, z]) => pointInRing(x, z, h))); return h ? [`${name}: house at ${Math.round(h[0])},${Math.round(h[1])}`] : []; });
check('every siding is a track of beyond-rails.json', lost, SIDINGS.length);
check('no vehicle stands beyond the end of its track', short, standing.length);
check('none stands in another', crossed, standing.length);
check('none stands in a house', inside, `${houses.length} houses near`);
process.exit(failed ? 1 : 0);
