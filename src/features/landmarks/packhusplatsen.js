// The row on Packhusplatsen by the river, and Residenset across the canal: Hertziahuset (1901), a granite shipping office (1942),
// the court of appeal (rebuilt 1928) and the governor's residence (1650) with the county office (1921) beside it.
// Plans follow the map outlines. The river and canal fronts are measured off straight-on photographs, scaled from the width of each
// house on the map; the backs, the yards and most of the short sides are guesses, unless a house's own comment says more. Signs and names are left out.
import { C, paint } from '../../core/landmark-kit.js';
import { hash01 } from '../../core/geo.js';
import { at, edges, joints, outside, rect, wall } from './facade.js';
import { key } from './liseberg-gate.js';
import { leaf, oval, relief, rustic, strip } from './old-town.js';

const metal = (hex) => paint(hex, 'copper'), stone = (hex) => paint(hex, 'step'), plaster = (hex) => paint(hex, 'ochre'), granite = (hex) => paint(hex, 'granite'), wood = (hex) => paint(hex, 'wood');
const COPPER = metal('#a3c2b6'), GREEN = metal('#6f9a88'), UP = [0, 1, 0];

/** Where the flagpole by the shipping office stands (its shadow on the air photo of 2021). */
const FLAG = [24.7, 5.8], square = ([x, z], r) => rect(x - r, x + r, z - r, z + r);

export default [
  { name: 'Hertziahuset', at: [-320.1, -73.5], origin: [-314.3, -72.1], heading: 256.2, door: [0, 12], build: hertzia },
  { name: 'Packhusplatsen 3', at: [-330.6, -16.5], origin: [-330.6, -16.5], heading: 256, door: [0, 9.5], solids: [square(FLAG, 0.75)], build: granitePalace },
  { name: 'Hovrätten', at: [-342.9, 60.3], origin: [-342.9, 60.3], heading: 255.8, door: [0, 15.5], solids: [rect(-5.4, 5.4, 13.7, 16.4)], build: court },
  { name: 'Landshövdingeresidenset', at: [-402, 144.7], origin: [-406.8, 162.1], heading: -15.5, door: [-19, -27.5], build: residence },
];

const span = (e, t0, t1) => ({ a: at(e, t0), b: at(e, t1), n: e.n, len: t1 - t0 });
const bays = (e, n) => Array.from({ length: n }, (_, i) => (e.len * (i + 0.5)) / n);
const lid = (f, ring, y, hex) => { for (let i = 1; i + 1 < ring.length; i++) f.tri(hex, [ring[0][0], y, ring[0][1]], [ring[i][0], y, ring[i][1]], [ring[i + 1][0], y, ring[i + 1][1]], UP); };
/** Curved roof over any convex ring: [size, height] steps from the eaves up. */
const dome = (p, ring, y, steps, hex) => {
  const cx = ring.reduce((n, v) => n + v[0], 0) / ring.length, cz = ring.reduce((n, v) => n + v[1], 0) / ring.length;
  const at = (k) => ring.map(([x, z]) => [cx + (x - cx) * k, cz + (z - cz) * k]);
  for (let i = 0; i + 1 < steps.length; i++) p.walls(at(steps[i][0]), y + steps[i][1], y + steps[i + 1][1], hex, at(steps[i + 1][0]));
};

/** Hertziahuset: orange-brown brick on rough granite, a row of small arches under the eaves, copper domes on the corners. */
function hertzia(p, f, drop) {
  const BRICK = paint('#d2b09a', 'brick'), GRANITE = granite('#bfaba0'), BAND = stone('#dcc8b6'), LEAD = metal('#8f8d92'), SASH = wood('#4c2c25'), OAK = wood('#6e432c'), BLACK = paint('#1d1d1f', 0), GLASS = paint('#6f8791', 'glass');
  const EAVE = 19.7, TOP = 21.9, Z = 10.8, MID = 0.2;
  const ring = [[-13.6, -14.6], [-6.6, -3.4], [6.7, -3.4], [16.4, -9.1], [25.9, 7.5], [25.5, Z], [-25.1, Z], [-25.3, -1.3], [-28.5, -6.5]], E = edges(ring);
  f.walls(ring, -drop, 5.9, GRANITE); f.walls(ring, 6.25, EAVE, BRICK); f.band(ring, 5.9, 6.25, 0.16, BAND); f.band(ring, -drop, 0.55, 0.14, GRANITE);
  for (const [y0, y1, d] of [[9.15, 9.4, 0.08], [12.1, 12.35, 0.07], [15.35, 15.65, 0.12]]) f.band(ring, y0, y1, d, BAND);
  f.band(ring, 19.1, 19.35, 0.3, BAND); f.band(ring, 19.35, EAVE, 0.42, BRICK);
  // Roof: a slope of copper with long skylights, a terrace of pale slabs on top, and behind it low brick storeys under green sheet, set back from the river.
  const inner = p.grow(ring, -1.9);
  f.slope(p.grow(ring, 0.4), inner, EAVE, TOP, COPPER);
  for (const r of [[1, 2, 4, 5, 6, 7], [7, 1, 0, 8], [2, 3, 4]]) lid(f, r.map((i) => inner[i]), TOP, paint('#b7b2a6', 'paving'));
  const along = (a, b, m) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [a[0] + ((b[0] - a[0]) * m) / l, a[1] + ((b[1] - a[1]) * m) / l]; };
  const wing = [inner[0], inner[1], along(inner[1], inner[7], 8), along(inner[0], inner[8], 8)];
  for (const [r, h] of [[wing, 2.5], [rect(-3.6, 6.3, -1.2, 5.6), 2.9], [[[10.6, -3.2], [15.5, -5.8], [19, -0.2], [19, 4.4], [10.6, 4.4]], 2.4]]) {
    const lip = p.grow(r, 0.35), top = p.grow(r, -2.2), y = TOP + h; f.walls(r, TOP, y, BRICK); f.walls(lip, y - 0.16, y, COPPER); f.slope(lip, top, y, y + 0.8, COPPER); lid(f, top, y + 0.8, COPPER);
    f.slope(lip, r, y - 0.16, y - 0.16, COPPER);
  }

  const o = { frame: BAND, fw: 0.17, out: 0.07, bar: SASH, bars: [2, 1], lit: 0.45, thick: 0.045 };
  /** Everything above the shops in one bay: three storeys of wide windows, then two small arches. */
  const bay = (x, z, n) => {
    f.window(x, z, ...n, 6.55, 1.75, 2.1, o); f.window(x, z, ...n, 9.65, 1.75, 2.05, o); f.window(x, z, ...n, 12.6, 1.75, 2.3, { ...o, arch: 0.35 });
    f.block(x, z, ...n, 2.2, 12.36, 12.5, 0.22, BAND); f.block(x, z, ...n, 2.3, 11.86, 12.1, 0.16, BAND);
    for (const s of [-0.88, 0.88]) f.window(x + n[1] * s, z - n[0] * s, ...n, 15.95, 0.85, 1.95, { ...o, arch: true, bars: [0, 1], frame: BRICK });
  };
  const shop = (x, z, n, awning = true) => {
    f.window(x, z, ...n, 0.75, 1.9, 1.95, { ...o, frame: GRANITE, bars: [1, 0], lit: 0.9 }); f.window(x, z, ...n, 3.1, 1.9, 2.1, { ...o, arch: 0.45, frame: GRANITE, fw: 0.26, out: 0.12, lit: 0.8 });
    if (!awning) return;
    const P = (u, y, d) => [x + n[1] * u + n[0] * d, y, z - n[0] * u + n[1] * d];
    f.quad(BLACK, P(-1.05, 3, 0.1), P(1.05, 3, 0.1), P(1.05, 2.55, 0.8), P(-1.05, 2.55, 0.8), UP); f.quad(BLACK, P(-1.05, 2.55, 0.8), P(1.05, 2.55, 0.8), P(1.05, 2.3, 0.8), P(-1.05, 2.3, 0.8), [n[0], 0, n[1]]);
    for (const s of [-1.05, 1.05]) f.tri(BLACK, P(s, 3, 0.1), P(s, 2.55, 0.8), P(s, 2.55, 0.1), [n[1] * s, 0, -n[0] * s]);
  };
  const face = (e, n, ground = 0) => { for (const t of bays(e, n)) { bay(...at(e, t), e.n); shop(...at(e, t), e.n, ground < 0.6); } };
  for (let i = 0; i < 5; i++) for (const s of [-1, 1]) { const x = MID + s * (6 + 3.43 * i); bay(x, Z, [0, 1]); shop(x, Z, [0, 1]); }
  face(span(E[3], 0.3, 14.2), 4); face(span(E[6], 4.8, 12), 2, 1); face(span(E[7], 0.3, 5.9), 1, 1); face(span(E[8], 0.3, 16.6), 5, 1);
  for (const e of [E[0], E[1], E[2]]) for (const y of [2, 6.6, 9.7, 12.6, 15.9]) f.row(e, Math.round(e.len / 3.2), y, 1.4, 2, { ...o, bars: [1, 1] });
  // Corbels under the eaves.
  for (const i of [3, 5, 6, 7, 8]) { const e = E[i], n = Math.round(e.len / 0.62); for (const t of bays(e, n)) f.block(...at(e, t), ...e.n, 0.26, 18.55, 19.1, 0.24, BRICK); }
  // Skylights along the river side.
  const onRoof = (x, v, d = 0.05) => { const y = EAVE + 0.35 + v * 1.6, z = Z + 0.4 - ((y - EAVE) / (TOP - EAVE)) * 2.3; return [x, y + d, z + d]; };
  for (let i = 0; i < 5; i++) for (const s of [-1, 1]) {
    const x = MID + s * (6 + 3.43 * i); if (Math.abs(x) > 20.3) continue;
    f.quad(LEAD, onRoof(x - 1.4, -0.04, 0.03), onRoof(x + 1.4, -0.04, 0.03), onRoof(x + 1.4, 1.04, 0.03), onRoof(x - 1.4, 1.04, 0.03), [0, 0.7, 0.7]);
    for (let k = -1; k <= 1; k++) f.quad(GLASS, onRoof(x + k * 0.9 - 0.4, 0, 0.06), onRoof(x + k * 0.9 + 0.4, 0, 0.06), onRoof(x + k * 0.9 + 0.4, 1, 0.06), onRoof(x + k * 0.9 - 0.4, 1, 0.06), [0, 0.7, 0.7]);
  }
  for (const [a, b] of [[-20, -4.6], [5, 20.4]]) { for (const h of [0.55, 1.05]) p.limb([a, TOP + h, 8.6], [b, TOP + h, 8.6], 0.025, 0.025, LEAD, 4); for (let x = a; x <= b + 0.01; x += (b - a) / 8) p.limb([x, TOP, 8.6], [x, TOP + 1.05, 8.6], 0.025, 0.025, LEAD, 4); }
  for (const x of [-16.6, -12.4, -8.1, 8.2, 12.3, 16.4]) { p.cyl(0.05, 0.09, 6.8, 6, C.white, x, TOP + 3.4, 8.2); p.ball(0.12, C.gold, x, TOP + 6.85, 8.2); }

  /** Corner tower standing in the wall `e`, `t` = its middle. */
  const tower = (e, t) => {
    const [x, z] = at(e, t), [nx, nz] = e.n, P = (u, d) => [x + nz * u + nx * d, z - nx * u + nz * d], W = 2.3;
    f.block(x, z, nx, nz, W * 2, -drop, 9.4, 0.2, GRANITE); f.block(x, z, nx, nz, W * 2, 9.4, EAVE, 0.16, BRICK); // foot
    shop(x + nx * 0.2, z + nz * 0.2, e.n); for (const [y, h, a] of [[6.55, 2.1, 0], [9.65, 2.05, 0], [12.6, 2.3, 0.35], [15.9, 2.1, true]]) f.window(x + nx * (y < 9 ? 0.2 : 0.16), z + nz * (y < 9 ? 0.2 : 0.16), nx, nz, y, 1.45, h, { ...o, arch: a || false, bars: [1, 1], ...(y < 9 ? { frame: GRANITE } : {}) });
    const body = [P(-W, -W * 2 + 0.16), P(W, -W * 2 + 0.16), P(W, 0.16), P(-W, 0.16)];
    f.walls(body, EAVE - 0.7, 22.1, BRICK); f.band(body, 19.0, 19.2, 0.1, BAND); f.band(body, 21.75, 22.1, 0.22, BRICK); f.band(body, 22.1, 22.6, 0.4, BAND);
    for (const q of edges(body)) for (const s of [-1.15, 0, 1.15]) f.window(...at(q, q.len / 2 + s), ...q.n, 19.65, 0.72, 1.55, { ...o, arch: true, bars: [0, 1], fw: 0.12 });
    const top = p.grow(body, 0.3), [cx, cz] = P(0, -W + 0.16);
    dome(p, top, 22.6, [[1, 0], [1.02, 0.4], [0.97, 1], [0.84, 1.7], [0.63, 2.4], [0.4, 3], [0.22, 3.6], [0.1, 4.3], [0.02, 5]], COPPER);
    p.limb([cx, 27.2, cz], [cx, 28.6, cz], 0.05, 0.02, COPPER, 5); p.ball(0.13, COPPER, cx, 27.75, cz);
    f.window(x + nx * 0.47, z + nz * 0.47, nx, nz, 22.75, 1.1, 0.75, { arch: true, frame: COPPER, fw: 0.16, out: 0.12, bars: [1, 0], lit: 0.2 });
  };
  tower(E[5], 2.6); tower(E[5], E[5].len - 2.6); tower(E[3], E[3].len - 2.55); tower(E[6], 2.55);
  // The cut corner by the side street is granite as high as the towers, with a shop door.
  const c = E[4], [qx, qz] = at(c, c.len / 2);
  f.block(qx, qz, ...c.n, c.len + 0.2, -drop, 9.4, 0.18, GRANITE);
  f.window(qx + c.n[0] * 0.18, qz + c.n[1] * 0.18, ...c.n, 0.25, 1.5, 2.5, { glass: OAK, bars: [1, 0], bar: OAK, frame: GRANITE, fw: 0.2, out: 0.12, panes: true });
  f.window(qx + c.n[0] * 0.18, qz + c.n[1] * 0.18, ...c.n, 3.15, 1.9, 2.05, { ...o, arch: 0.45, frame: GRANITE, fw: 0.26, out: 0.12, lit: 0.8 });
  // Round oriel on each river corner, hanging from a granite cup.
  for (const [x, z, a] of [[25.5, 10.6, 0.75], [-25.2, 10.7, -0.79]]) {
    const R = 1.55;
    p.lathe([[0.12, 0], [0.3, 0.25], [0.45, 0.7], [0.95, 1.3], [1.5, 1.75], [1.7, 2.05], [1.7, 2.3]], 18, GRANITE, x, 7.1, z);
    p.cyl(R, R, 10, 24, BRICK, x, 14.4, z);
    for (const [y, h] of [[12.1, 0.25], [15.4, 0.25], [18.7, 0.3]]) p.cyl(R + 0.1, R + 0.1, h, 24, BAND, x, y + h / 2, z);
    p.cyl(R + 0.35, R + 0.12, 0.45, 24, BRICK, x, 19.25, z); p.cyl(R + 0.42, R + 0.42, 0.22, 24, BAND, x, 19.6, z);
    p.lathe([[2, 0], [1.95, 0.35], [1.65, 0.9], [1.1, 1.35], [0.45, 1.6], [0.08, 1.75], [0.03, 2.5]], 20, COPPER, x, 19.7, z);
    for (const q of [-0.85, 0, 0.85]) { const n = [Math.sin(a + q), Math.cos(a + q)]; for (const [y, h, arch] of [[9.75, 2, false], [12.75, 2.2, false], [15.95, 2, true]]) f.window(x + n[0] * R, z + n[1] * R, ...n, y, 0.8, h, { ...o, arch, bars: [0, 1], fw: 0.12, out: 0.08, depth: 0.02 }); }
  }

  // Middle: granite portal, five storeys, small arches and the big dome with its lantern.
  const M = 4.25, front = (y0, y1, d, hex) => f.block(MID, Z, 0, 1, M * 2, y0, y1, d, hex);
  front(-drop, 9.3, 0.3, GRANITE); front(9.3, EAVE, 0.2, BRICK); f.block(MID, Z, 0, 1, M * 2 + 0.2, 9.15, 9.45, 0.42, BAND);
  const z1 = Z + 0.3, z2 = Z + 0.2;
  f.window(MID, z1, 0, 1, 6.5, 4.4, 1.95, { ...o, arch: 1.5, frame: BAND, fw: 0.45, out: 0.2, bars: [3, 0], lit: 1 });
  f.block(MID, z1, 0, 1, 5, 5.05, 5.75, 0.14, BAND); // name panel, left blank
  f.window(MID, z1, 0, 1, 0.5, 1.9, 2.65, { glass: OAK, bars: [1, 0], bar: OAK, frame: BAND, fw: 0.16, out: 0.12, panes: true });
  for (const s of [-1, 1]) { f.window(MID + s * 1.75, z1, 0, 1, 1.3, 0.75, 1.85, { ...o, frame: BAND, bars: [0, 1], lit: 1 }); p.cyl(0.13, 0.15, 2.6, 10, BAND, MID + s * 2.45, 1.85, z1 + 0.2); p.box(0.45, 0.25, 0.45, BAND, MID + s * 2.45, 3.27, z1 + 0.2); p.box(0.45, 0.5, 0.45, GRANITE, MID + s * 2.45, 0.3, z1 + 0.2); }
  f.window(MID, z1, 0, 1, 3.55, 3.9, 1.15, { ...o, arch: 0.75, frame: BAND, fw: 0.3, out: 0.18, bars: [2, 0], lit: 1 }); p.steps(MID, z1, 0, 1, 3.4, 0.45, 0.32);
  for (const x of [-2.25, 0, 2.25]) {
    f.window(MID + x, z2, 0, 1, 9.75, 1.45, 1.95, { ...o, bars: [1, 1] }); f.window(MID + x, z2, 0, 1, 12.6, 1.45, 2.3, { ...o, arch: 0.35, bars: [1, 1] }); f.window(MID + x, z2, 0, 1, 15.9, 1.45, 2.2, { ...o, arch: true, bars: [1, 1] });
    f.block(MID + x, z2, 0, 1, 1.95, 11.86, 12.12, 0.24, BAND);
  }
  const body = rect(MID - M, MID + M, 3.2, z2);
  f.walls(body, EAVE - 0.7, 21.7, BRICK); f.band(body, 19.0, 19.25, 0.14, BAND); f.band(body, 21.5, 21.75, 0.2, BRICK); f.band(body, 21.75, 22.3, 0.42, BAND);
  for (const q of edges(body)) for (const s of [-2.6, -1.3, 0, 1.3, 2.6]) f.window(...at(q, q.len / 2 + s), ...q.n, 19.6, 0.8, 1.65, { ...o, arch: true, bars: [0, 1], fw: 0.13 });
  dome(p, p.grow(body, 0.25), 22.3, [[1, 0], [1.01, 0.6], [0.98, 1.3], [0.9, 2.05], [0.77, 2.7], [0.58, 3.2], [0.36, 3.5], [0.15, 3.6], [0, 3.6]], LEAD);
  f.window(MID, z2 + 0.42, 0, 1, 22.5, 2.5, 1.45, { arch: 1.2, frame: LEAD, fw: 0.28, out: 0.2, bars: [2, 0], lit: 0.8 });
  const cz = (3.2 + z2) / 2;
  p.cyl(1.05, 1.25, 0.9, 8, LEAD, MID, 26.1, cz); for (let i = 0; i < 8; i++) { const a = ((i + 0.5) * Math.PI) / 4; p.cyl(0.12, 0.12, 1.7, 6, GREEN, MID + Math.cos(a) * 0.82, 27.35, cz + Math.sin(a) * 0.82); }
  p.cyl(0.32, 0.32, 1.7, 8, LEAD, MID, 27.35, cz);
  p.lathe([[1.15, 0], [1.15, 0.18], [0.92, 0.35], [0.98, 0.8], [0.8, 1.4], [0.42, 2.05], [0.18, 2.7], [0.07, 3.5], [0.02, 4.3]], 8, COPPER, MID, 28.15, cz); p.ball(0.16, C.gold, MID, 31.75, cz);
}

/** A sitting or striding figure, 1.9 m high, in flat relief on a wall: head, body, a raised arm, thighs and shins. */
function figure(f, e, t, y, s, hex) {
  const S = [(e.b[0] - e.a[0]) / e.len, (e.b[1] - e.a[1]) / e.len], [x, z] = at(e, t), P = (u, v, d) => [x + S[0] * u * s + e.n[0] * d, y + v, z + S[1] * u * s + e.n[1] * d];
  for (const [u, v, outline, d] of [[0.02, 1.62, oval(0.13, 0.16, 8), 0.11], [0, 1.12, leaf(0.9, 0.42, 1.65), 0.13], [0.22, 1.6, leaf(0.75, 0.16, 1.05), 0.08], [-0.26, 1.16, leaf(0.6, 0.15, 0.9), 0.08],
    [0.14, 0.72, leaf(0.62, 0.24, -0.45), 0.11], [-0.1, 0.55, leaf(0.75, 0.22, 1.3), 0.1], [0.3, 0.32, leaf(0.66, 0.17, 1.35), 0.09], [-0.22, 0.12, leaf(0.5, 0.14, 0.5), 0.07]])
    outline.forEach(([a, b], i) => { const [c, g] = outline[(i + 1) % outline.length]; f.tri(hex, P(u + a, v + b, 0.012), P(u + c, v + g, 0.012), P(u, v, d * 1.6), [e.n[0], 0, e.n[1]]); });
}

/** Shipping office of 1942 by Sven Steen: smooth granite slabs, weathered here and there, a plain grid of windows, a French balcony with a key pattern
 * along the whole third floor. River front and south end off photos, the north end's windows off the air photo; the yard side is a guess, its spiral stair left out. */
function granitePalace(p, f, drop) {
  const SLAB = plaster('#abaaa7'), WORN = plaster('#9b9995'), PALE = plaster('#b8b7b3'), JOINT = stone('#c1beb7'), CARVED = stone('#bab6ae'), FIGURE = stone('#d2cdc3'), GROOVE = paint('#8c8982', 0), SASH = wood('#5b3630'), EAVE = 19.1, Z = 8.3;
  const ring = rect(-19.1, 19.1, -Z, Z), E = edges(ring);
  f.walls(ring, -drop, 0.8, granite('#8f8c87')); f.walls(ring, 0.8, EAVE, SLAB); f.band(ring, 5.02, 5.2, 0.12, CARVED);
  f.band(ring, EAVE - 0.12, EAVE + 0.12, 0.85, GREEN); f.hip(-19.1, 19.1, -Z, Z, EAVE + 0.12, 21, GREEN, { over: 0.8, end: 7 });
  const upper = { frame: SASH, fw: 0.09, out: 0.015, bar: SASH, bars: [1, 0], lit: 0.4, depth: 0.2 }, low = { ...upper, frame: CARVED, fw: 0.2, out: 0.09, sill: 0.14 };
  for (const [k, e] of E.entries()) {
    const ts = k % 2 ? [0.18, 0.415, 0.585, 0.82].map((q) => q * e.len) : bays(span(e, 1, e.len - 1), 13).map((t) => t + 1);
    for (const [i, t] of ts.entries()) for (const [y, h] of [[1.75, 2.05], [6.1, 1.5], [9.5, 1.45], [12.95, 1.45], [16.15, 1.45]]) {
      if (k === 2 && y < 2 && Math.abs(i - 6) < 2) continue; // the way in
      f.window(...at(e, t), ...e.n, y, y < 2 ? 1.45 : 1.35, h, y < 2 ? low : upper);
    }
    const holes = [...f.holes(e), ...(k === 2 ? [[e.len / 2, 6.8, 0, 5.2], [e.len / 2, 36.8, 8.2, 1.15]] : [])], ROW = (EAVE - 1.1) / 20, COL = e.len / Math.round(e.len / 1.27);
    rustic(f, e, 0.8, EAVE - 0.3, 20, JOINT, holes.map(([t, w, y, h]) => [t, w / 2 + 0.1, y - 0.1, y + h + 0.1])); joints(f, e, 0.8, EAVE - 0.3, JOINT, holes, COL);
    // Single slabs darker or paler than the rest, more of the dark ones under the sills.
    for (let r = 0; r < 20; r++) for (let c = 0; (c + 1) * COL < e.len + 0.01; c++) {
      const t = c * COL, y = 0.8 + r * ROW, under = holes.some(([m, w, b]) => Math.abs(t + COL / 2 - m) < w / 2 + 0.3 && b > y && b < y + 2 * ROW), v = hash01(k * 71.3 + r * 9.7 + c * 3.1);
      if (y + ROW > EAVE - 0.29 || (v > (under ? 0.6 : 0.3) && v < 0.9) || Math.abs(y + ROW / 2 - 5.1) < 0.6 || holes.some(([m, w, b, h]) => t < m + w / 2 + 0.12 && t + COL > m - w / 2 - 0.12 && y < b + h + 0.12 && y + ROW > b - 0.16)) continue;
      const [a, b] = [at(e, t + 0.04), at(e, t + COL - 0.04)], P = ([x, z], h) => [x + e.n[0] * 0.012, h, z + e.n[1] * 0.012];
      f.quad(v < 0.9 ? WORN : PALE, P(a, y + 0.04), P(b, y + 0.04), P(b, y + ROW - 0.04), P(a, y + ROW - 0.04), [e.n[0], 0, e.n[1]]);
    }
    f.drains(e, 0.5, -drop, EAVE - 0.2, { out: 0.1, hex: GREEN });
    if (k === 1) { figure(f, e, 0.3 * e.len, 1.85, 1, FIGURE); figure(f, e, 0.7 * e.len, 1.85, -1, FIGURE); }
    if (k === 2) for (let i = 4; i < 8; i++) figure(f, e, (ts[i] + ts[i + 1]) / 2, 5.95, i % 2 ? 1 : -1, FIGURE);
  }
  // The balcony: a thin slab, and a parapet of stone cut in a key pattern.
  f.block(0, Z, 0, 1, 36.6, 8.24, 8.38, 0.62, CARVED); f.block(0, Z + 0.46, 0, 1, 36.6, 8.38, 9.28, 0.12, GROOVE); f.block(0, Z + 0.43, 0, 1, 36.6, 9.26, 9.34, 0.2, CARVED);
  for (const s of [-1, 1]) f.block(s * 18.24, Z, 0, 1, 0.12, 8.38, 9.28, 0.46, SLAB);
  key(f, { a: [-18.2, Z + 0.58], b: [18.2, Z + 0.58], n: [0, 1], len: 36.4 }, 8.47, 9.18, 0.03, CARVED, 0.95, 0.13);
  // Entrance: a deep frame of ribbed stone round glazed doors of oak, three windows wide.
  strip(f, 0, Z, 0, 1, 6.7, 0.1, 5.02, 0.1, CARVED);
  f.window(0, Z + 0.1, 0, 1, 0.3, 5, 4.1, { glass: SASH, bars: [5, 1], bar: SASH, frame: CARVED, fw: 0.4, out: 0.16, depth: 0.6, panes: true }); p.steps(0, Z, 0, 1, 6, 0.28, 0.35);
  for (const s of [-1, 1]) for (const u of [2.72, 2.86, 3]) f.block(s * u, Z + 0.1, 0, 1, 0.06, 0.4, 4.7, 0.2, SLAB);
  p.cyl(0.05, 0.09, 6.5, 8, C.white, 0, 23.6, 4); p.ball(0.13, C.gold, 0, 26.9, 4);
  // The flagpole on the corner towards the canal: a tall foot of green bronze with sails and figures, here only its outline.
  const [u, v] = FLAG, g = p.ground(u, v), BRONZE = paint('#5f8d7c', 'bronze'), POLE = paint('#5f6973', 0);
  p.box(1.5, 0.75, 1.5, CARVED, u, g + 0.02, v); p.box(1.15, 0.2, 1.15, CARVED, u, g + 0.49, v);
  p.cyl(0.34, 0.42, 2.5, 8, BRONZE, u, g + 1.84, v); p.cyl(0.62, 0.36, 0.4, 8, BRONZE, u, g + 3.29, v); p.cyl(0.3, 0.44, 0.4, 8, BRONZE, u, g + 3.69, v);
  for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 2 + Math.PI / 4, X = u + Math.cos(a) * 0.46, W = v + Math.sin(a) * 0.46; p.limb([X, g + 1, W], [X, g + 3.2, W], 0.1, 0.08, BRONZE, 6); p.ball(0.13, BRONZE, u + Math.cos(a) * 0.55, g + 3.65, v + Math.sin(a) * 0.55); }
  p.cyl(0.07, 0.17, 13, 10, POLE, u, g + 10, v); p.ball(0.16, C.gold, u, g + 16.6, v);
}

/** Its roof on the aerial photo of 2025: green copper to three streets, a grey deck behind it with a hipped roof of glass over the yard. */
function courtRoof(f, y0, y1) {
  const MINT = metal('#84b9a5'), DECK = paint('#9a938f', 'roofing'), GLASS = paint('#3f7f9a', 'pane'), WHITE = paint('#d5dad9', 0);
  const O = [[-26.7, -14.7], [26.2, -14.7], [26.2, 14.5], [-26.7, 14.5]], I = [[-18, -13.4], [19.5, -13.4], [19.5, 4.6], [-18, 4.6]], n = [[0, -0.8], [0.4, 0], [0, 0.4], [-0.4, 0]], V = ([x, z], y) => [x, y, z];
  O.forEach((a, i) => { const k = (i + 1) % 4; f.quad(MINT, V(a, y0), V(O[k], y0), V(I[k], y1), V(I[i], y1), [n[i][0], 1, n[i][1]]); });
  f.quad(DECK, ...I.map((q) => V(q, y1)), UP);
  const [x0, x1, z0, z1] = [-12.7, 13.4, -11.5, 1.6], m = (z0 + z1) / 2, G = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], b = y1 + 0.7, r = b + 2.4, R = [[x0 + 6, m], [x1 - 6, m]], up = (nx, nz) => [nx, 1, nz];
  G.forEach((a, i) => f.quad(WHITE, V(a, y1), V(G[(i + 1) % 4], y1), V(G[(i + 1) % 4], b), V(a, b), [Math.sign(n[i][0]), 0, Math.sign(n[i][1])]));
  f.quad(GLASS, V(G[0], b), V(G[1], b), V(R[1], r), V(R[0], r), up(0, -0.4)); f.quad(GLASS, V(G[3], b), V(G[2], b), V(R[1], r), V(R[0], r), up(0, 0.4)); f.tri(GLASS, V(G[1], b), V(G[2], b), V(R[1], r), up(0.4, 0)); f.tri(GLASS, V(G[0], b), V(G[3], b), V(R[0], r), up(-0.4, 0));
  for (const [g, k] of [[0, 0], [1, 1], [2, 1], [3, 0]]) bar(f, WHITE, V(G[g], b), V(R[k], r)); bar(f, WHITE, V(R[0], r), V(R[1], r));
  for (let i = 1; i < 10; i++) { const x = x0 + ((x1 - x0) * i) / 10, h = Math.min(1, (x - x0) / 6, (x1 - x) / 6); for (const z of [z0, z1]) bar(f, WHITE, [x, b, z], [x, b + 2.4 * h, z + (m - z) * h]); }
}
/** A glazing bar, a hand wide, a little over the glass. */
const bar = (f, hex, a, b) => { const l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1, u = [(-(b[2] - a[2]) / l) * 0.07, ((b[0] - a[0]) / l) * 0.07], P = (p, s) => [p[0] + u[0] * s, p[1] + 0.04, p[2] + u[1] * s]; f.quad(hex, P(a, -1), P(b, -1), P(b, 1), P(a, 1), UP); };

/** Court of appeal: white plaster over a stone ground floor, four tall columns under a balcony, small windows below wide eaves. */
function court(p, f, drop) {
  const WHITE = plaster('#ebe5da'), STONE = stone('#cbbcb0'), JOINT = stone('#9a8c81'), TRIM = stone('#b8ada1'), SASH = wood('#5b5148'), OAK = wood('#3f3027'), EAVE = 17.6;
  const ring = rect(-25.9, 25.4, -13.9, 13.7), [back, right, front, left] = edges(ring), Z = 13.7, X = -0.25;
  f.walls(ring, -drop, 4.55, STONE); f.walls(ring, 4.55, EAVE, WHITE); f.band(ring, 0.75, 0.95, 0.09, STONE); f.band(ring, 4.55, 4.85, 0.16, STONE); f.band(ring, 15.05, 15.25, 0.1, TRIM);
  f.band(ring, EAVE - 0.35, EAVE - 0.15, 0.4, TRIM); f.band(ring, EAVE - 0.15, EAVE + 0.15, 0.85, GREEN); courtRoof(f, EAVE + 0.15, 20.3);
  for (const x of [-15.6, -4.8, 4.6, 15.8]) for (const z of [10.6]) { p.box(1.9, 1.9, 1.2, COPPER, x, 18.95, z); p.box(2.2, 0.14, 1.5, COPPER, x, 19.95, z); }
  const o = { frame: TRIM, fw: 0.17, out: 0.07, bar: SASH, bars: [1, 2], lit: 0.4, depth: 0.24 };
  const face = (e, ts, skip = () => false, crowned = () => false) => {
    const holes = [];
    ts.forEach((t, i) => {
      const [x, z] = at(e, t), n = e.n, end = i === 0 || i === ts.length - 1;
      if (!skip(t)) { f.window(x, z, ...n, 1.75, 1, 1.7, { ...o, frame: STONE, bars: [1, 1] }); holes.push([t, 0.72, 1.5, 3.7]); }
      f.window(x, z, ...n, 5.05, 1.15, 1.95, { ...o, ...(end ? { hood: 0.3 } : {}) });
      f.window(x, z, ...n, 8.35, 1.15, 2.2, { ...o, sill: crowned(t) ? 0 : 0.14, ...(crowned(t) ? { pediment: 0.75, hood: 0.34, fw: 0.24 } : {}) });
      f.window(x, z, ...n, 11.85, 1.15, 2.1, { ...o, sill: 0.14 }); f.window(x, z, ...n, 15.45, 1.05, 1.3, { ...o, bars: [1, 1] });
      if (end) { strip(f, x, z, ...n, 1.5, 7.35, 7.95, 0.08, TRIM); f.block(x, z, ...n, 1.75, 11.35, 11.5, 0.2, TRIM); }
    });
    rustic(f, e, 0.95, 4.55, 7, JOINT, holes);
  };
  const xs = [-22.3, ...Array.from({ length: 13 }, (_, i) => (i - 6) * 3.07), 22.3];
  const near = (t) => Math.abs(front.len / 2 - t) < 5.5;
  face(front, xs.map((x) => front.len / 2 + x), near, (t) => Math.abs(front.len / 2 - t) < 3.5);
  face(back, xs.map((x) => back.len / 2 + x));
  const nine = (e) => bays(span(e, 0, e.len), 9), centre = (e) => (t) => Math.abs(t - e.len / 2) < 3.5;
  face(right, nine(right), undefined, centre(right)); face(left, nine(left));
  for (const [e, t] of [[front, 5.2], [front, front.len - 5.2], [right, 9.2], [right, 18.4], [left, 9.2], [left, 18.4]]) f.drains(e, t, -drop, EAVE - 0.35, { out: 0.18, hex: TRIM });
  // Balcony over the canal side.
  const cz = -0.1; f.block(25.4, cz, 1, 0, 9.8, 7.55, 7.95, 1.1, TRIM); for (const s of [-4.2, -1.4, 1.4, 4.2]) f.block(25.4, cz + s, 1, 0, 0.35, 6.95, 7.55, 0.8, TRIM);
  f.balustrade([26.35, cz - 4.75], [26.35, cz + 4.75], 7.95, TRIM, 0.9, 0.3); for (const s of [-1, 1]) f.balustrade([25.4, cz + s * 4.75], [26.35, cz + s * 4.75], 7.95, TRIM, 0.9, 0.3);
  // Portico.
  f.block(X, Z, 0, 1, 10.8, -drop, 0.3, 2.6, granite('#8f857d'));
  for (const x of [-4.6, -1.77, 1.77, 4.6]) {
    p.box(1.15, 0.35, 1.15, STONE, X + x, 0.47, Z + 1.75); p.cyl(0.47, 0.54, 0.25, 18, STONE, X + x, 0.77, Z + 1.75); p.cyl(0.38, 0.46, 5.35, 20, STONE, X + x, 3.55, Z + 1.75);
    p.cyl(0.56, 0.4, 0.3, 18, STONE, X + x, 6.37, Z + 1.75); p.box(1.12, 0.2, 1.12, STONE, X + x, 6.62, Z + 1.75); f.pilaster(front, front.len / 2 - x, 0.3, 6.72, 0.8, 0.14, STONE);
  }
  p.box(10.6, 0.62, 2.35, STONE, X, 7.03, Z + 1.2); p.box(11.2, 0.26, 2.7, STONE, X, 7.47, Z + 1.3);
  f.balustrade([X - 5.35, Z + 2.4], [X + 5.35, Z + 2.4], 7.6, STONE, 0.95, 0.34); for (const s of [-1, 1]) f.balustrade([X + s * 5.35, Z + 0.1], [X + s * 5.35, Z + 2.4], 7.6, STONE, 0.95, 0.34);
  f.window(X, Z, 0, 1, 0.3, 1.9, 3.4, { glass: OAK, arch: true, bars: [1, 0], bar: SASH, frame: STONE, fw: 0.36, out: 0.16, panes: true });
  for (const s of [-1, 1]) { f.window(X + s * 3.07, Z, 0, 1, 1.75, 1, 1.7, { ...o, frame: STONE, bars: [1, 1] }); p.box(0.28, 0.55, 0.28, C.bronze, X + s * 1.7, 3.1, Z + 0.35); }
}

/** Residenset and Landsstatshuset: a pale pink palace of nine bays with a carved doorway, and a grey roughcast office of the same height. */
function residence(p, f, drop) {
  const PINK = plaster('#f3e0d3'), YELLOW = plaster('#ebe5bd'), GREY = plaster('#cfccca'), LOW = stone('#e0dad3'), TRIM = stone('#d2cac0'), PALE = stone('#e6e0d8'), CARVED = stone('#8b7a69'), BASE = granite('#a3948b'), SASH = wood('#5a2e28'), WHITE = wood('#d9d4ca'), TIN = metal('#8394a6'), OAK = wood('#33261f'), GLAZED = paint('#5d7482', 'pane'), JOINT = stone('#b9b2a9');
  const EAVE = 15.3, EAVE2 = 14.4, Zf = -26, street = (z) => p.ground(-33.3, z); // half a metre outside the west wall
  const main = rect(-32.8, -5.3, Zf, -10.9), W = rect(-32.8, -18.2, -11, 13.5), [front, , , mw] = edges(main), [, we, ws, ww] = edges(W);
  const o = { frame: TRIM, fw: 0.18, out: 0.09, bar: SASH, bars: [1, 2], lit: 0.45, thick: 0.05 };
  for (const r of [main, W]) { for (const e of edges(r)) wall(f, e, -drop, EAVE, (r === main ? e.n[1] : e.n[0]) > 0.9 ? YELLOW : PINK); for (const e of edges(r)) if (r !== main || (e.n[1] < 0.9 && e.n[0] < 0.9)) f.block(...at(e, e.len / 2), ...e.n, e.len + 0.24, 6, 6.35, 0.12, TRIM); f.band(r, EAVE - 0.95, EAVE - 0.85, 0.08, TRIM); f.band(r, EAVE - 0.35, EAVE, 0.55, TRIM); }
  f.band(main, -drop, 0.55, 0.12, BASE);
  f.hip(-32.8, -5.3, Zf, -10.9, EAVE, 18.3, TIN, { over: 0.6, end: 7.5 }); f.hip(-32.8, -18.2, -20, 13.5, EAVE, 18.3, TIN, { over: 0.6, end: 7.3 });
  /** One bay, with a scrolled head over each window; windows below the rising street are left out. */
  const bay = (x, z, n, g = 0, low = true) => {
    for (const [y, h] of [[2.1, 2.25], [6.75, 2.35], [10.85, 2.5]]) {
      if (y < 3 && !low || y < g + 0.5) continue;
      f.window(x, z, ...n, y, 1.25, h, { ...o, sill: 0.16 });
      f.block(x, z, ...n, 0.42, y + h + 0.16, y + h + 0.52, 0.2, TRIM); for (const s of [-1, 1]) f.block(x + n[1] * s * 0.5, z - n[0] * s * 0.5, ...n, 0.34, y + h + 0.16, y + h + 0.32, 0.15, TRIM);
    }
    for (const s of [-0.95, 0.95]) f.block(x + n[1] * s, z - n[0] * s, ...n, 0.2, EAVE - 0.86, EAVE - 0.36, 0.3, TRIM); // brackets
  };
  const X = -19.05;
  for (const d of [0, 3.12, 5.9, 8.75, 11.55]) for (const s of d ? [-1, 1] : [1]) bay(X + s * d, Zf, [0, -1], 0, d > 0);
  const west = { a: ww.a, b: mw.b, n: ww.n, len: 39.5 }; // yard end to canal corner
  // The stone foot climbs with the street.
  for (let z = Zf; z < 13.4; z += 3.95) {
    const x = -32.8, z1 = z + 3.95, a = Math.max(0.55, street(z) + 0.45), b = Math.max(0.55, street(z1) + 0.45), o = x - 0.12;
    f.quad(BASE, [o, -drop, z], [o, -drop, z1], [o, b, z1], [o, a, z], [-1, 0, 0]); f.quad(BASE, [o, a, z], [o, b, z1], [x, b + 0.05, z1], [x, a + 0.05, z], UP);
  }
  for (const [e, n] of [[span(west, 0.6, 38.9), 13], [ws, 4], [span(we, 1, we.len), 7]]) { const ground = outside(p, e); for (const t of bays(e, n)) bay(...at(e, t), e.n, ground(t)); }
  // Corner stones, long and short in turn.
  for (let i = 0; i < 32; i++) { const y = 0.62 + i * 0.44; if (y > EAVE - 1.4 || (y > 5.55 && y < 6.35)) continue; const w = i % 2 ? 0.75 : 0.5; strip(f, -32.8 + w / 2, Zf, 0, -1, w, y, y + 0.4, 0.05, TRIM); strip(f, -32.8, Zf + w / 2, -1, 0, w, y, y + 0.4, 0.05, TRIM); strip(f, -5.3 - w / 2, Zf, 0, -1, w, y, y + 0.4, 0.05, TRIM); }
  f.drains(front, 0.95, -drop, EAVE - 0.4, { out: 0.16, hex: TRIM }); f.drains(front, front.len - 0.95, -drop, EAVE - 0.4, { out: 0.16, hex: TRIM }); f.drains(west, 26.8, -drop, EAVE - 0.4, { out: 0.16, hex: TRIM });
  // The court's north side is pale yellow: three storeys of plain windows from wing to wing and the door to the garden path.
  const COURT = -10.9, sash = { frame: PALE, fw: 0.14, out: 0.06, bar: WHITE, bars: [1, 2], lit: 0.45, thick: 0.045 };
  f.block(-11.75, COURT, 0, 1, 12.9, 4.9, 5.15, 0.12, PALE);
  for (const x of [-17.2, -14.2, -10.4, -6.6, -2.5, 1.3, 5.1, 8.7]) for (const [y, h] of [[1.9, 1.9], [6.1, 2.05], [10.1, 2.05]]) {
    if (x === -6.6 && y < 2) f.door(x, COURT, 0, 1, p.ground(x, COURT + 0.6) + 3.1, 1.6, { ...sash, glass: OAK, bar: OAK, bars: [1, 1], door: true }); else { const foot = Math.max(y, p.ground(x, COURT + 0.6) + 0.5); f.window(x, COURT, 0, 1, foot, 1.3, y + h - foot, sash); }
  }
  // Doorway of dark sandstone: paired pillars, a broken gable and a coat of arms round the window above.
  f.window(X, Zf, 0, -1, 0.35, 2.1, 3.75, { glass: OAK, arch: true, bars: [1, 0], bar: OAK, frame: CARVED, fw: 0.34, out: 0.22, planks: true }); p.steps(X, Zf, 0, -1, 3.2, 0.35, 0.36);
  for (const s of [-1, 1]) {
    f.block(X + s * 1.75, Zf, 0, -1, 0.62, -drop, 0.95, 0.75, CARVED); p.cyl(0.19, 0.24, 3.3, 12, CARVED, X + s * 1.75, 2.6, Zf - 0.42); p.cyl(0.33, 0.22, 0.3, 10, CARVED, X + s * 1.75, 4.4, Zf - 0.42); f.block(X + s * 1.75, Zf, 0, -1, 0.5, 0.95, 4.55, 0.16, CARVED);
    for (const [u, y0, w] of [[1.75, 5.35, 0.85], [1.45, 5.65, 0.75], [1.2, 5.9, 0.5]]) f.block(X + s * u, Zf, 0, -1, w, y0, y0 + 0.32, 0.6, CARVED);
    f.block(X + s * 1.28, Zf, 0, -1, 0.4, 0.35, 4.55, 0.1, CARVED); f.block(X + s * 1.15, Zf, 0, -1, 0.64, 3.75, 4.12, 0.1, CARVED);
    // Side scrolls of the frame above: a flat slab with leaves on it.
    for (const [y0, y1, w] of [[6.35, 7.1, 1.05], [7.1, 8.3, 0.75], [8.3, 9.3, 0.5]]) f.block(X + s * (0.82 + w / 2), Zf, 0, -1, w, y0, y1, 0.13, CARVED);
    for (const [a, b, l, q] of [[1.3, 6.75, 1, 0.5], [1.15, 7.5, 1, 1.25], [1.05, 8.05, 0.8, 1.9], [1.02, 8.75, 0.95, 1.45], [0.75, 9.62, 0.9, 2.7]]) relief(f, X + s * a, b, Zf - 0.12, leaf(l, 0.5, s * q), 0.14, CARVED, -1);
  }
  f.block(X, Zf, 0, -1, 2.9, 4.1, 4.56, 0.1, CARVED); f.block(X, Zf, 0, -1, 2, 9.3, 9.75, 0.16, CARVED); f.block(X, Zf, 0, -1, 1.1, 9.75, 10.2, 0.14, CARVED);
  f.block(X, Zf, 0, -1, 4.4, 4.55, 4.85, 0.7, CARVED); f.block(X, Zf, 0, -1, 4.2, 4.85, 5.15, 0.55, CARVED); f.block(X, Zf, 0, -1, 4.7, 5.15, 5.35, 0.8, CARVED);
  relief(f, X, 5.75, Zf - 0.3, oval(0.55, 0.5, 12), 0.25, CARVED, -1); relief(f, X, 9.85, Zf - 0.14, oval(0.42, 0.5, 12), 0.2, CARVED, -1);
  for (const [x, z, y] of [[-26.6, -18.4, 20], [-21, -17, 20.4], [-16.6, -18.4, 20], [-13.4, -18.4, 19.8], [-25.5, 0, 20], [-25.5, -11, 19.7], [-26.8, -6.5, 19.4], [-24.6, 3.6, 19.3], [-25.5, 7.5, 20]]) f.chimney(x, z, 16, y, 1.1, 0.8, TIN);
  p.cyl(0.05, 0.09, 7, 8, C.white, X, 20.8, -19); p.ball(0.13, C.gold, X, 24.4, -19);

  // The county office beside it, and the wings behind, in grey roughcast.
  const office = rect(-5.3, 29.5, Zf, -10.9), [of, oe, or] = edges(office), q = { frame: PALE, fw: 0.15, out: 0.06, bar: WHITE, bars: [1, 2], lit: 0.45, thick: 0.045 };
  f.walls(office, -drop, 5, LOW); f.walls(office, 5, EAVE2, GREY); wall(f, { a: [10.4, -10.88], b: [-5.3, -10.88], n: [0, 1] }, -drop, EAVE2, YELLOW); f.band(office, -drop, 0.8, 0.12, BASE); f.band(office, 4.9, 5.15, 0.12, PALE); f.band(office, EAVE2 - 0.3, EAVE2, 0.5, PALE);
  f.hip(-5.3, 29.5, Zf, -10.9, EAVE2, 17.6, TIN, { over: 0.55, end: 0.1 });
  const holes = [];
  for (const d of [2.4, 7.4, 11.4, 17.4, 21.6, 25.4, 29, 32.6]) {
    const x = -5.3 + d, gate = d === 2.4 || d === 21.6;
    if (gate) { const y = p.ground(x, Zf - 0.5) + 0.04; f.window(x, Zf, 0, -1, y, 2.1, 3.7 - y, { glass: OAK, arch: true, bars: [1, 0], bar: OAK, frame: PALE, fw: 0.34, out: 0.1, planks: true, depth: 0.4 }); holes.push([d, 1.45, 0, 4.1]); }
    else { f.window(x, Zf, 0, -1, 2, 1.25, 1.9, q); holes.push([d, 0.85, 1.7, 4.15]); }
    f.window(x, Zf, 0, -1, 6.1, 1.3, 2.05, q); f.window(x, Zf, 0, -1, 10.1, 1.3, 2.05, q);
  }
  rustic(f, of, 0.8, 4.9, 8, JOINT, holes);
  for (const x of [-0.35, 14.6]) f.block(x, Zf, 0, -1, 0.4, 5.15, EAVE2 - 0.3, 0.05, PALE);
  f.drains(of, 5.6, -drop, EAVE2 - 0.35, { out: 0.16, hex: PALE }); f.drains(of, 34, -drop, EAVE2 - 0.35, { out: 0.16, hex: PALE });
  for (const [e, n] of [[oe, 3], [span(or, 0.4, 7), 2]]) for (const y of [6.1, 10.1]) f.row(e, n, y, 1.3, 2.05, q);
  const E = rect(10.4, 22.2, -11.2, 18.5), Q = rect(19.4, 29.2, 11.6, 27), N = rect(10.4, 14.1, 18.4, 24.2);
  const plain = (r, eave, ridge, end) => { f.walls(r, -drop, eave, GREY); f.band(r, eave - 0.3, eave, 0.4, PALE); f.hip(r[0][0], r[1][0], r[0][1], r[2][1], eave, ridge, TIN, { over: 0.4, end }); };
  plain(E, EAVE2, 17.4, 5); plain(Q, 17.4, 20.6, 4.5); f.walls(N, -drop, EAVE2, GREY); lid(f, p.grow(N, 0.3), EAVE2, TIN);
  const [, ee, , ew] = edges(E), [, qe, qs, qw] = edges(Q);
  for (const y of [6.8, 10.6]) { f.row(span(ee, 0.5, 22), 6, y, 1.25, 2, q); f.row(span(ew, 7.6, 29), 6, y, 1.25, 2, q); } for (const [e, n] of [[qe, 4], [qs, 3], [qw, 2]]) f.row(e, n, 14, 1.2, 1.9, q);
  // At the east end of the office's roof: two broad dormers with flat roofs to the yard, three roof lights to the street (the city's aerial photo of 2025).
  const roof = (z) => EAVE2 + (3.2 * (8.1 - Math.abs(z + 18.45))) / 8.1;
  for (const x of [22.6, 26.2]) { f.dormer(x, -13.2, 0, 1, roof(-13.2) - 0.05, 2.4, 17.2 - roof(-13.2), 4.4, PALE, TIN, { ...q, rise: 0, bars: [2, 0] }); p.block(x - 1.32, x + 1.32, 17.14, 17.24, -17.9, -13.05, TIN); }
  for (const x of [20.4, 24, 27.6]) { const V = (u, z, h) => [x + u, roof(z) + h, z]; f.quad(GLAZED, V(-0.42, -21.9, 0.12), V(0.42, -21.9, 0.12), V(0.42, -20.9, 0.12), V(-0.42, -20.9, 0.12), [0, 1, 0]); f.quad(PALE, V(-0.5, -22, 0.06), V(0.5, -22, 0.06), V(0.5, -20.8, 0.06), V(-0.5, -20.8, 0.06), [0, 1, 0]); }
  for (const [x, z, y] of [[3, -18.4, 19.3], [18, -18.4, 19.3], [16.3, 4, 19.4]]) f.chimney(x, z, 15.5, y, 1.8, 0.9, TIN);
}
