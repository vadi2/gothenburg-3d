// What stands along the water in town, after photos (docs/reference/water-and-quays.md): granite posts with a chain on the
// canal, a tube railing where trams run beside it, and a parapet with blocks and a heavy chain where a street follows a small river.
import { distSqToSegment } from '../core/geo.js';
import { roadWidth } from '../core/road-width.js';
import { inParkHarbour } from './park-harbour.js';
import { pillarQuay } from './pillar-quays.js';
import { frihamnenDeck } from './frihamnen-shore.js';
import { PATHS } from './plan.js';
import { SLABS, SLAB_WIDTH } from './moat.js';

// Stenpiren is no stone quay but a concrete deck on pillars, with water running in under it: x0, z0, x1, z1.
const PIER_DECK = [-625, 60, -505, 172];
export const onPierDeck = (x, z) => inside(PIER_DECK, x, z);
// The concrete quay south of the railway bridge at Marieholm, x0, z0, x1, z1: the map gives it to a small river, which has natural banks.
const MARIEHOLM = [1385, -2402, 1499, -2338];
const inside = ([x0, z0, x1, z1], x, z) => x > x0 && z > z0 && x < x1 && z < z1;

const NEAR = 14, BESIDE = 7, STEP = 6; // m from the water: a street or tram on a quay, a street on a river bank; between samples
/** spacing, height above the coping, where the chain hangs and how far it sags; all in m */
const KINDS = {
  chain: { gap: 3.2, chain: 0.5, sag: 0.2 },
  parapet: { gap: 3.1, chain: 0.3, sag: 0.17 },
  rail: { gap: 2 },
};
export const PARAPET = 0.6; // m above the street

/** Gives each piece of shore in town its kind: e.edge = 'chain', 'rail', 'parapet', 'deck' or 'quay' (nothing stands on them) or nothing. */
export function planEdges(shore, segments) {
  for (const s of segments) {
    if (s.tu || s.br || s.lv < 0 || (s.t === 'road' ? PATHS.has(s.c) || s.c === 'cycleway' || s.c === 'service' : s.c !== 'tram')) continue;
    const p = s.p, half = s.t === 'road' ? roadWidth(s) / 2 : 1.3;
    for (let i = 0; i < p.length - 2; i += 2) {
      const ax = p[i] / 10, az = -p[i + 1] / 10, dx = p[i + 2] / 10 - ax, dz = -p[i + 3] / 10 - az, n = Math.ceil(Math.hypot(dx, dz) / STEP);
      for (let k = 0; k < n; k++) {
        const x = ax + (dx * (k + 0.5)) / n, z = az + (dz * (k + 0.5)) / n;
        if (!shore.maybeWater(x, z)) continue;
        for (const e of shore.edgesNear(x, z, NEAR + half)) {
          if (!e.p.low || e.p.harbour || (x - e.mx) * e.nx + (z - e.mz) * e.nz < 0) continue;
          const d = Math.sqrt(distSqToSegment(x, z, e.ax, e.az, e.bx, e.bz)) - half;
          if (d > (e.p.quay ? NEAR : BESIDE)) continue;
          if (!e.p.quay) e.edge = 'parapet'; else if (s.t === 'rail') e.edge = 'rail'; else e.edge ??= 'chain';
        }
      }
    }
  }
  for (const e of shore.edges) if (e.p.harbour && (onPierDeck(e.mx, e.mz) || pillarQuay(e.mx, e.mz) || frihamnenDeck(e.mx, e.mz))) e.edge = 'deck';
  // No odd piece between two alike, and none that stands alone.
  const runs = runsOf(shore.edges);
  for (let i = 1; i < runs.length - 1; i++) {
    const [a, b, c] = [runs[i - 1], runs[i], runs[i + 1]];
    if (b.length < 4 && a[0].edge && a[0].edge === c[0].edge && follows(a[a.length - 1], b[0]) && follows(b[b.length - 1], c[0])) for (const e of b) e.edge = a[0].edge;
  }
  for (const r of runsOf(shore.edges)) if (r[0].edge && lengthOf(r) < 20) for (const e of r) e.edge = undefined;
  for (const e of shore.edges) if (inParkHarbour(e.mx, e.mz) || inside(MARIEHOLM, e.mx, e.mz)) e.edge = 'quay';
}

const follows = (a, b) => a.p === b.p && Math.abs(a.bx - b.ax) + Math.abs(a.bz - b.az) < 0.01;
const lengthOf = (r) => r.reduce((l, e) => l + Math.hypot(e.bx - e.ax, e.bz - e.az), 0);

/** Pieces of shore that follow each other and are of one kind. */
function runsOf(edges) {
  const runs = [];
  let last = null;
  for (const e of edges) {
    if (last && last.edge === e.edge && follows(last, e)) runs[runs.length - 1].push(e); else runs.push([e]);
    last = e;
  }
  return runs;
}

/**
 * Draws them. open(x, z): nothing may stand here, because a bridge, stairs or a jetty begins. coping: height of the wall's top
 * above the street. posts and tubes: flat [x, y, z, 1, ...] for instances; chains: a Soup drawn with see-through links.
 */
export function drawEdges(shore, structure, chains, posts, tubes, coping, open) {
  for (const run of runsOf(shore.edges)) {
    const kind = run[0].edge;
    if (!KINDS[kind]) continue;
    const k = KINDS[kind], total = lengthOf(run), n = Math.max(1, Math.round((total - 0.8) / k.gap)), step = (total - 0.8) / n;
    let i = 0, from = 0, last = null;
    for (let j = 0; j <= n; j++) {
      const at = 0.4 + j * step;
      let e = run[i], l = Math.hypot(e.bx - e.ax, e.bz - e.az);
      while (at > from + l && i < run.length - 1) { from += l; e = run[++i]; l = Math.hypot(e.bx - e.ax, e.bz - e.az); }
      const flat = e.side === 'wall', back = flat && kind === 'chain'; // by the moat the posts stand in the setts behind the slabs
      const t = Math.min(1, (at - from) / l), off = back ? SLAB_WIDTH + 0.1 : 0.19, x = e.ax + (e.bx - e.ax) * t + e.nx * off, z = e.az + (e.bz - e.az) * t + e.nz * off;
      const y = e.g + (kind === 'parapet' ? PARAPET : back ? 0.02 : flat ? SLABS : coping);
      if (open(x, z) || open(x + e.nx * 1.2, z + e.nz * 1.2) || open(x - e.nx * 1.2, z - e.nz * 1.2)) { last = null; continue; }
      const p = { x, y, z };
      if (kind === 'parapet') block(structure, p, e);
      else (kind === 'rail' ? tubes : posts).push(x, y, z, 1);
      if (last && kind === 'rail') for (const h of [0.36, 0.74]) structure.beam([last.x, last.y + h, last.z], [x, y + h, z], 0.026, 0.026, 'iron');
      else if (last) chain(chains, last, p, k);
      last = p;
    }
  }
}

/** A square block of granite with slanted sides. */
function block(structure, { x, y, z }, e) {
  const ring = (h, r) => [[-r, -r], [r, -r], [r, r], [-r, r]].map(([s, t]) => [x + e.nx * s - e.nz * t, y + h, z + e.nz * s + e.nx * t]);
  const a = ring(-0.02, 0.23), b = ring(0.4, 0.16);
  for (let i = 0; i < 4; i++) { const k = (i + 1) % 4; structure.quad(...a[k], ...a[i], ...b[i], ...b[k], 'post'); }
  structure.quad(...b[0], ...b[1], ...b[2], ...b[3], 'post');
}

/** A chain hanging between two posts: two crossed ribbons, on which the shader cuts out the links. */
function chain(chains, a, b, { chain: h, sag }) {
  const N = 5, R = 0.05, l = Math.hypot(b.x - a.x, b.z - a.z) || 1, nx = -((b.z - a.z) / l) * R, nz = ((b.x - a.x) / l) * R;
  const at = (i) => { const t = i / N; return [a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t + h - 4 * sag * t * (1 - t), a.z + (b.z - a.z) * t]; };
  for (let i = 0; i < N; i++) {
    const [px, py, pz] = at(i), [qx, qy, qz] = at(i + 1), s = (i / N) * l, e = ((i + 1) / N) * l;
    chains.quad(px, py - R, pz, qx, qy - R, qz, qx, qy + R, qz, px, py + R, pz, 'chain');
    chains.links(s, e, 0);
    chains.quad(px - nx, py, pz - nz, qx - nx, qy, qz - nz, qx + nx, qy, qz + nz, px + nx, py, pz + nz, 'chain');
    chains.links(s, e, 1);
  }
}
