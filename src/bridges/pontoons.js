// The boat harbour in Sannegårdshamnen: floating pontoons just over the water with gangways down from the quay, white
// booms between the boats, and the timber walkway below the west quay. Seen in docs/reference/sannegardshamnen.md.
// Nobody rides here: a gangway is for boat owners, so the quay stays the edge. No three.js or ctx here.
import { flatToXZArray, pointInRing } from '../core/geo.js';
import { lowWater } from '../core/low-water.js';

/** The dock north of the bridge, world x, z. */
export const DOCK = [-2475, 240, -2462, 100, -2432, -60, -2385, -165, -2300, -165, -2300, 60, -2345, 240];
const FLOAT = 0.45;   // m, the deck over the water
const HALF = 1;       // half the width of a pontoon
const PITCH = 3.1;    // m from boom to boom
const BOOM = 5;       // m
const BOAT = 6.2;     // m
const WALK = 2.6;     // m, the walkway's width
const BELOW = 0.75;   // m, the walkway under the quay
// Where the walkway meets the quay wall, from the bridge northwards, as the map has the shore (without its small steps).
const WEST = [-2466.8, 226.9, -2465, 191.3, -2464.1, 183.1, -2462, 152.3, -2458.5, 121.8, -2457, 114, -2452.8, 82.9, -2447, 53, -2445.7, 44.7, -2441.8, 27, -2430.4, -14.8, -2428.4, -22.7, -2424.3, -40.1, -2410.7, -81.7];

export const inDock = (x, z) => pointInRing(x, z, DOCK);
/** The same chance every time for a place. */
const chance = (x, z) => { const v = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453; return v - Math.floor(v); };

/** Every pier of the map that lies in the dock: { line: [x0, z0, x1, z1] from the quay outwards } or { edge }, and where boats lie. */
export function planPontoons(lines, shore, ground) {
  const list = [], berths = [];
  for (const { c, p } of lines ?? []) {
    if (c !== 'pier' || p.length < 4) continue;
    const xz = [...flatToXZArray(p)], n = xz.length;
    if (!inDock((xz[0] + xz[n - 2]) / 2, (xz[1] + xz[n - 1]) / 2)) continue;
    if (n > 6) { list.push({ edge: xz.slice(0, n - 2), y: lowWater(ground(xz[0], xz[1])) + FLOAT }); continue; }
    let [ax, az, bx, bz] = [xz[0], xz[1], xz[n - 2], xz[n - 1]];
    const l = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / l, uz = (bz - az) / l;
    if (shore.inWater(ax - ux * 1.5, az - uz * 1.5) && !shore.inWater(bx + ux * 1.5, bz + uz * 1.5)) [ax, az, bx, bz] = [bx, bz, ax, az];
    list.push({ line: [ax, az, bx, bz], length: l, west: ax < -2385, quay: ground(ax, az), y: lowWater(ground(ax, az)) + FLOAT });
  }
  for (const p of list) if (p.line && p.length > 10) {
    const { at, from } = frame(p);
    for (const side of [-1, 1]) for (let s = p.length - 0.4 - PITCH / 2; s - PITCH / 2 > from + 1.5; s -= PITCH) {
      const [x, z] = at(s, side * (HALF + 0.5 + BOAT / 2)), c = chance(x, z);
      if (c > 0.6) continue;
      const [qx, qz] = at(s, 0); // bow towards the pontoon
      berths.push({ x, z, heading: Math.atan2(qx - x, qz - z), kind: Math.floor(c * 100) % 3, tone: c * 7 % 1 });
    }
  }
  return { list, berths };
}

/** Along a pontoon and to its side; `from` is where its deck begins. */
function frame({ line: [ax, az, bx, bz], length: l, west }) {
  const ux = (bx - ax) / l, uz = (bz - az) / l;
  return { at: (s, o) => [ax + ux * s - uz * o, az + uz * s + ux * o], from: Math.min(west ? WALK + 0.9 : 1.2, l - 1) };
}

export function drawPontoons({ list }, structure, piles, ground) {
  const beam = (a, ya, b, yb, w0, w1, colour) => structure.beam([a[0], ya, a[1]], [b[0], yb, b[1]], w0, w1, colour);
  /** A deck lying on the water: `r` is its outline, corner by corner. */
  const deck = (r, y) => {
    const n = r.length;
    let area = 0; for (let i = 0; i < n; i++) { const a = r[i], b = r[(i + 1) % n]; area += a[0] * b[1] - b[0] * a[1]; }
    if (area < 0) r = [...r].reverse();
    for (let i = 0; i < n; i++) {
      const [ax, az] = r[i], [bx, bz] = r[(i + 1) % n];
      structure.quad(bx, y - 0.22, bz, ax, y - 0.22, az, ax, y, az, bx, y, bz, 'wood');
      structure.quad(bx, y - 0.7, bz, ax, y - 0.7, az, ax, y - 0.22, az, bx, y - 0.22, bz, 'chain'); // the floats
    }
    return r;
  };
  const gangway = (a, ya, b, yb) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = (-(b[1] - a[1]) / l) * 0.55, nz = ((b[0] - a[0]) / l) * 0.55;
    structure.quad(b[0] - nx, yb, b[1] - nz, b[0] + nx, yb, b[1] + nz, a[0] + nx, ya, a[1] + nz, a[0] - nx, ya, a[1] - nz, 'mooring');
    for (const k of [-1, 1]) {
      const p = [a[0] + nx * k, a[1] + nz * k], q = [b[0] + nx * k, b[1] + nz * k], n = Math.max(1, Math.round(l / 1.5));
      beam(p, ya - 0.08, q, yb - 0.08, 0.07, 0.07, 'mooring');
      for (const h of [0.5, 0.95]) beam(p, ya + h, q, yb + h, 0.022, 0.022, 'mooring');
      for (let i = 0; i <= n; i++) { const t = i / n, m = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t], y = ya + (yb - ya) * t; beam(m, y - 0.05, m, y + 0.95, 0.022, 0.022, 'mooring'); }
    }
  };
  for (const p of list) {
    const { y } = p;
    if (p.edge) {
      let r = []; for (let i = 0; i < p.edge.length; i += 2) r.push([p.edge[i], p.edge[i + 1]]);
      r = deck(r, y);
      const m = r.reduce((s, q) => [s[0] + q[0] / r.length, s[1] + q[1] / r.length], [0, 0]);
      for (let i = 0; i < r.length; i++) { const a = r[i], b = r[(i + 1) % r.length]; structure.quad(m[0], y, m[1], m[0], y, m[1], b[0], y, b[1], a[0], y, a[1], 'wood'); }
      // A long seat for lying on, back to back like a small roof.
      const far = r.reduce((s, q, i) => { const e = r[(i + 1) % r.length], l = Math.hypot(e[0] - q[0], e[1] - q[1]); return l > s[0] ? [l, (e[0] - q[0]) / l, (e[1] - q[1]) / l] : s; }, [0, 1, 0]);
      const [, ux, uz] = far, at = (s, o) => [m[0] + ux * s - uz * o, m[1] + uz * s + ux * o];
      for (const k of [-1, 1]) {
        const a = at(-2.2 * k, 1.1 * k), b = at(2.2 * k, 1.1 * k), c = at(2.2 * k, 0), d = at(-2.2 * k, 0);
        structure.quad(a[0], y + 0.18, a[1], b[0], y + 0.18, b[1], c[0], y + 0.95, c[1], d[0], y + 0.95, d[1], 'wood');
        structure.quad(a[0], y, a[1], b[0], y, b[1], b[0], y + 0.18, b[1], a[0], y + 0.18, a[1], 'wood');
        const e = at(2.2 * k, -1.1), f = at(2.2 * k, 1.1);
        structure.quad(...(k > 0 ? [f[0], y, f[1], e[0], y, e[1]] : [e[0], y, e[1], f[0], y, f[1]]), c[0], y + 0.95, c[1], c[0], y + 0.95, c[1], 'wood');
      }
      continue;
    }
    const { at, from } = frame(p), l = p.length, top = p.west ? p.quay - BELOW + 0.05 : p.quay + 0.05, begin = p.west ? WALK - 0.4 : -0.3;
    if (l < 10) { gangway(at(begin, 0), top, at(l + 0.8, 0), y + 0.1); continue; }
    const r = deck([at(from, -HALF), at(l, -HALF), at(l, HALF), at(from, HALF)], y);
    // Boards across, as Soup lays them along the first side.
    const [a, b, c, d] = [at(from, HALF), at(from, -HALF), at(l, -HALF), at(l, HALF)];
    structure.quad(a[0], y, a[1], d[0], y, d[1], c[0], y, c[1], b[0], y, b[1], 'wood');
    gangway(at(begin, 0), top, at(begin + (p.west ? 4.2 : 5.5), 0), y + 0.1);
    for (const s of [from + 2, l - 1]) { // tubes that hold it in place
      const [x, z] = at(s, HALF + 0.16);
      piles.push(x, y - 1.4, z, 2.6);
    }
    for (const side of [-1, 1]) for (let s = l - 0.4; s > from + 1.5; s -= PITCH) {
      const w = y - 0.12, out = HALF + 1.7, end = HALF + BOOM;
      for (const k of [-0.75, 0.75]) beam(at(s + k * (s + k > l ? 0.4 : 1), side * HALF), w, at(s, side * out), w - 0.02, 0.045, 0.045, 'white');
      beam(at(s, side * out), w - 0.02, at(s, side * (end - 0.5)), w - 0.1, 0.055, 0.055, 'white');
      beam(at(s, side * (end - 0.7)), y - FLOAT + 0.06, at(s, side * end), y - FLOAT + 0.06, 0.17, 0.17, 'chain');
    }
  }
  walkway(structure, piles, ground);
}

/** Timber along the foot of the west quay, on piles, with steps down to it from the quay. */
function walkway(structure, piles, ground) {
  const n = WEST.length / 2, pts = [];
  for (let i = 0; i < n; i++) {
    const a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1), dx = WEST[2 * b] - WEST[2 * a], dz = WEST[2 * b + 1] - WEST[2 * a + 1], l = Math.hypot(dx, dz);
    pts.push({ x: WEST[2 * i], z: WEST[2 * i + 1], y: ground(WEST[2 * i], WEST[2 * i + 1]) - BELOW, nx: -dz / l, nz: dx / l }); // n: over the water
  }
  let left = 0;
  for (let i = 1; i < n; i++) {
    const a = pts[i - 1], b = pts[i], l = Math.hypot(b.x - a.x, b.z - a.z);
    const P = (t, o) => [a.x + (b.x - a.x) * t + (a.nx + (b.nx - a.nx) * t) * o, a.z + (b.z - a.z) * t + (a.nz + (b.nz - a.nz) * t) * o], Y = (t) => a.y + (b.y - a.y) * t;
    const q = (t0, o0, h0, t1, o1, h1, colour) => { // from (t0) to (t1), o0/h0 at the first edge and o1/h1 at the second
      const e = P(t0, o0), f = P(t1, o0), g = P(t1, o1), h = P(t0, o1);
      structure.quad(e[0], Y(t0) + h0, e[1], f[0], Y(t1) + h0, f[1], g[0], Y(t1) + h1, g[1], h[0], Y(t0) + h1, h[1], colour);
    };
    q(0, -0.5, 0, 1, WALK, 0, 'wood');
    q(1, WALK, 0, 0, WALK, -0.35, 'wood');
    for (let s = left; s < l; s += 3.5) { const [x, z] = P(s / l, WALK - 0.25); piles.push(x, Y(s / l) - 1.6, z, 1.55); }
    left = 3.5 - ((l - left) % 3.5);
    if (l > 25) for (let k = 0; k < 3; k++) { // three steps of granite
      const t0 = 0.5 - 1.2 / l, t1 = 0.5 + 1.2 / l, o = 0.45 * (3 - k), h = (BELOW / 4) * (k + 1), h0 = h - BELOW / 4;
      q(t0, -0.1, h, t1, o, h, 'granite'); q(t1, o, h, t0, o, h0, 'granite');
      for (const [t, w] of [[t0, 0], [t1, 1]]) { const e = P(t, w ? o : -0.1), f = P(t, w ? -0.1 : o); structure.quad(f[0], Y(t) + h0, f[1], e[0], Y(t) + h0, e[1], e[0], Y(t) + h, e[1], f[0], Y(t) + h, f[1], 'granite'); }
    }
  }
}
