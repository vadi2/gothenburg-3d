// Where the pieces of a jetty meet: the map has each as a line of its own, and drawn like that their planks, edge beams
// and handrails run through each other.
import { PIER } from './plan.js';

const SAME = 0.3;    // m between two ends that are one place
const TURN = -0.2;   // cosine between two pieces, seen from where they meet: sharper corners get no mitre
const UNDER = 0.012; // m, a side arm lies this much below the walkway it joins, so that only one of the two shows

/** Mitres the ends of pieces that go on into each other, and the bends inside a piece. Side arms slip under. Changes the decks. */
export function joinJetties(decks) {
  const jetties = decks.filter((d) => d.profile === PIER && d.pts.length > 1), ends = [];
  const places = { free: once(0.6), dry: once(1.2) }; // handrail posts and piles so far
  for (const d of jetties) {
    d.places = places;
    const { pts } = d, n = pts.length;
    for (let i = 1; i < n - 1; i++) {
      const a = pts[i - 1], p = pts[i], b = pts[i + 1], l = Math.hypot(p.x - a.x, p.z - a.z) || 1;
      const straight = (p.nx * (p.z - a.z) - p.nz * (p.x - a.x)) / l;
      if (Math.abs(straight) > 0.5) { p.nx /= Math.abs(straight); p.nz /= Math.abs(straight); }
    }
    for (const [p, q, way] of [[pts[0], pts[1], -1], [pts[n - 1], pts[n - 2], 1]]) {
      const l = Math.hypot(q.x - p.x, q.z - p.z) || 1;
      ends.push({ d, p, way, x: (q.x - p.x) / l, z: (q.z - p.z) / l, met: false }); // x, z: away from the joint
    }
  }
  const under = new Set();
  for (const e of ends) {
    if (e.met) continue;
    const here = ends.filter((o) => !o.met && Math.hypot(o.p.x - e.p.x, o.p.z - e.p.z) < SAME);
    for (const o of here) o.met = true;
    let best = TURN, pair = null;
    for (const a of here) for (const b of here) if (a !== b && a.d !== b.d && a.x * b.x + a.z * b.z < best) { best = a.x * b.x + a.z * b.z; pair = [a, b]; }
    const main = pair?.[0] ?? here[0];
    if (pair) {
      const [a, b] = pair;
      // Across the joint: at right angles to the way from one piece into the other, longer the sharper the turn.
      let tx = b.x - a.x, tz = b.z - a.z;
      const l = Math.hypot(tx, tz), wide = 2 / l;
      tx /= l; tz /= l;
      const y = Math.max(a.p.y, b.p.y);
      for (const { p } of pair) {
        const s = Math.sign(p.nx * tz - p.nz * tx) || 1;
        p.nx = tz * s * wide; p.nz = -tx * s * wide; p.y = y;
      }
    }
    for (const o of here) if (!pair?.includes(o) && o !== main) under.add(o.d);
    if (here.length === 1 && jetties.some((d) => d !== e.d && passes(d, e.p))) under.add(e.d);
  }
  for (const d of under) for (const p of d.pts) p.y -= UNDER;
  for (const e of ends) e.p.open = ends.some((o) => o !== e && Math.hypot(o.p.x - e.p.x, o.p.z - e.p.z) < SAME) || jetties.some((d) => d !== e.d && passes(d, e.p));
}

/** Does this piece run through that point? */
function passes({ pts, hw, box }, p) {
  if (p.x < box[0] - 2 || p.x > box[2] + 2 || p.z < box[1] - 2 || p.z > box[3] + 2) return false;
  return pts.some((a, i) => {
    const b = pts[i + 1];
    if (!b) return false;
    const dx = b.x - a.x, dz = b.z - a.z, t = ((p.x - a.x) * dx + (p.z - a.z) * dz) / (dx * dx + dz * dz || 1);
    return t >= 0 && t <= 1 && Math.hypot(p.x - a.x - t * dx, p.z - a.z - t * dz) < hw;
  });
}

/** The parts [from, to] (0 to 1) of the edge at offset o between two samples that lie further than `beyond` m outside the planks of every other deck. */
export function freeParts(a, b, o, d, deckAt, beyond) {
  const at = (t) => mix(a, b, t), p = at(0), q = at(1), n = Math.max(1, Math.ceil(Math.hypot(q.x - p.x + (q.nx - p.nx) * o, q.z - p.z + (q.nz - p.nz) * o) / 0.1));
  const out = [];
  let from = null;
  for (let i = 0; i < n; i++) {
    const m = at((i + 0.5) / n), hit = deckAt(m.x + m.nx * o, m.z + m.nz * o, m.y + 1, d);
    const on = hit && !hit.cap && Math.abs(hit.y - m.y) < 0.6 && Math.sqrt(hit.off) < hit.piece.d.hw + beyond;
    if (on && from !== null) { out.push([from, i / n]); from = null; }
    if (!on && from === null) from = i / n;
  }
  if (from !== null) out.push([from, 1]);
  return out;
}

/** The place between two samples of a deck. */
export const mix = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t, y: a.y + (b.y - a.y) * t, nx: a.nx + (b.nx - a.nx) * t, nz: a.nz + (b.nz - a.nz) * t });

/** Tells whether something stands within r metres already, and if not, remembers this place. */
function once(r) {
  const taken = new Map(), key = (i, j) => i * 65536 + j;
  return (x, z) => {
    const i = Math.floor(x / r), j = Math.floor(z / r);
    for (let a = i - 1; a <= i + 1; a++) for (let b = j - 1; b <= j + 1; b++) if (taken.get(key(a, b))?.some((p) => Math.hypot(p[0] - x, p[1] - z) < r)) return false;
    const k = key(i, j);
    if (taken.has(k)) taken.get(k).push([x, z]); else taken.set(k, [[x, z]]);
    return true;
  };
}
