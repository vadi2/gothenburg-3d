// Where streets meet on a ramp, the junction is one surface: the street that goes straight on keeps its slope, and the others are as
// high as it is for as long as they lie within its width. Each climbing by its own way from the point where the middles meet, there
// was a step of up to 1.8 m right across the junction. No three.js.
import { roadWidth } from '../core/road-width.js';

const FAR = 60;      // m from the junction up to which two streets still share a surface
const HIGHER = 0.3;  // m that it goes up at most where a footpath lies beside a slip road
const EASE = 0.04;   // slope that a street gets on top of its own on the way back to its own height, if there is room,
const MOST = 0.09;   // and at most,
const STEEP = 0.14;  // its own slope included: where that is not enough, a part of the step stays
const DEEPER = 0.3;  // m that a street comes down at most where something passes below

/** drawn: [{ s, at, pts }], at being its vertices, and the samples in pts with `keep` the same in that order. below(p, r, ux, uz):
 *  does something pass below the sample p, within r, across the way (ux, uz)? pathAt(x, z, r): is there a footpath
 *  within r that would have to rise as well? Changes y, adds samples. */
export function levelJoints(drawn, ground, below, pathAt) {
  const met = new Map(), width = new Map(drawn.map((d) => [d, roadWidth(d.s) / 2]));
  for (const d of drawn) {
    let k = 0;
    for (const p of d.pts) if (p.keep) { const n = d.at[k++], l = met.get(n); if (l) l.push({ d, p }); else met.set(n, [{ d, p }]); }
  }
  const nodeOf = new Map();
  for (const [n, l] of met) for (const { p } of l) nodeOf.set(p, n);

  /** The samples from p on along d, and on into the streets that follow. far: m; past: also past junctions, straight on. */
  const walk = (d, p, dir, far, past) => {
    const out = [{ d, at: [p], x: p.x, z: p.z, run: 0 }];
    for (let i = d.pts.indexOf(p) + dir, run = 0; run < far;) {
      const last = out[out.length - 1], q = d.pts[i];
      if (q) {
        run += Math.hypot(q.x - last.x, q.z - last.z);
        out.push({ d, at: [q], x: q.x, z: q.z, run });
        i += dir;
        const n = nodeOf.get(q);
        if (n && n.links.length > 2 && !past) break;
        continue;
      }
      const n = nodeOf.get(last.at[0]), own = d, before = out[out.length - 2];
      const next = (met.get(n) ?? []).filter((o) => o.d !== own).flatMap((o) => [1, -1].map((way) => ({ ...o, way, q: o.d.pts[o.d.pts.indexOf(o.p) + way] }))).filter((o) => o.q);
      if (!before || !next.length || (!past && n.links.length !== 2)) break;
      const straight = (o) => cos(last.x - before.x, last.z - before.z, o.q.x - last.x, o.q.z - last.z);
      const on = next.reduce((a, b) => (straight(b) > straight(a) ? b : a));
      if (straight(on) < 0.5) break;
      last.at.push(on.p);
      d = on.d; dir = on.way; i = d.pts.indexOf(on.p) + dir;
    }
    return out;
  };

  for (const last of [false, false, true]) for (const [n, list] of met) {
    if (n.links.length < 3 || list[0].p.y - list[0].p.base < 0.05) continue;
    const ways = list.flatMap(({ d, p }) => [1, -1].flatMap((dir) => { const q = d.pts[d.pts.indexOf(p) + dir]; return q ? [{ d, p, dir, x: q.x - p.x, z: q.z - p.z }] : []; }));
    if (ways.length < 3) continue;
    // Straight on, and wide.
    let main = null, best = -Infinity;
    for (const a of ways) for (const b of ways) if (a !== b) {
      const same = a.d === b.d || (a.d.s.n && a.d.s.n === b.d.s.n && a.d.s.c === b.d.s.c), links = (a.d.s.sc === 'link') + (b.d.s.sc === 'link');
      const score = -cos(a.x, a.z, b.x, b.z) + 0.05 * (width.get(a.d) + width.get(b.d)) + (same ? 0.2 : 0) - 0.2 * links;
      if (score > best) { best = score; main = [a, b]; }
    }
    const roads = main.map((w) => walk(w.d, w.p, w.dir, FAR, true));
    for (const w of ways) if (!main.includes(w)) settle(walk(w.d, w.p, w.dir, 4 * FAR, false), roads, last);
  }

  /** Lays the street `way` on the surface of `roads` as far as it lies on them. */
  function settle(way, roads, last) {
    const half = width.get(way[0].d);
    /** Is (x, z) on them, the street running along (ux, uz) there? Their height. */
    const on = (x, z, ux, uz) => {
      let off = Infinity, y = null;
      for (const road of roads) for (let i = 1; i < road.length; i++) {
        const a = road[i - 1], b = road[i], dx = b.x - a.x, dz = b.z - a.z, t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz || 1)));
        const o = Math.hypot(x - a.x - dx * t, z - a.z - dz * t), p = a.at[a.at.length - 1].y, q = b.at[0].y;
        if (o < off) { off = o; y = o < width.get(b.d) + (Math.abs(cos(ux, uz, dx, dz)) > 0.8 ? half : 0) ? p + (q - p) * t : null; }
      }
      return y;
    };
    const dir = (i) => { const a = way[Math.max(0, i - 1)], b = way[Math.min(way.length - 1, i + 1)]; return [b.x - a.x, b.z - a.z]; };
    const to = [way[0].at[0].y];
    let i = 1;
    for (; i < way.length && way[i].run < FAR; i++) { const y = on(way[i].x, way[i].z, ...dir(i)); if (y === null) break; to.push(y); }
    if (i === way.length || way[i].run >= FAR) return; // beside it all the way: see levelMerges in raised.js
    // Where it leaves them, between two samples.
    const a = way[i - 1], b = way[i], ya = a.at[a.at.length - 1].y, yb = b.at[0].y, u = b.x - a.x, v = b.z - a.z;
    let t = 0, edge = to[i - 1];
    for (let step = 0.5; step > 0.02; step /= 2) { const y = on(a.x + u * (t + step), a.z + v * (t + step), u, v); if (y !== null) { t += step; edge = y; } }
    const run = a.run + (b.run - a.run) * t, by = edge - (ya + (yb - ya) * t);
    if (to.every((y, k) => Math.abs(y - way[k].at[0].y) < 0.03) && Math.abs(by) < 0.03) return;
    // It comes down only as far as to where something passes below.
    let room = way[way.length - 1].run - run, part = 1;
    if (by < 0) for (let k = 1; k < way.length && way[k].run - run < Math.min(room, Math.max(10, -by / EASE)); k++) if (below(way[k].at[0], half, ...dir(k))) {
      if (k < i) part = Math.min(1, -DEEPER / by); else room = Math.max(0, way[k].run - run);
    }
    // The pavement of a street goes up with it; the paths beside a slip road go their own way.
    const ease = Math.min(room, Math.max(10, by / EASE)), rises = (p, k) => (k < i ? to[k] - p.at[0].y : by * (1 - (p.run - run) / ease));
    if (by > HIGHER && way.some((p, k) => k && p.d.s.sc === 'link' && p.run < run + ease && rises(p, k) > HIGHER && pathAt(p.x, p.z, half + 3))) part = HIGHER / by;
    const long = Math.min(room, Math.max(10, Math.abs(by) / EASE));
    part = Math.min(part, (MOST * long) / (Math.abs(by) || 1));
    for (let k = i, p = { run, y: ya + (yb - ya) * t }; k < way.length && p.run < run + long; p = { run: way[k].run, y: way[k].at[0].y }, k++) {
      const own = (way[k].at[0].y - p.y) / (way[k].run - p.run || 1), more = -by / long;
      if (own * more > 0 && way[k].run - p.run > 0.5) part = Math.min(part, Math.max(0, STEEP - Math.abs(own)) / Math.abs(more));
    }
    if (part < 1 && (!last || part < 0.1)) return;
    way.forEach((p, k) => {
      if (k && p.run < run + long) for (const q of p.at) q.y = Math.max(q.base, q.y + part * (k < i ? to[k] - q.y : by * (1 - (p.run - run) / long)));
    });
    if (t > 0.05) {
      const p = { x: a.x + u * t, z: a.z + v * t, keep: false }, { pts } = b.d, k = pts.indexOf(b.at[0]), j = pts.indexOf(a.at[a.at.length - 1]);
      p.base = ground(p.x, p.z); p.y = Math.max(p.base, edge - (1 - part) * by);
      if (Math.abs(k - j) === 1) pts.splice(Math.max(k, j), 0, p);
    }
  }
}

const cos = (ax, az, bx, bz) => (ax * bx + az * bz) / (Math.hypot(ax, az) * Math.hypot(bx, bz) || 1);
