// Facade tools on top of the landmark kit: rows of windows, cornices, hipped roofs, dormers, columns.
// Coordinates are the site's local metres. Faces are wound by the direction they should look in, so callers need not
// care about corner order. Triangles are collected per colour and handed to the kit by `done()`.
import { C, KIND, kindOf, paint } from '../../core/landmark-kit.js';
import { hash01 } from '../../core/geo.js';
import { inBlocks } from '../../landmarks/gateways.js';

// Same glass by day; at night lit, a lit room with furniture, a lit hall two storeys high and more, or dark.
export const LIT = paint('#36454f', 'paneLit'), LIT_HALL = paint('#36454d', 'paneHall'), ROOM = paint('#36454e', 'paneRoom'), UNLIT = paint('#35444e', 'pane');
const BRASS = paint('#8d7747', 0), IRONWORK = paint('#1f2122', 0), SEAM = paint('#15110e', 0), PIPE = paint('#4a4f50', 0), DIAL = paint('#f4f1e6', 'smooth');

/** The same timber, planed and varnished: a little lighter and without the pattern of boards. */
const joinery = (hex) => paint('#' + [1, 3, 5].map((i) => Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) * 1.12 + 6)).toString(16).padStart(2, '0')).join(''), 0);

/** The paint of the sashes and bars in a window whose surround is `hex`: smooth where that has the grain of a plastered wall. */
const sashPaint = (hex) => { const k = kindOf(hex); return k === KIND.trim ? paint(hex, 'painted') : k === 0 ? paint(paint(hex, 0), 'smooth') : hex; }; // first as plain: a colour nobody has registered would itself turn smooth, on the surround too

export const rect = (x0, x1, z0, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];

/** Walls of a ring as {a, b, n: outward normal, len}. For a rect(): 0 = back (-z), 1 = right (+x), 2 = front (+z), 3 = left. */
export function edges(ring) {
  let area = 0;
  ring.forEach((v, i) => { const w = ring[(i + 1) % ring.length]; area += v[0] * w[1] - w[0] * v[1]; });
  const s = area < 0 ? -1 : 1;
  return ring.map((a, i) => {
    const b = ring[(i + 1) % ring.length], len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-6;
    return { a, b, len, n: [((b[1] - a[1]) / len) * s, (-(b[0] - a[0]) / len) * s] };
  });
}

/** The ring with every wall moved in by its own distance, by(i) metres. */
export function inset(ring, by) {
  const E = edges(ring).map((e, i) => ({ n: e.n, c: e.n[0] * e.a[0] + e.n[1] * e.a[1] - by(i) }));
  return ring.map((_, i) => { const a = E[(i + ring.length - 1) % ring.length], b = E[i], d = a.n[0] * b.n[1] - a.n[1] * b.n[0]; return [(a.c * b.n[1] - b.c * a.n[1]) / d, (a.n[0] * b.c - b.n[0] * a.c) / d]; });
}

/** Point `t` metres along a wall and `d` out of it. */
export const at = (e, t, d = 0) => [e.a[0] + ((e.b[0] - e.a[0]) * t) / e.len + e.n[0] * d, e.a[1] + ((e.b[1] - e.a[1]) * t) / e.len + e.n[1] * d];
/** Height of the ground half a metre outside wall `e`, by metres from e.a (on the front of a rect() that is its right end, +x). */
export const outside = (p, e) => (t) => p.ground(...at(e, t, 0.5));
/** Is a `window` with these options a door? Timber with an upright in it and few rails is one; many rails are louvres. */
export const isDoor = ({ door, glass, bars = [1, 2] }) => door ?? (typeof glass === 'string' && kindOf(glass) === KIND.wood && bars[0] > 0 && bars[1] < 4);
/** Where a door `w` wide at (x, z), looking towards (nx, nz), has to begin: 3 cm above the highest ground before it. */
export const threshold = (p, x, z, nx, nz, w) => Math.max(...[-w / 2, 0, w / 2].map((u) => p.ground(x + nz * u + nx * 0.4, z - nx * u + nz * 0.4))) + 0.03;

/** Roof over a ring that is star-shaped around `c`; `y` is a height or a function (x, z); `up` = -1: its underside. */
export function lid(f, ring, c, y, hex, up = 1) {
  const h = typeof y === 'function' ? y : () => y, P = ([x, z]) => [x, h(x, z), z];
  ring.forEach((a, i) => f.tri(hex, P(a), P(ring[(i + 1) % ring.length]), P(c), [0, up, 0]));
}
/** Hipped or pointed roof edge: a fascia and a soffit along the lip, `over` outside the ring; returns the lip. */
export function eaves(p, f, ring, y, over, hex) {
  const lip = p.grow(ring, over), n = ring.length;
  for (const e of edges(lip)) f.quad(hex, [e.a[0], y - 0.16, e.a[1]], [e.b[0], y - 0.16, e.b[1]], [e.b[0], y + 0.02, e.b[1]], [e.a[0], y + 0.02, e.a[1]], [e.n[0], 0, e.n[1]]);
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; f.quad(hex, [lip[i][0], y - 0.16, lip[i][1]], [lip[j][0], y - 0.16, lip[j][1]], [ring[j][0], y - 0.16, ring[j][1]], [ring[i][0], y - 0.16, ring[i][1]], [0, -1, 0]); }
  return lip;
}
/** Wall whose lower and upper edge follow functions of (x, z). */
export function wall(f, e, y0, y1, hex) {
  const P = (v, h) => [v[0], typeof h === 'function' ? h(...v) : h, v[1]];
  f.quad(hex, P(e.a, y0), P(e.b, y0), P(e.b, y1), P(e.a, y1), [e.n[0], 0, e.n[1]]);
}
/** Curtain wall: storeys of glass panes, lit in groups of two at night, with a solid strip above each. */
export function curtain(f, e, y0, y1, storey, step, glass, strip, { lit = 0.4, solid = 0.28, seed = 0 } = {}) {
  const n = Math.max(1, Math.round(e.len / step)), at = (i) => [e.a[0] + ((e.b[0] - e.a[0]) * i) / n, e.a[1] + ((e.b[1] - e.a[1]) * i) / n];
  const floors = Math.max(1, Math.round((y1 - y0) / storey)), h = (y1 - y0) / floors;
  for (let k = 0; k < floors; k++) {
    const y = y0 + k * h, top = y + h * (1 - solid);
    for (let i = 0; i < n; i += 2) wall(f, { ...e, a: at(i), b: at(Math.min(n, i + 2)) }, y, top, glass[hash01(seed * 977 + k * 131 + i * 17 + e.len * 3) < lit ? 1 : 0]);
    if (solid) wall(f, e, top, y + h, strip);
  }
}
/** A thin shade line every `step` metres along a wall, from y0 to y1 (a height or, under a gable, a function of (x, z)), broken at the `holes` [distance, width, sill, height]; f.holes(e) gives those of the windows drawn so far. */
export function joints(f, e, y0, y1, shade, holes = [], step = 0.3) {
  for (let t = step; t < e.len; t += step) {
    let parts = [[y0, typeof y1 === 'function' ? y1(...at(e, t)) : y1]];
    for (const [m, w, y, h] of holes) if (Math.abs(t - m) < w / 2 + 0.09) parts = parts.flatMap(([a, b]) => [[a, Math.min(b, y - 0.08)], [Math.max(a, y + h + 0.08), b]]);
    for (const [a, b] of parts) if (b > a) f.block(...at(e, t), ...e.n, 0.035, a, b, 0.02, shade);
  }
}
/** A wall of upright boards from y0 to y1, a thin shade line at every joint, with `holes` [distance, width, sill, height, options]. */
export function boarded(f, e, y0, y1, shade, holes = []) {
  joints(f, e, y0, y1, shade, holes);
  for (const [m, w, y, h, o] of holes) f.window(...at(e, m), ...e.n, y, w, h, { fw: 0.07, out: 0.05, depth: 0.09, bars: [0, 0], lit: 1, ...o });
}
export const beam = (p, a, b, w, hex) => p.limb(a, b, w / 2, w / 2, hex, 6);
export const posts = (f, e, y0, y1, step, w, d, hex, end = 0) => { const n = Math.max(1, Math.round(e.len / step)); for (let i = end; i <= n - end; i++) f.block(e.a[0] + ((e.b[0] - e.a[0]) * i) / n, e.a[1] + ((e.b[1] - e.a[1]) * i) / n, ...e.n, w, y0, y1, d, hex); };

export function facade(p, seed = 1, litGlass = ROOM) {
  const lists = new Map(), openings = [];
  let count = 0;
  /** Door leaves in an opening: framed timber with sunk panels, a dark seam between them, handles and a kick plate. Above
   * the transom a fanlight (`fan`), or more timber. `panes` = the upper panels are glass;
   * `planks` = boards on iron straps, for medieval-looking and storehouse doors. */
  const leaves = ({ w, h, rise, g, at, N, wood, bar, line, arch, crown, point, panes = false, planks = Boolean(point), fan = !planks && litGlass === ROOM, many }) => {
    const hw = w / 2, lintel = rise > 2.75 || (rise === h && h > 2.6 && h - 2.3 > 0.35) ? Math.max(2.3, Math.min(rise, 2.75)) : rise;
    const top = h - lintel > 0.3 ? lintel : h, face = g + 0.07, n = w < 1.3 ? 1 : many && w > 2.4 ? 4 : 2, lw = w / n;
    const flat = (hex, u0, u1, v0, v1, d) => f.quad(hex, at(u0, v0, d), at(u1, v0, d), at(u1, v1, d), at(u0, v1, d), N);
    const slope = (hex, [a0, a1, b0, b1], da, [c0, c1, d0, d1], dc) => { // ring between two rectangles at different depths
      const A = [[a0, b0], [a1, b0], [a1, b1], [a0, b1]], B = [[c0, d0], [c1, d0], [c1, d1], [c0, d1]];
      for (let i = 0; i < 4; i++) { const k = (i + 1) % 4; f.quad(hex, at(...A[i], da), at(...A[k], da), at(...B[k], dc), at(...B[i], dc), N); }
    };
    const raised = (hex, u0, u1, v0, v1, d, d0 = g) => { flat(hex, u0, u1, v0, v1, d); slope(hex, [u0, u1, v0, v1], d, [u0 - 0.004, u1 + 0.004, v0 - 0.004, v1 + 0.004], d0); };
    const oak = joinery(wood), foot = at(0, 0, 0.6), street = f.panes && foot[1] < p.ground(foot[0], foot[2]) + 1.35;
    // The glass of a door to the street, told like a shop window's, with the door it belongs to ([metres from its middle, its width]): shops.js puts a room or a hall behind it.
    const tell = (u0, u1, v0, v1, d, spring) => { if (street) { const [x, y, z] = at((u0 + u1) / 2, v0, d); f.panes.push({ x, y, z, nx: N[0], nz: N[2], w: u1 - u0, h: v1 - v0, spring, door: [(u0 + u1) / 2, w] }); } };
    flat(SEAM, -hw, hw, 0, top, g);
    for (let k = 0; k < n; k++) {
      const u0 = -hw + k * lw + 0.012, u1 = u0 + lw - 0.024, m = Math.min(0.13, lw * 0.16), rails = [0.24, 1.0, top - m]; // tops of: bottom rail, lock rail; underside of the top rail
      const inner = n === 1 || k % 2 === 0 ? u1 - m / 2 : u0 + m / 2; // the edge where two leaves meet
      if (planks) {
        raised(wood, u0, u1, 0, top, g + 0.05);
        const far = inner > (u0 + u1) / 2 ? u0 : u1, tip = far + (inner - far) * 0.86;
        for (const v of [0.35, top * 0.52, top - 0.4]) raised(IRONWORK, Math.min(far, tip), Math.max(far, tip), v, v + 0.07, g + 0.07, g + 0.05);
        raised(IRONWORK, inner - 0.05, inner + 0.05, 1.0, 1.24, g + 0.065, g + 0.05); raised(IRONWORK, inner - 0.02, inner + 0.02, 1.02, 1.16, g + 0.11, g + 0.05);
        continue;
      }
      flat(oak, u0, u0 + m, 0, top, face); flat(oak, u1 - m, u1, 0, top, face);
      flat(oak, u0 + m, u1 - m, 0, rails[0], face); flat(oak, u0 + m, u1 - m, rails[1] - 0.14, rails[1], face); flat(oak, u0 + m, u1 - m, rails[2], top, face);
      for (const [v0, v1, pane] of [[rails[0], rails[1] - 0.14, false], [rails[1], rails[2], panes]]) {
        const a = [u0 + m, u1 - m, v0, v1], b = [a[0] + 0.03, a[1] - 0.03, v0 + 0.03, v1 - 0.03];
        slope(oak, a, face, b, g + 0.025);
        if (pane) { flat(LIT, ...b, g + 0.025); tell(...b, g + 0.025); continue; }
        const c = [b[0] + 0.05, b[1] - 0.05, b[2] + 0.05, b[3] - 0.05];
        flat(oak, ...b, g + 0.025); slope(oak, c, g + 0.055, b, g + 0.027); flat(oak, ...c, g + 0.056);
      }
      if (fan) raised(BRASS, u0 + 0.05, u1 - 0.05, 0.05, 0.17, face + 0.008, face);
      raised(BRASS, inner - 0.022, inner + 0.022, 0.92, 1.2, face + 0.012, face); raised(BRASS, inner - 0.014, inner + 0.014, 0.96, 1.16, face + 0.06, face);
    }
    if (top === h) return;
    // Above the leaves: the rest of the outline, from the transom up.
    const clip = line.map(([u, v]) => [Math.max(-hw, Math.min(hw, u)), Math.max(top, v)]), d = g + 0.02;
    for (let i = 1; i + 1 < clip.length; i++) if (clip[i][1] > top || clip[i + 1][1] > top) f.tri(fan ? LIT : wood, at(...clip[0], d), at(...clip[i], d), at(...clip[i + 1], d), N);
    if (fan && panes && (g < 0 || !(point || crown))) tell(-hw, hw, top + 0.1, h, d, g >= 0 && arch ? rise - top - 0.1 : undefined);
    raised(planks ? wood : oak, -hw, hw, top - 0.05, top + 0.1, g + 0.1);
    const spoke = (u0, v0, u1, v1, r = 0.028) => { const l = Math.hypot(u1 - u0, v1 - v0), a = (-(v1 - v0) / l) * r, b = ((u1 - u0) / l) * r; f.quad(planks ? IRONWORK : bar === wood ? oak : bar, at(u0 - a, v0 - b, d + 0.03), at(u0 + a, v0 + b, d + 0.03), at(u1 + a, v1 + b, d + 0.03), at(u1 - a, v1 - b, d + 0.03), N); };
    const edge = (u) => (point ? rise + Math.sqrt(Math.max(0, w * w - (Math.abs(u) + hw) ** 2)) : arch ? rise + (h - rise) * Math.sqrt(1 - (u / hw) ** 2) : h);
    if (arch === true && h - top < hw * 1.6) { // a fan of bars round a small half circle
      const q = hw * 0.32, c = Math.max(top + 0.1, rise);
      if (rise - top > 0.35) spoke(-hw, rise, hw, rise);
      for (let i = 1; i < 5; i++) { const a = (Math.PI * i) / 5; spoke(Math.cos(a) * q, c + Math.sin(a) * q, Math.cos(a) * hw, Math.min(h, rise + Math.sin(a) * hw)); }
      for (let i = 0; i < 6; i++) { const a = (Math.PI * i) / 6, b = (Math.PI * (i + 1)) / 6; spoke(Math.cos(a) * q, c + Math.sin(a) * q, Math.cos(b) * q, c + Math.sin(b) * q); }
    } else {
      const k = Math.max(2, Math.round(w / 0.6));
      for (let i = 1; i < k; i++) { const u = -hw + (w * i) / k; spoke(u, top + 0.1, u, edge(u)); }
      if (rise - top > 1) spoke(-hw, rise, hw, rise);
    }
  };
  const f = {
    gates: [], // blocks from gateBlocks()
    panes: null, // houses.js gives a list, which the shop windows are written into
    /** Rainwater pipe at distance `t` along a wall, from the ground to a hopper under the eaves; `out` clears the cornices. */
    drain(e, t, y0, y1, { out = 0.1, hex = PIPE } = {}) {
      const x = e.a[0] + ((e.b[0] - e.a[0]) * t) / e.len, z = e.a[1] + ((e.b[1] - e.a[1]) * t) / e.len, [nx, nz] = e.n, r = 0.06;
      const P = (u, d) => [x + nz * u + nx * (out + r + d), z - nx * u + nz * (out + r + d)], hexa = Array.from({ length: 6 }, (_, i) => P(Math.cos((i * Math.PI) / 3) * r, Math.sin((i * Math.PI) / 3) * r));
      f.walls(hexa, y0, y1 - 0.3, hex);
      f.block(x, z, nx, nz, 0.32, y1 - 0.34, y1, out + 0.24, hex);
      for (let y = y0 + 2.2; y < y1 - 1; y += 2.8) f.block(x, z, nx, nz, 0.17, y, y + 0.05, out + 2 * r + 0.015, hex);
    },
    /** The same at `t` from both ends of a wall. */
    drains(e, t, y0, y1, o) { f.drain(e, t, y0, y1, o); f.drain(e, e.len - t, y0, y1, o); },
    tri(hex, a, b, c, dir) {
      const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
      const d = (uy * vz - uz * vy) * dir[0] + (uz * vx - ux * vz) * dir[1] + (ux * vy - uy * vx) * dir[2];
      let l = lists.get(hex);
      if (!l) lists.set(hex, l = []);
      if (d >= 0) l.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]); else l.push(a[0], a[1], a[2], c[0], c[1], c[2], b[0], b[1], b[2]);
    },
    quad(hex, a, b, c, d, dir) { f.tri(hex, a, b, c, dir); f.tri(hex, a, c, d, dir); },

    /** Upright walls round a ring; `inward` for courtyards. */
    walls(ring, y0, y1, hex, inward = false) {
      for (const { a, b, n } of edges(ring)) f.quad(hex, [a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], inward ? [-n[0], 0, -n[1]] : [n[0], 0, n[1]]);
    },
    /** Roof slope all round, from the ring `lip` at y0 up to `top` at y1. For yards too: unlike p.walls it adds no lid, which only fits convex outlines. */
    slope(lip, top, y0, y1, hex) {
      edges(lip).forEach(({ a, b, n }, i) => { const c = top[(i + 1) % top.length], d = top[i], run = Math.abs((d[0] - a[0]) * n[0] + (d[1] - a[1]) * n[1]) + 0.01; f.quad(hex, [a[0], y0, a[1]], [b[0], y0, b[1]], [c[0], y1, c[1]], [d[0], y1, d[1]], [n[0] * (y1 - y0), run, n[1] * (y1 - y0)]); });
    },
    /** Plinth, string course or cornice: stands `out` metres proud of the ring, with a top and an underside. */
    band(ring, y0, y1, out, hex) {
      const g = p.grow(ring, out), e = edges(ring);
      f.walls(g, y0, y1, hex);
      e.forEach(({ a, b }, i) => {
        const c = g[(i + 1) % g.length], d = g[i];
        f.quad(hex, [a[0], y1, a[1]], [b[0], y1, b[1]], [c[0], y1, c[1]], [d[0], y1, d[1]], [0, 1, 0]);
        f.quad(hex, [a[0], y0, a[1]], [b[0], y0, b[1]], [c[0], y0, c[1]], [d[0], y0, d[1]], [0, -1, 0]);
      });
    },

    /** `threshold` on this house's ground. */
    threshold: (...door) => threshold(p, ...door),
    /** A door from the ground before it up to the height `head`. Returns where it begins. */
    door(x, z, nx, nz, head, w, o) { const y = f.threshold(x, z, nx, nz, w); f.window(x, z, nx, nz, y, w, head - y, o); return y; },
    /** One window (or door, with `glass` a plain colour) in a wall point; y = sill. Set back `depth` metres into the wall by
     * `done()`, which cuts the hole; it stays flat on the surface where the facade has no wall of its own behind it. */
    window(x, z, nx, nz, y, w, h, o = {}) {
      const { frame = C.trim, fw = 0.16, out = 0.09, bars = [1, 2], arch = false, crown = null, sill = 0, hood = 0, lit = 0.4, proud = 0 } = o;
      const glass = o.glass ?? (hash01(seed * 7919 + count) < lit ? litGlass : UNLIT);
      count++;
      // No window or door where a gateway will be cut (landmarks/gateways.js): half of one would be left.
      if (f.gates.length) for (let u = -w / 2 - fw; u <= w / 2 + fw; u += (w / 2 + fw) / 4) for (const v of [0.1, h / 2, h - 0.1]) if (inBlocks(f.gates, x + nz * u, y + v, z - nx * u)) return;
      const door = isDoor(o), joiner = door ? null : sashPaint(o.bar ?? frame);
      const smooth = w >= 1.2 && y < 12; // near the street: more corners in the arch
      x += nx * proud; z += nz * proud;
      const N = [nx, 0, nz], hw = w / 2, spring = h - w * 0.866, at = (u, v, d) => [x + nz * u + nx * d, y + v, z - nx * u + nz * d], pt = (q, d) => at(q[0], q[1], d);
      const line = (e) => { // outline from the bottom right corner, counter-clockwise
        const l = [[hw + e, -e]];
        if (o.point) { // Gothic: two arcs struck from the opposite springing points
          const r = w + e, q = Math.acos(hw / r), n = smooth ? 6 : 4;
          for (let i = 0; i <= n; i++) l.push([-hw + r * Math.cos((q * i) / n), spring + r * Math.sin((q * i) / n)]);
          for (let i = n - 1; i >= 0; i--) l.push([hw - r * Math.cos((q * i) / n), spring + r * Math.sin((q * i) / n)]);
        } else if (!arch) l.push([hw + e, h + e], [-hw - e, h + e]);
        else if (crown) for (let i = 0; i <= 12; i++) { const c = Math.cos((i / 12) * Math.PI); l.push([c * (hw + e), h - arch + crown(Math.abs(c)) * arch + e * (1 - c * c)]); } // a head of any other outline: `arch` high, crown(0..1) = how much of it from the middle to the side
        else { const r = arch === true ? hw : arch, top = h - r, n = smooth ? 10 : 6; for (let i = 0; i <= n; i++) { const q = (i / n) * Math.PI; l.push([Math.cos(q) * (hw + e), top + Math.sin(q) * (r + e)]); } }
        l.push([-hw - e, -e]);
        return l;
      };
      const inn = line(0), sash = !door && bars[0] && w > 0.7 ? line(-0.07) : null;
      const rise = o.point ? spring : arch ? h - (arch === true ? hw : arch) : h;
      const depth = o.depth ?? (typeof o.glass === 'string' && !bars[0] ? 0.32 : 0.2);
      // The hole is a little larger than the opening: its edge hides behind the frame.
      openings.push({ x, y, z, nx, nz, depth, line: crown ? hull(line(fw * 0.4)) : line(fw * 0.4), set: (g) => { // g = where the glass stands: 0.02 = flat
      // A shop window: `shop`, or always lit, wide, and near the pavement. shops.js puts a room behind it, as wide as the glass: the wall before it hides the corners of an arched one, and without a wall `spring` says from what height it is round.
      if (f.panes && !door && (g < 0 || !(crown || o.point)) && (o.shop ?? ((o.lit >= 0.8 || [KIND.paneLit, KIND.paneHall].includes(kindOf(glass))) && w >= 1.1 && h >= 1.5 && y < p.ground(x + nx * 0.6, z + nz * 0.6) + 1.35))) f.panes.push({ x: x + nx * g, y, z: z + nz * g, nx, nz, w, h, spring: g >= 0 && arch ? rise : undefined });
      if (!door) for (let i = 1; i + 1 < inn.length; i++) f.tri(glass, pt(inn[0], g), pt(inn[i], g), pt(inn[i + 1], g), N);
      if (g < 0 && sash) sash.forEach((a, i) => { const k = (i + 1) % sash.length; f.quad(joiner, pt(a, g + 0.04), pt(sash[k], g + 0.04), pt(inn[k], g + 0.04), pt(inn[i], g + 0.04), N); });
      if (fw) {
        const ext = line(fw), n = inn.length;
        for (let i = 0; i < n; i++) {
          const k = (i + 1) % n, a = inn[i], b = inn[k], c = ext[k], d = ext[i], mu = (c[0] + d[0]) / 2, mv = (c[1] + d[1] - h) / 2;
          const side = [nz * mu, mv, -nx * mu], back = side.map((q) => -q);
          f.quad(frame, pt(a, out), pt(b, out), pt(c, out), pt(d, out), N);
          f.quad(frame, pt(c, 0), pt(d, 0), pt(d, out), pt(c, out), side);
          f.quad(frame, pt(a, Math.min(g, 0)), pt(b, Math.min(g, 0)), pt(b, out), pt(a, out), back);
        }
      }
      const bar = (u0, u1, v0, v1) => f.quad(joiner, at(u0, v0, g + 0.03), at(u1, v0, g + 0.03), at(u1, v1, g + 0.03), at(u0, v1, g + 0.03), N);
      if (door) { leaves({ w, h, rise, g, at, N, wood: o.glass, bar: o.bar ?? o.glass, line: line(0), arch, crown, point: o.point, panes: o.panes, fan: o.fan, planks: o.planks, many: bars[0] > 2 }); return; }
      for (let i = 1; i <= bars[0]; i++) { const u = -hw + (w * i) / (bars[0] + 1); bar(u - (o.thick ?? 0.035), u + (o.thick ?? 0.035), 0, o.point ? spring + Math.sqrt(w * w - (Math.abs(u) + hw) ** 2) : arch ? rise + (h - rise) * (crown ? crown(Math.abs(u / hw)) : Math.sqrt(1 - (u / hw) ** 2)) : h); }
      for (let i = 1; i <= bars[1]; i++) { const v = (rise * i) / (bars[1] + (arch || o.point ? 0 : 1)); bar(-hw, hw, v - (o.thick ?? 0.03), v + (o.thick ?? 0.03)); }
      } });
      if (sill) f.block(x, z, nx, nz, w + 2 * fw + 0.2, y - fw - 0.12, y - fw, sill, frame);
      if (hood) f.block(x, z, nx, nz, w + 2 * fw + 0.3, y + h + fw + 0.1, y + h + fw + 0.28, hood, frame);
      if (o.pediment) {
        const b = y + h + fw + 0.28, u = hw + fw + 0.15, t = [[-u, 0], [u, 0], [0, o.pediment]].map(([q, v]) => [x + nz * q + nx * 0.22, b + v, z - nx * q + nz * 0.22]);
        f.tri(frame, ...t, N);
        const r = t.map(([a, c, e]) => [a - nx * 0.22, c, e - nz * 0.22]);
        f.quad(frame, t[0], t[2], r[2], r[0], [0, 1, 0]); f.quad(frame, t[1], t[2], r[2], r[1], [0, 1, 0]);
      }
    },
    /** The windows and doors drawn so far in wall `e`, as [distance, width, sill, height]. */
    holes: (e) => openings.filter((o) => o.nx * e.n[0] + o.nz * e.n[1] > 0.999 && Math.abs((o.x - e.a[0]) * e.n[0] + (o.z - e.a[1]) * e.n[1]) < 0.12).map((o) => {
      const us = o.line.map((q) => q[0]), vs = o.line.map((q) => q[1]), low = Math.min(...vs);
      return [((o.x - e.a[0]) * (e.b[0] - e.a[0]) + (o.z - e.a[1]) * (e.b[1] - e.a[1])) / e.len, Math.max(...us) - Math.min(...us), o.y + low, Math.max(...vs) - low];
    }),
    /** `n` windows evenly along a wall. opts.margin = free wall at both ends, opts.skip(i), opts.at(i) = extra options. */
    row(e, n, y, w, h, o = {}) {
      const m = o.margin ?? 0, step = (e.len - 2 * m) / n;
      for (let i = 0; i < n; i++) {
        if (o.skip?.(i)) continue;
        const t = (m + step * (i + 0.5)) / e.len;
        f.window(e.a[0] + (e.b[0] - e.a[0]) * t, e.a[1] + (e.b[1] - e.a[1]) * t, e.n[0], e.n[1], y, w, h, o.at ? { ...o, ...o.at(i) } : o);
      }
    },
    /** Box against a wall point: `w` wide, from the wall to `d` metres out. No back face. */
    block(x, z, nx, nz, w, y0, y1, d, hex) {
      const P = (u, y, q) => [x + nz * u + nx * q, y, z - nx * u + nz * q], h = w / 2;
      f.quad(hex, P(-h, y0, d), P(h, y0, d), P(h, y1, d), P(-h, y1, d), [nx, 0, nz]);
      f.quad(hex, P(-h, y1, 0), P(h, y1, 0), P(h, y1, d), P(-h, y1, d), [0, 1, 0]);
      f.quad(hex, P(-h, y0, 0), P(h, y0, 0), P(h, y0, d), P(-h, y0, d), [0, -1, 0]);
      for (const s of [-1, 1]) f.quad(hex, P(s * h, y0, 0), P(s * h, y0, d), P(s * h, y1, d), P(s * h, y1, 0), [nz * s, 0, -nx * s]);
    },
    /** Pilaster (or lesene) with base and capital at distance t along a wall. */
    pilaster(e, t, y0, y1, w, d, hex, cap = true) {
      const x = e.a[0] + ((e.b[0] - e.a[0]) * t) / e.len, z = e.a[1] + ((e.b[1] - e.a[1]) * t) / e.len;
      f.block(x, z, ...e.n, w, y0, y1, d, hex);
      if (cap) { f.block(x, z, ...e.n, w + 0.24, y1 - 0.5, y1 - 0.1, d + 0.12, hex); f.block(x, z, ...e.n, w + 0.2, y0, y0 + 0.4, d + 0.1, hex); }
    },

    /** Hipped roof over a rectangle; `end` = how far the ridge stops short of each end (0 = gables, in `wall`). */
    hip(x0, x1, z0, z1, y0, y1, hex, { over = 0.5, end, wall = null } = {}) {
      const X = x1 - x0 >= z1 - z0, u0 = (X ? x0 : z0) - over, u1 = (X ? x1 : z1) + over, v0 = (X ? z0 : x0) - over, v1 = (X ? z1 : x1) + over;
      const m = (v0 + v1) / 2, e = end === undefined ? Math.min((v1 - v0) / 2, (u1 - u0) / 2) : end === 0 ? 0 : end + over;
      const P = (u, y, v) => (X ? [u, y, v] : [v, y, u]), up = [0, 1, 0], down = [0, -1, 0];
      const R0 = P(u0 + e, y1, m), R1 = P(u1 - e, y1, m);
      f.quad(hex, P(u0, y0, v0), P(u1, y0, v0), R1, R0, up); f.quad(hex, P(u0, y0, v1), P(u1, y0, v1), R1, R0, up);
      if (e) { f.tri(hex, P(u0, y0, v0), P(u0, y0, v1), R0, up); f.tri(hex, P(u1, y0, v0), P(u1, y0, v1), R1, up); }
      if (over && e) f.quad(C.trim, P(u0, y0, v0), P(u1, y0, v0), P(u1, y0, v1), P(u0, y0, v1), down);
      else if (over) for (const [a, b] of [[v0, v0 + over], [v1 - over, v1]]) f.quad(C.trim, P(u0, y0, a), P(u1, y0, a), P(u1, y0, b), P(u0, y0, b), down); // only the eaves: the gable ends are open
      if (!e) for (const [u, s] of [[u0 + over, -1], [u1 - over, 1]]) {
        const slope = (y1 - y0) / (m - v0), y = y0 + over * slope - 0.05;
        f.tri(wall ?? hex, P(u, y, v0 + over), P(u, y, v1 - over), P(u, y1 - 0.05, m), X ? [s, 0, 0] : [0, 0, s]);
        f.quad(wall ?? hex, P(u, y0 - 0.1, v0 + over), P(u, y0 - 0.1, v1 - over), P(u, y, v1 - over), P(u, y, v0 + over), X ? [s, 0, 0] : [0, 0, s]);
        for (const q of [[v0, m], [v1, m]]) f.quad(hex, P(u, y0, q[0]), P(u + s * over, y0, q[0]), P(u + s * over, y1, q[1]), P(u, y1, q[1]), down); // underside of the verge
      }
    },
    /** Roof round a courtyard: rises from the outer ring to a ridge half way and falls to the inner ring (same corner order).
     * `hex` is one colour, or (side, inward) => colour. */
    courtRoof(outer, inner, y0, y1, hex, over = 0.5) {
      const o = p.grow(outer, over), c = p.grow(inner, -over * 0.6), k = outer.map((v, i) => [(v[0] + inner[i][0]) / 2, (v[1] + inner[i][1]) / 2]);
      const at = (v, y) => [v[0], y, v[1]], colour = typeof hex === 'function' ? hex : () => hex;
      o.forEach((_, i) => {
        const j = (i + 1) % o.length;
        f.quad(colour(i, false), at(o[i], y0), at(o[j], y0), at(k[j], y1), at(k[i], y1), [0, 1, 0]);
        f.quad(colour(i, true), at(c[i], y0), at(c[j], y0), at(k[j], y1), at(k[i], y1), [0, 1, 0]);
        f.quad(C.trim, at(o[i], y0), at(o[j], y0), at(outer[j], y0), at(outer[i], y0), [0, -1, 0]);
        f.quad(C.trim, at(c[i], y0), at(c[j], y0), at(inner[j], y0), at(inner[i], y0), [0, -1, 0]);
      });
    },
    /** Triangular pediment on a wall point, `w` wide, with a raking cornice; `depth` runs back into the roof. */
    pediment(x, z, nx, nz, w, y, h, depth, wall, trim, roofHex, out = 0.3) {
      const P = (u, v, d) => [x + nz * u + nx * d, y + v, z - nx * u + nz * d], c = w / 2, N = [nx, 0, nz];
      f.tri(wall, P(-c, 0, 0.05), P(c, 0, 0.05), P(0, h, 0.05), N);
      f.block(x, z, nx, nz, w + 0.6, y - 0.45, y, out, trim);
      for (const s of [-1, 1]) {
        const a = [s * (c + 0.5), -0.05], b = [0, h + 0.3], l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = 0.45;
        const A = [a[0], a[1] - t], B = [0, b[1] - t / Math.abs((b[0] - a[0]) / l)];
        f.quad(trim, P(...a, out), P(...b, out), P(...B, out), P(...A, out), N);
        f.quad(trim, P(...A, 0.05), P(...B, 0.05), P(...B, out), P(...A, out), [0, -1, 0]);
        f.quad(roofHex, P(...a, out), P(...b, out), P(...b, -depth), P(...a, -depth), [0, 1, 0]);
      }
    },
    /** Roof window with a small gable (or, with rise = 0, a flat lid), standing on the slope at (x, z). */
    dormer(x, z, nx, nz, y, w, h, depth, wall, roofHex, o = {}) {
      const rise = o.rise ?? w * 0.35, P = (u, v, d) => [x + nz * u + nx * d, y + v, z - nx * u + nz * d], c = w / 2, N = [nx, 0, nz];
      f.quad(wall, P(-c, 0, 0), P(c, 0, 0), P(c, h, 0), P(-c, h, 0), N);
      for (const s of [-1, 1]) {
        f.quad(wall, P(s * c, 0, 0), P(s * c, h, 0), P(s * c, h, -depth), P(s * c, 0, -depth), [nz * s, 0, -nx * s]);
        f.quad(roofHex, P(s * (c + 0.12), h - 0.04, 0.15), P(0, h + rise, 0.15), P(0, h + rise, -depth - 1), P(s * (c + 0.12), h - 0.04, -depth), [0, 1, 0]);
      }
      if (rise) f.tri(wall, P(-c, h, 0), P(c, h, 0), P(0, h + rise, 0), N);
      f.window(x, z, nx, nz, y + (o.sill ?? 0.25), w - (o.trim ?? 0.5), h - (o.sill ?? 0.25) - 0.2, { fw: 0.1, bars: [1, 1], ...o });
    },
    /** Railing of stone balusters between two points. */
    balustrade(a, b, y, hex, h = 0.95, pitch = 0.45) {
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(len / pitch)), dx = (b[0] - a[0]) / len, dz = (b[1] - a[1]) / len;
      const mid = [(a[0] + b[0]) / 2 + dz * 0.15, (a[1] + b[1]) / 2 - dx * 0.15];
      f.block(...mid, -dz, dx, len, y + h - 0.16, y + h, 0.3, hex); f.back(...mid, -dz, dx, len, y + h - 0.16, y + h, hex);
      f.block(...mid, -dz, dx, len, y, y + 0.12, 0.3, hex); f.back(...mid, -dz, dx, len, y, y + 0.12, hex);
      for (let i = 0; i <= n; i++) {
        const big = i === 0 || i === n, r = big ? 0.2 : 0.085, x = a[0] + dx * (len * i) / n, z = a[1] + dz * (len * i) / n;
        f.walls([[x - dx * r - dz * r, z - dz * r + dx * r], [x + dx * r - dz * r, z + dz * r + dx * r], [x + dx * r + dz * r, z + dz * r - dx * r], [x - dx * r + dz * r, z - dz * r - dx * r]], y, y + h - (big ? -0.04 : 0.1), hex);
      }
    },
    back(x, z, nx, nz, w, y0, y1, hex) { const h = w / 2, P = (u, y) => [x + nz * u, y, z - nx * u]; f.quad(hex, P(-h, y0), P(h, y0), P(h, y1), P(-h, y1), [-nx, 0, -nz]); },
    /** Barrel vault over a rectangle, axis along 'x' or 'z', with ribs every `pitch` metres and closed ends in `end`. */
    barrel(x0, x1, z0, z1, y0, rise, hex, along, { ribs = null, pitch = 1.6, end = hex, over = 0, n = 10, purlins = 0 } = {}) {
      const X = along === 'x', u0 = (X ? x0 : z0) - over, u1 = (X ? x1 : z1) + over, m = X ? (z0 + z1) / 2 : (x0 + x1) / 2, r = (X ? z1 - z0 : x1 - x0) / 2 + over;
      const P = (u, i, k = 0) => { const a = (Math.PI * i) / n, v = m - Math.cos(a) * (r + k), y = y0 + Math.sin(a) * (rise + k); return X ? [u, y, v] : [v, y, u]; };
      const out = (i) => { const a = (Math.PI * (i + 0.5)) / n, v = -Math.cos(a) * rise, y = Math.sin(a) * r; return X ? [0, y, v] : [v, y, 0]; };
      const strip = (a, b, k, h) => { for (let i = 0; i < n; i++) f.quad(h, P(a, i, k), P(b, i, k), P(b, i + 1, k), P(a, i + 1, k), out(i)); };
      strip(u0, u1, 0, hex);
      if (ribs) {
        const c = Math.max(1, Math.round((u1 - u0) / pitch));
        for (let i = 0; i <= c; i++) { const u = u0 + ((u1 - u0) * i) / c; strip(Math.max(u0, u - 0.05), Math.min(u1, u + 0.05), 0.05, ribs); }
        for (let j = 1; j <= purlins; j++) { const t = (n * j) / (purlins + 1), d = 0.05 / (r * Math.PI / n); f.quad(ribs, P(u0, t - d, 0.05), P(u1, t - d, 0.05), P(u1, t + d, 0.05), P(u0, t + d, 0.05), out(t - 0.5)); }
      }
      if (end) for (const [u, s] of [[u0 + over, -1], [u1 - over, 1]]) for (let i = 0; i < n; i++) f.tri(end, P(u, i), P(u, i + 1), X ? [u, y0, m] : [m, y0, u], X ? [s, 0, 0] : [0, 0, s]);
    },
    /** Glazing bars over a wall: posts every `step`, `rows` rails. */
    grid(e, y0, y1, step, rows, hex, w = 0.08, out = 0.05) {
      const n = Math.max(1, Math.round(e.len / step)), T = (t, y) => [e.a[0] + ((e.b[0] - e.a[0]) * t) / e.len + e.n[0] * out, y, e.a[1] + ((e.b[1] - e.a[1]) * t) / e.len + e.n[1] * out], N = [e.n[0], 0, e.n[1]];
      for (let i = 0; i <= n; i++) { const t = (e.len * i) / n; f.quad(hex, T(t - w / 2, y0), T(t + w / 2, y0), T(t + w / 2, y1), T(t - w / 2, y1), N); }
      for (let i = 0; i <= rows; i++) { const y = y0 + ((y1 - y0) * i) / rows; f.quad(hex, T(0, y - w / 2), T(e.len, y - w / 2), T(e.len, y + w / 2), T(0, y + w / 2), N); }
    },
    /** Half-round choir: bulges along (nx, nz) from (x, z), with a half-cone roof. Returns its wall ring. */
    apse(x, z, nx, nz, r, y0, eave, top, wall, roofHex, n = 8, trim = C.trim) {
      const ring = Array.from({ length: n + 1 }, (_, i) => { const a = Math.PI * (i / n - 0.5), c = Math.cos(a) * r, s = Math.sin(a) * r; return [x + nx * c + nz * s, z + nz * c - nx * s]; });
      f.walls(ring, y0, eave, wall); f.band(ring, eave - 0.35, eave, 0.25, trim);
      const g = p.grow(ring, 0.35);
      for (let i = 0; i < n; i++) { const a = g[i], b = g[i + 1]; f.tri(roofHex, [a[0], eave, a[1]], [b[0], eave, b[1]], [x, top, z], [0, 1, 0]); }
      return ring;
    },
    /** Square pier with a pointed cap, for buttress tops and tower corners. */
    pinnacle(x, z, y0, y1, cap, w, hex, capHex) {
      const h = w / 2, r = rect(x - h, x + h, z - h, z + h);
      f.walls(r, y0, y1, hex);
      const q = p.grow(r, 0.08);
      q.forEach((a, i) => { const b = q[(i + 1) % 4]; f.tri(capHex, [a[0], y1, a[1]], [b[0], y1, b[1]], [x, y1 + cap, z], [0, 1, 0]); });
    },
    chimney(x, z, y0, y1, w, d, hex) { const r = rect(x - w / 2, x + w / 2, z - d / 2, z + d / 2); f.walls(r, y0, y1, hex); f.band(r, y1 - 0.25, y1, 0.1, hex); const g = r.map(([a, b]) => [a, y1 - 0.02, b]); f.quad(C.dark, ...g, [0, 1, 0]); },
    clock(x, z, nx, nz, y, r) {
      p.disc(r * 1.15, C.trim, x, y, z, nx, nz, 0.1); p.disc(r, DIAL, x, y, z, nx, nz, 0.13);
      const hand = (a, l, w) => { const s = Math.sin(a), c = Math.cos(a), P = (u, v) => [x + nz * u + nx * 0.16, y + v, z - nx * u + nz * 0.16]; f.quad(C.dark, P(-c * w, s * w), P(c * w, -s * w), P(s * l + c * w * 0.5, c * l - s * w * 0.5), P(s * l - c * w * 0.5, c * l + s * w * 0.5), [nx, 0, nz]); };
      hand(5.25, r * 0.55, r * 0.07); hand(1.05, r * 0.85, r * 0.05);
    },
    done() {
      if (openings.length) recess(lists, openings);
      openings.length = 0;
      for (const [hex, l] of lists) p.tris(l, hex);
      lists.clear();
    },
  };
  return f;
}

const area = (q) => { let a = 0; for (let i = 0; i < q.length; i++) { const v = q[i], w = q[(i + 1) % q.length]; a += v[0] * w[1] - w[0] * v[1]; } return a / 2; };
/** The outline without its dents, counter-clockwise: holes have to be convex. */
const hull = (pts) => { const q = [...pts]; for (let i = 0; i < q.length;) { const a = q[(i + q.length - 1) % q.length], b = q[i], c = q[(i + 1) % q.length]; if ((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]) < 0) { q.splice(i, 1); i = Math.max(0, i - 1); } else i++; } return q; };
/** Split convex polygon `q` by the line a -> b: [left of it, right of it]. */
function split(q, a, b) {
  const L = [], R = [], dx = b[0] - a[0], dy = b[1] - a[1], first = dx * (q[0][1] - a[1]) - dy * (q[0][0] - a[0]);
  for (let i = 0, s = first; i < q.length; i++) { // s, t: how far this corner and the next lie to the left
    const v = q[i], last = i + 1 === q.length, w = last ? q[0] : q[i + 1], t = last ? first : dx * (w[1] - a[1]) - dy * (w[0] - a[0]);
    if (s >= 0) L.push(v);
    if (s <= 0) R.push(v);
    if (s * t < 0) { const k = s / (s - t), m = [v[0] + (w[0] - v[0]) * k, v[1] + (w[1] - v[1]) * k]; L.push(m); R.push(m); }
    s = t;
  }
  return [L, R];
}

/** A polygon with its bounds, which rule out most walls cheaply. */
const boxed = (pts) => {
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (let i = 0; i < pts.length; i++) { const x = pts[i][0], y = pts[i][1]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  return { pts, x0, x1, y0, y1 };
};

const FACING = 0.99999; // cosine: a wall and a window look the same way

/**
 * Cut the openings out of the upright triangles in `lists` and set each window back into its hole.
 * A landmark has thousands of triangles and few of them hold a window, so they stay plain numbers in `from` until one is cut.
 */
function recess(lists, openings) {
  let most = 0;
  for (const l of lists.values()) most += l.length / 9;
  // Ledges: tops and undersides of thin bands, which would cross the holes. ledgeBox: x0, x1, z0, z1.
  const ledgeFrom = [], ledgeAt = [], ledgePolys = [], ledgeBox = new Float64Array(4 * most), byHeight = new Map(); // a facade has few different ledges, so a window has few heights to look at
  // Walls: each lies in the plane X * x + Z * z = d.
  const wallFrom = [], wallAt = [], wallPolys = [], plane = new Float64Array(3 * most);
  const hexes = [];
  for (const [hex, l] of lists) {
    const keep = [];
    for (let i = 0; i < l.length; i += 9) {
      const ux = l[i + 3] - l[i], uy = l[i + 4] - l[i + 1], uz = l[i + 5] - l[i + 2], vx = l[i + 6] - l[i], vy = l[i + 7] - l[i + 1], vz = l[i + 8] - l[i + 2];
      const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, len = Math.hypot(nx, ny, nz);
      if (Math.abs(ny) > len * 0.999 && len < 0.25 * Math.max(Math.hypot(ux, uz), Math.hypot(vx, vz))) {
        const id = ledgeAt.length, b = 4 * id, at = byHeight.get(l[i + 1]);
        ledgeFrom.push(l); ledgeAt.push(i); ledgePolys.push(null);
        ledgeBox[b] = Math.min(l[i], l[i + 3], l[i + 6]) - 1e-3; ledgeBox[b + 1] = Math.max(l[i], l[i + 3], l[i + 6]) + 1e-3;
        ledgeBox[b + 2] = Math.min(l[i + 2], l[i + 5], l[i + 8]) - 1e-3; ledgeBox[b + 3] = Math.max(l[i + 2], l[i + 5], l[i + 8]) + 1e-3;
        if (at) at.push(id); else byHeight.set(l[i + 1], [id]);
        continue;
      }
      if (len < 0.3 || Math.abs(ny) > len * 1e-3) { keep.push(l[i], l[i + 1], l[i + 2], l[i + 3], l[i + 4], l[i + 5], l[i + 6], l[i + 7], l[i + 8]); continue; } // too small to hold a window, or not upright
      const X = nx / len, Z = nz / len, w = 3 * wallAt.length;
      plane[w] = X; plane[w + 1] = Z; plane[w + 2] = l[i] * X + l[i + 2] * Z;
      wallFrom.push(l); wallAt.push(i); wallPolys.push(null);
    }
    hexes.push({ out: keep, ledges: ledgeAt.length, walls: wallAt.length }); // up to where they are of this colour
    lists.set(hex, keep);
  }
  /** The walls that look the way a window does, as d, x0, x1, y0, y1 of each: x along the wall, y up. */
  const facing = [], lookFor = (nx, nz) => {
    const ids = [], box = [];
    for (let w = 0; w < wallAt.length; w++) {
      const X = plane[3 * w], Z = plane[3 * w + 1];
      if (!(X * nx + Z * nz >= FACING)) continue;
      const { x0, x1, y0, y1 } = boxed(flat(w));
      ids.push(w); box.push(plane[3 * w + 2], x0, x1, y0, y1);
    }
    return { nx, nz, ids, box: Float64Array.from(box) };
  };
  /** The corners of a wall as (along the wall, height). */
  const flat = (w) => {
    const l = wallFrom[w], X = plane[3 * w], Z = plane[3 * w + 1], q = [];
    for (let k = wallAt[w], end = k + 9; k < end; k += 3) q.push([l[k] * Z - l[k + 2] * X, l[k + 1]]);
    return q;
  };
  const outline = (g) => { const l = ledgeFrom[g], i = ledgeAt[g]; return [[l[i], l[i + 2]], [l[i + 3], l[i + 5]], [l[i + 6], l[i + 8]]]; };
  let same = null;
  for (const o of openings) {
    const d = o.x * o.nx + o.z * o.nz, u = o.x * o.nz - o.z * o.nx, hole = o.line.map(([a, b]) => [a + u, b + o.y]), n = hole.length;
    const { x0: lo, x1: hi, y0: bot, y1: top } = boxed(hole), front = d + 0.14, behind = d - o.depth - 0.05; // also plinths just in front and layers just behind
    const cuts = [];
    if (same?.nx !== o.nx || same.nz !== o.nz) { // the windows of one facade share their direction exactly
      same = facing.find((f) => f.nx === o.nx && f.nz === o.nz);
      if (!same) facing.push(same = lookFor(o.nx, o.nz));
    }
    const cover = new Map(), { ids, box } = same; // cover: area found per wall plane, in centimetres behind the surface
    for (let j = 0, b = 0; j < ids.length; j++, b += 5) {
      if (box[b] > front || box[b] < behind) continue;
      if (box[b + 1] >= hi || box[b + 2] <= lo || box[b + 3] >= top || box[b + 4] <= bot) continue;
      let hit = false;
      const w = ids[j], polys = [];
      for (const q of wallPolys[w] ??= [boxed(flat(w))]) {
        if (q.x0 >= hi || q.x1 <= lo || q.y0 >= top || q.y1 <= bot) { polys.push(q); continue; }
        let rest = q.pts;
        const bits = [];
        for (let k = 0; k < n; k++) {
          const i = k === 0 ? 0 : k < 3 ? n - 3 + k : k - 2; // sides first: whole columns of wall stay in one piece
          const [L, R] = split(rest, hole[i], hole[(i + 1) % n]);
          if (R.length > 2 && area(R) > 1e-5) bits.push(boxed(R));
          rest = L;
          if (rest.length < 3 || area(rest) < 1e-5) { rest = null; break; }
        }
        if (!rest) { polys.push(q); continue; }
        hit = true;
        const back = Math.round((d - box[b]) * 100);
        cover.set(back, (cover.get(back) ?? 0) + area(rest));
        polys.push(...bits);
      }
      if (hit) cuts.push([w, polys]);
    }
    const need = area(hole) * 0.985;
    let plinth = 0, best = 0; // a wall may start on top of a plinth that stands further out
    for (const [back, a] of cover) if (back < -2) plinth = Math.max(plinth, a); else if (back <= 10) best = Math.max(best, a);
    const whole = best > need * 0.5 && best + plinth > need;
    if (whole) {
      for (const [w, polys] of cuts) wallPolys[w] = polys;
      const along = ([x, z]) => [x * o.nz - z * o.nx, x * o.nx + z * o.nz], back = ([a, s]) => [a * o.nz + s * o.nx, s * o.nz - a * o.nx];
      const crosses = (q) => { // near the wall's surface and not just beside the hole
        let a0 = Infinity, a1 = -Infinity;
        for (let i = 0; i < q.length; i++) {
          const x = q[i][0], z = q[i][1], a = x * o.nz - z * o.nx, s = x * o.nx + z * o.nz;
          if (s > front || s < behind) return false;
          if (a < a0) a0 = a; if (a > a1) a1 = a;
        }
        return a1 > lo && a0 < hi;
      };
      // The ground plan of what the hole takes out: ledges that lie beside it need no closer look.
      const { x0, x1, y0: z0, y1: z1 } = boxed([back([lo, front]), back([hi, front]), back([lo, behind]), back([hi, behind])]);
      for (const [y, at] of byHeight) if (y > bot && y < top) for (const g of at) {
        if (ledgeBox[4 * g] > x1 || ledgeBox[4 * g + 1] < x0 || ledgeBox[4 * g + 2] > z1 || ledgeBox[4 * g + 3] < z0) continue;
        const polys = ledgePolys[g] ?? [outline(g)];
        if (polys.some(crosses)) ledgePolys[g] = polys.flatMap((q) => {
          if (!crosses(q)) return [q];
          const v = q.map(along);
          return [split(v, [lo, 0], [lo, 1])[0], split(v, [hi, 0], [hi, 1])[1]].filter((k) => k.length > 2).map((k) => k.map(back));
        });
      }
    }
    o.set(whole ? -o.depth : 0.02);
  }
  let g = 0, w = 0;
  for (const { out: l, ledges, walls } of hexes) {
    for (; g < ledges; g++) {
      const from = ledgeFrom[g], i = ledgeAt[g], y = from[i + 1], polys = ledgePolys[g];
      if (!polys) l.push(from[i], y, from[i + 2], from[i + 3], y, from[i + 5], from[i + 6], y, from[i + 8]);
      else for (const q of polys) for (let k = 1; k + 1 < q.length; k++) l.push(q[0][0], y, q[0][1], q[k][0], y, q[k][1], q[k + 1][0], y, q[k + 1][1]);
    }
    for (; w < walls; w++) {
      const X = plane[3 * w], Z = plane[3 * w + 1], d = plane[3 * w + 2], from = wallFrom[w], polys = wallPolys[w];
      const put = (u, y) => l.push(X * d + Z * u, y, Z * d - X * u);
      if (!polys) for (let k = wallAt[w], end = k + 9; k < end; k += 3) put(from[k] * Z - from[k + 2] * X, from[k + 1]);
      else for (const { pts: q } of polys) for (let k = 1; k + 1 < q.length; k++) { put(q[0][0], q[0][1]); put(q[k][0], q[k][1]); put(q[k + 1][0], q[k + 1][1]); }
    }
  }
}

/** A raised band round the head of an opening in the wall at `[x, z, nx, nz]`, from angle `a0` to `a1`: `y` where the arch springs, `r` its inner radius, `wide` the band, `d` out of the wall. */
export function arch(f, hex, [x, z, nx, nz], y, r, wide, d = 0.1, n = 10, a0 = 0, a1 = Math.PI) {
  const P = (q, a, o) => [x + nz * q * Math.cos(a) + nx * o, y + q * Math.sin(a), z - nx * q * Math.cos(a) + nz * o];
  for (let i = 0; i < n; i++) {
    const a = a0 + ((a1 - a0) * i) / n, b = a0 + ((a1 - a0) * (i + 1)) / n, m = (a + b) / 2, up = [nz * Math.cos(m), Math.sin(m), -nx * Math.cos(m)];
    f.quad(hex, P(r, a, d), P(r, b, d), P(r + wide, b, d), P(r + wide, a, d), [nx, 0, nz]);
    f.quad(hex, P(r + wide, a, 0), P(r + wide, b, 0), P(r + wide, b, d), P(r + wide, a, d), up); f.quad(hex, P(r, a, 0), P(r, b, 0), P(r, b, d), P(r, a, d), up.map((v) => -v));
  }
}
