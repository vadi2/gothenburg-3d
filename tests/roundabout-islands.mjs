// run-all: 2 s
// Nobody walks on the island of a roundabout: no street that goes round one has a pavement on that side (pipeline/no_pavements.py). Without a browser.
import { registerHooks } from 'node:module';
import { readLayer } from './lib/sense.mjs';
registerHooks({ load: (url, context, next) => next(url, url.endsWith('.json') ? { ...context, importAttributes: { type: 'json' } } : context) });
const { KERBED, noPavement } = await import('../src/core/road-width.js');

const ROUND = 0.85, AROUND = 250, PIECES = 14; // 1 is a circle; m round the island; pieces of street at most
const streets = readLayer('roads').segments.filter((s) => s.t === 'road' && s.ow && KERBED.has(s.c) && !s.tu)
  .map((s) => ({ np: s.np, pts: s.p.reduce((o, v, i) => (i & 1 ? o[o.length - 1].push(v / 10) : o.push([v / 10]), o), []) }));
const key = (p) => p.join(), from = new Map();
for (const s of streets) from.set(key(s.pts[0]), [...(from.get(key(s.pts[0])) ?? []), s]);
const turn = (a, b) => { // how far to the left b sets off from the end of a
  const [p, q] = a.pts.slice(-2), [r, t] = b.pts, d = Math.atan2(t[1] - r[1], t[0] - r[0]) - Math.atan2(q[1] - p[1], q[0] - p[0]);
  return Math.atan2(Math.sin(d), Math.cos(d));
};

/** The one-way streets that lead from s back to s, always the one furthest to the left: with the traffic on the right, that is round a roundabout. */
function round(s) {
  const ring = [s];
  while (ring.length <= PIECES) {
    const last = ring.at(-1), next = (from.get(key(last.pts.at(-1))) ?? []).sort((a, b) => turn(last, b) - turn(last, a))[0];
    if (next === s) return ring;
    if (!next || ring.includes(next)) return null;
    ring.push(next);
  }
  return null;
}

const rings = new Map();
for (const s of streets) {
  const ring = round(s);
  if (!ring) continue;
  const pts = ring.flatMap((r) => r.pts.slice(1));
  let area = 0, length = 0;
  pts.forEach(([x, y], i) => { const [u, v] = pts.at(i - 1); area += (u * y - x * v) / 2; length += Math.hypot(x - u, y - v); });
  if (length <= AROUND && (4 * Math.PI * area) / length ** 2 >= ROUND) rings.set(pts.map(key).sort().join(' '), ring);
}
const paved = [...rings.values()].flat().filter(({ np, pts }) => {
  const length = pts.slice(1).reduce((m, p, i) => m + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);
  return [0.05, 0.5, 0.95].some((t) => !(noPavement(np, t * length) & 1));
});
let bad = 0;
const check = (ok, what) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`); if (!ok) bad++; };
check(rings.size > 60, `${rings.size} roundabouts of one-way streets`);
check(!paved.length, `none has a pavement on its island: ${paved.length} streets do ${paved.slice(0, 8).map((s) => `(${s.pts[0][0].toFixed(0)}, ${(-s.pts[0][1]).toFixed(0)})`).join(' ')}`);
process.exit(bad ? 1 : 0);
