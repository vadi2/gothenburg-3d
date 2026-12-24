// Tyska bron over Stora Hamnkanalen, 1863: iron girders in three spans on two piers of granite, railings of cast iron
// and eight old lamp posts (docs/reference/water-and-quays.md).
import { lowWater } from '../core/low-water.js';
import { lineOf, pierNose } from './stone.js';

const PIERS = [1 / 3, 2 / 3], HALF = 0.7; // shares of the length; m, half a pier's thickness
const DEEP = 0.62, HAUNCH = 0.3;          // m: the girders between the piers, and how much deeper they are on them
const PANEL = 1.7, RAIL = 1.08, RING = 0.095, INSIDE = 0.12; // m: between two posts, the railing's height, its rings, and from the edge of the deck

export const isIron = (d) => !d.land && !!d.wet && d.s.n === 'Tyska Bron';

/**
 * Draws it between its outer edges, [{ d, side, pts: [{ x, y, z }] }]. Returns where the posts, bars and rings of the railing
 * stand, flat [x, y, z, 1, ...], the direction of the railing, and the lamps as [x, z, ...] in m.
 */
export function drawIron(sides, structure) {
  const out = { posts: [], bars: [], rings: [], turn: 0, lamps: [] };
  if (sides.length !== 2) return out;
  const lines = sides.map((e) => lineOf(e.pts)), water = lowWater(0.1), foot = water - 0.5;
  const across = (k, u) => { // out over the water at this side
    const a = lines[k].at(u), b = lines[1 - k].at(u), l = Math.hypot(a.x - b.x, a.z - b.z);
    return { x: (a.x - b.x) / l, z: (a.z - b.z) / l };
  };
  const N = 48, depth = (u) => {
    const d = Math.min(...PIERS.map((p) => Math.abs(u - p))) * 3; // 0 on a pier
    return DEEP + HAUNCH * Math.max(0, 1 - d / 0.55) ** 2;
  };
  const at = (p, n, o) => [p.x + n.x * o, p.z + n.z * o];
  lines.forEach((line, k) => {
    const n = across(k, 0.5);
    const plate = (a, b, o, la, lb, ha, hb, colour) => {
      const [ax, az] = at(a, n, o), [bx, bz] = at(b, n, o);
      structure.quad(ax, a.y + la, az, bx, b.y + lb, bz, bx, b.y + hb, bz, ax, a.y + ha, az, colour);
    };
    const ledge = (a, b, o0, o1, ya, yb, colour) => {
      const [ax, az] = at(a, n, o1), [bx, bz] = at(b, n, o1), [cx, cz] = at(b, n, o0), [dx, dz] = at(a, n, o0);
      structure.quad(ax, a.y + ya, az, bx, b.y + yb, bz, cx, b.y + yb, cz, dx, a.y + ya, dz, colour);
    };
    for (let i = 0; i < N; i++) {
      const a = line.at(i / N), b = line.at((i + 1) / N), da = -depth(i / N), db = -depth((i + 1) / N);
      plate(a, b, -0.06, da, db, 0.06, 0.06, 'girder');
      // Flanges at the top and the bottom, and a flat bar that stiffens the plate.
      for (const [ya, yb, h] of [[0.02, 0.02, 0.05], [da - 0.04, db - 0.04, 0.05]]) {
        plate(a, b, 0.07, ya, yb, ya + h, yb + h, 'girder');
        ledge(a, b, -0.2, 0.07, ya + h, yb + h, 'girder'); ledge(a, b, -0.2, 0.07, ya, yb, 'girder');
      }
      const [ax, az] = at(a, n, -0.06), [bx, bz] = at(a, n, 0.05);
      structure.quad(ax, a.y + da, az, bx, a.y + da, bz, bx, a.y + 0.02, bz, ax, a.y + 0.02, az, 'girder');
    }
    // The railing: posts, a band of rings under the hand rail, bars below it.
    const m = Math.round(line.length / PANEL);
    for (let i = 0; i < m; i++) {
      const a = line.at(i / m), b = line.at((i + 1) / m);
      for (const [y, h, w] of [[0.12, 0.04, 0.02], [RAIL - 0.27, 0.03, 0.018], [RAIL - 0.05, 0.05, 0.035]]) {
        for (const s of [-1, 1]) plate(a, b, -INSIDE + s * w, y, y, y + h, y + h, 'iron');
        ledge(a, b, -INSIDE - w, -INSIDE + w, y + h, y + h, 'iron');
      }
    }
    const stand = (list, u) => { const p = line.at(u), [x, z] = at(p, n, -INSIDE); list.push(x, p.y, z, 1); };
    for (let i = 0; i <= m; i++) stand(out.posts, i / m);
    const bars = m * 13;
    for (let i = 0; i < bars; i++) if (i % 13) stand(out.bars, i / bars);
    const rings = m * 8;
    for (let i = 0; i < rings; i++) stand(out.rings, (i + 0.5) / rings);
    for (const u of [0.012, ...PIERS, 0.988]) out.lamps.push(...at(line.at(u), n, -0.45));
    for (const u of PIERS) pierNose(structure, line.at(u), n, HALF, foot, line.at(u).y - depth(u) - 0.05, 0.02);
  });
  const p = lines[0].at(0), q = lines[0].at(1);
  out.turn = -Math.atan2(q.z - p.z, q.x - p.x);
  // From one side to the other: the piers, the inner girders and the floor they carry.
  const mix = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, z: a.z + (b.z - a.z) * t });
  for (let i = 0; i < N; i++) {
    const a = lines[0].at(i / N), b = lines[0].at((i + 1) / N), c = lines[1].at((i + 1) / N), d = lines[1].at(i / N), y = -0.2;
    structure.quad(a.x, a.y + y, a.z, b.x, b.y + y, b.z, c.x, c.y + y, c.z, d.x, d.y + y, d.z, 'girder');
    for (const t of [0.2, 0.4, 0.6, 0.8]) {
      const e = mix(a, d, t), f = mix(b, c, t);
      structure.quad(e.x, e.y - DEEP, e.z, f.x, f.y - DEEP, f.z, f.x, f.y + y, f.z, e.x, e.y + y, e.z, 'girder');
    }
  }
  for (const u of PIERS) for (const s of [-1, 1]) {
    const v = u + (s * HALF) / lines[0].length, a = lines[0].at(v), b = lines[1].at(v), top = lines[0].at(u).y - depth(u) - 0.05;
    structure.quad(a.x, foot, a.z, b.x, foot, b.z, b.x, top, b.z, a.x, top, a.z, 'granite');
  }
  return out;
}

/** What the railing is made of: a post with a ball on top, a bar and a flat ring that faces across the bridge. */
export function railGeometries(THREE, turn) {
  const v = (list) => list.map(([r, y]) => new THREE.Vector2(r, y));
  return {
    post: new THREE.LatheGeometry(v([[0.05, 0], [0.05, 0.1], [0.032, 0.14], [0.028, 0.5], [0.042, 0.54], [0.028, 0.58], [0.028, RAIL], [0.045, RAIL + 0.02], [0.03, RAIL + 0.05], [0.055, RAIL + 0.1], [0.04, RAIL + 0.15], [0, RAIL + 0.165]]), 8),
    bar: new THREE.CylinderGeometry(0.009, 0.009, RAIL - 0.42, 4, 1, true).translate(0, 0.15 + (RAIL - 0.42) / 2, 0),
    ring: new THREE.RingGeometry(RING - 0.022, RING, 14).translate(0, RAIL - 0.145, 0).rotateY(turn),
  };
}
