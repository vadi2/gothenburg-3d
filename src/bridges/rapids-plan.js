// The rapids in Liseberg: how high the water stands along the course, where it breaks white, how a raft goes down it. Outline and middle: water.json (pipeline/rapids.py).
// The fall is read off the city's laser scan (the empty channel, about half a metre below the water): 2.2 m from the lift in the east to the turquoise bay. Where it is white is a guess.
// No three.js or ctx here: the test reads it too.
import { pointInRing } from '../core/geo.js';

export const isRapids = (w) => w.c === 'rapids';

// [m along the middle, height of the water]
const LEVELS = [[0, 2.62], [40, 2.55], [90, 2.3], [130, 2.05], [160, 1.85], [190, 1.6], [220, 1.35], [245, 0.85], [262, 0.66], [300, 0.62], [330, 0.56], [345, 0.45], [Infinity, 0.45]];
// Where it breaks: [m along, how far on it is white, how white]
const BREAKS = [[8, 14, 0.9], [38, 10, 0.6], [62, 16, 0.8], [96, 12, 0.7], [121, 14, 0.9], [150, 9, 0.6], [172, 14, 0.9], [204, 12, 0.7], [226, 18, 1], [262, 10, 0.6], [283, 15, 0.9], [312, 10, 0.6], [330, 14, 1], [388, 12, 0.35], [424, 16, 0.4]];
export const PAINTED = 359.5; // m along: from there on the floor is painted turquoise

const lerp = (rows, s, k) => { let i = 1; while (rows[i][0] < s) i++; const [a, b] = [rows[i - 1], rows[i]], t = b[0] === Infinity ? 0 : Math.max(0, (s - a[0]) / (b[0] - a[0])); return a[k] + (b[k] - a[k]) * t; };
export const levelAt = (s) => lerp(LEVELS, s, 1);
/** 0 smooth to 1 white: sudden where the water breaks, then slowly calmer. */
export const whiteAt = (s) => Math.max(0, ...BREAKS.map(([from, long, most]) => most * Math.min(1, Math.max(0, (s - from + 1.5) / 1.5)) * Math.max(0, 1 - Math.max(0, s - from) / long)));

/** Points every metre along the middle: { x, z, s, dx, dz }, (dx, dz) downstream; its corners are rounded. */
export function alongRapids(w) {
  const p = [], m = w.l.map((v, i) => (i % 2 ? -v : v) / 10);
  for (let i = 0; i < m.length; i += 2) p.push([m[i], m[i + 1]]);
  const cum = [0];
  for (let i = 1; i < p.length; i++) cum.push(cum[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
  const long = cum.at(-1), rows = p.map((q, i) => [cum[i], ...q]), n = Math.round(long), out = [];
  for (let i = 0; i <= n; i++) {
    const s = (i / n) * long, r = Math.min(s, long - s, 3), q = [-1, -0.5, 0, 0.5, 1].map((k) => Math.min(long, s + k * r));
    out.push({ s, x: q.reduce((sum, a) => sum + lerp(rows, a, 1), 0) / 5, z: q.reduce((sum, a) => sum + lerp(rows, a, 2), 0) / 5 });
  }
  out.forEach((o, i) => { const a = out[Math.max(0, i - 1)], b = out[Math.min(n, i + 1)], l = Math.hypot(b.x - a.x, b.z - a.z); o.dx = (b.x - a.x) / l; o.dz = (b.z - a.z) / l; });
  return out;
}

/** Finds where along the course x, z lies (in it or on its shore): { s: m along, off: m from the middle }. rings: its shores, [x, z, ...]. Two lanes run side by side, so the nearest middle in sight counts. */
export function stations(line, rings) {
  const crosses = (ax, az, bx, bz) => rings.some((r) => {
    for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) {
      const px = r[j], pz = r[j + 1], qx = r[i], qz = r[i + 1];
      if (Math.max(px, qx) < Math.min(ax, bx) || Math.min(px, qx) > Math.max(ax, bx) || Math.max(pz, qz) < Math.min(az, bz) || Math.min(pz, qz) > Math.max(az, bz)) continue;
      const side = (x, z, ux, uz, vx, vz) => (ux - x) * (vz - z) - (uz - z) * (vx - x);
      if (side(ax, az, bx, bz, px, pz) * side(ax, az, bx, bz, qx, qz) < 0 && side(px, pz, qx, qz, ax, az) * side(px, pz, qx, qz, bx, bz) < 0) return true;
    }
    return false;
  });
  return (x, z) => {
    const near = [];
    for (const p of line) if (Math.abs(p.x - x) < 14 && Math.abs(p.z - z) < 14) near.push([Math.hypot(p.x - x, p.z - z), p]);
    near.sort((a, b) => a[0] - b[0]);
    // A corner of the shore lies on it: look from a hand's breadth further in.
    const seen = near.find(([d, p]) => { const t = Math.min(1, 0.1 / (d || 1)); return !crosses(x + (p.x - x) * t, z + (p.z - z) * t, p.x, p.z); }) ?? near[0], p = seen[1];
    const on = Math.max(-1, Math.min(1, (x - p.x) * p.dx + (z - p.z) * p.dz)); // exact, not only to the metre
    return { s: Math.max(0, Math.min(line.at(-1).s, p.s + on)), off: (z - p.z) * p.dx - (x - p.x) * p.dz };
  };
}

const GREENS = [0.05, 0.05, 0.2, 0.2, 0.35, 0.6, 0.6, 0.6]; // `luck` picks the kind, BUSHES in features/yards.js: plain green, one in eight in white flower
/** Shrubs along the banks, as features/yards.js takes them: { x, z, wide, h, luck }. Where each stands is invented; that they close the view all along the course is as on the photos. free(x, z, m): may one stand there, on dry land? */
export function bankShrubs(rings, free) {
  const out = [], hash = (n) => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };
  const wet = (x, z) => pointInRing(x, z, rings[0]) && !rings.slice(1).some((r) => pointInRing(x, z, r));
  let n = 0;
  for (const r of rings) for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) {
    const dx = r[i] - r[j], dz = r[i + 1] - r[j + 1], l = Math.hypot(dx, dz);
    for (let d = 0.6; d < l; d += 1.9) for (const side of [-1, 1]) for (const row of [1.35, 3.1]) {
      n++;
      if (hash(n) < 0.3) continue;
      const m = side * (row + 0.7 * hash(n + 0.3)), x = r[j] + (dx * d) / l - (dz / l) * m, z = r[j + 1] + (dz * d) / l + (dx / l) * m, wide = 1.3 + 1.2 * hash(n + 0.7);
      if (!wet(x, z) && free(x, z, wide / 2) && !out.some((o) => Math.hypot(o.x - x, o.z - z) < (o.wide + wide) * 0.36)) out.push({ x, z, wide, h: wide * (0.5 + 0.35 * hash(n + 0.9)), luck: GREENS[Math.floor(hash(n + 0.5) * GREENS.length)] });
    }
  }
  return out;
}
