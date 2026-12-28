// Hagabadet, once Renströmska bad- och tvättanstalten: two long fronts of pale yellow brick, 1876, and between them the swimming hall and the round chimney of 1906.
// Measured: outline and eaves from the city's roof lines; what stands where on the roofs, and the chimney's place and height, from the aerial photo of 2025 and its shadows (38 m, as on the
// drawing of 1905); the fronts from the drawings of 1873 (the wings' upper storey: 1931), the sides and the hall from those of 1905, and the photos of 1960 to 1990 in the city museum's survey (1993): see docs/reference/haga.md.
// What is guessed is listed there.
// The two fronts are not parallel. The north block is drawn in the frame of the site (+x west, +z north), all the rest in a second one with its +z out of the front to Haga Östergata.
import * as THREE from 'three';
import { C, paint } from '../../core/landmark-kit.js';
import { at, edges, facade, lid, rect } from './facade.js';
import { capitals } from './stroke-letters.js';

const BRICK = paint('#cdba90', 'brick'), PALE = paint('#dac99c', 'brick'), SHADE = paint('#a8936a', 'brick'), STONE = paint('#ddd6c6', 'ochre'), PLASTER = paint('#d9d0ba', 'ochre'), PLINTH = paint('#a9a79b', 'step');
const RED = paint('#ab6555', 'copper'), RED_PLAIN = paint('#964f41', 0), ZINC = paint('#5f6564', 0), LOUVRE = paint('#6d3a2e', 0);
const TIMBER = paint('#443024', 'wood'), SASH = paint('#4a3428', 0), LETTER = paint('#5b4a36', 0), GLASS = paint('#6d8488', 'pane'), BARS = paint('#e6e5de', 0), CANVAS = paint('#ecebe4', 0), PAVING = paint('#c9c2b2', 'step');
// The chimney's own: tan with a touch of pink, darker than the walls; its head darker and pinker still.
const SHAFT = paint('#ab9583', 'brick'), HEAD = paint('#97827a', 'brick'), HOOP = paint('#85524a', 0), VERDIGRIS = paint('#6d736a', 0), OPENING = paint('#5f4e46', 0);

export default [{ name: 'Hagabadet', at: [-625, 862], origin: [-623.78, 835.21], heading: 174.91, door: [0, 1.5], sea: 2.6, build: bathHouse }];

const FLOOR = 1.15, STRING = 5.45; // m above the pavement: top of the plinth; the moulding between the storeys
const WEST = -24.5, EAST = 23.55, SOUTH_BACK = -9.1; // second frame: the walls to Västra Skansgatan and Kaponjärgatan, and the back of the south block
const MIDDLE = [5.898, -52.85], TURN = Math.atan2(0.14999, -0.98869); // second frame: the middle of the south front, and how far it is turned

/** The kit in the second frame. Round things need only their place turned. */
function turned(p) {
  const cos = Math.cos(TURN), sin = Math.sin(TURN), put = (x, z) => [MIDDLE[0] + x * cos + z * sin, MIDDLE[1] - x * sin + z * cos];
  const matrix = new THREE.Matrix4().makeRotationY(TURN).setPosition(MIDDLE[0], 0, MIDDLE[1]);
  return {
    ...p, tris: (list, hex) => p.tris(list, hex, matrix),
    cyl: (a, b, h, n, hex, x, y, z) => { const [u, v] = put(x, z); p.cyl(a, b, h, n, hex, u, y, v); },
    ball: (r, hex, x, y, z) => { const [u, v] = put(x, z); p.ball(r, hex, u, y, v); },
    prism: (ring, ...rest) => p.prism(ring.map((c) => put(...c)), ...rest),
    lathe: (profile, n, hex, x, y, z) => { const [u, v] = put(x, z); p.lathe(profile, n, hex, u, y, v); },
    steps: (x, z, nx, nz, ...rest) => p.steps(...put(x, z), nx * cos + nz * sin, nz * cos - nx * sin, ...rest),
  };
}

/** A straight moulding along part of a wall. */
const course = (f, e, t0, t1, y0, y1, out, hex) => f.block(...at(e, (t0 + t1) / 2), ...e.n, t1 - t0, y0, y1, out, hex);
/** A closed box. */
const box = (f, x0, x1, z0, z1, y0, y1, hex, top = hex) => { const r = rect(x0, x1, z0, z1); f.walls(r, y0, y1, hex); f.quad(top, ...r.map(([x, z]) => [x, y1, z]), [0, 1, 0]); };

/** Round-arched frieze: a course that stands on small arches, with the shade of the wall behind them. y: the foot of the arches, 0.62 m below its top. */
function frieze(f, e, t0, t1, y, hex = PALE) {
  const n = Math.max(1, Math.round((t1 - t0) / 0.36)), w = (t1 - t0) / n, r = w * 0.32, out = 0.14, N = [e.n[0], 0, e.n[1]], P = (t, v, d) => { const [x, z] = at(e, t, d); return [x, y + v, z]; };
  f.quad(SHADE, P(t0, 0, 0.012), P(t1, 0, 0.012), P(t1, 0.5, 0.012), P(t0, 0.5, 0.012), N);
  course(f, e, t0, t1, y + 0.44, y + 0.62, out + 0.06, hex);
  const top = 0.45, arch = [4, 3, 2, 1, 0].map((k) => [Math.cos((k * Math.PI) / 4) * r, top - r - 0.03 + Math.sin((k * Math.PI) / 4) * r]);
  for (let i = 0; i <= n; i++) {
    const m = t0 + (i + 0.5) * w, a = Math.max(t0, m - w + r), b = Math.min(t1, m - r);
    f.quad(hex, P(a, 0, out), P(b, 0, out), P(b, top, out), P(a, top, out), N); // the leg between two arches
    if (i < n) for (let k = 0; k < 4; k++) { const [u, v] = arch[k], [s, q] = arch[k + 1]; f.quad(hex, P(m + u, v, out), P(m + s, q, out), P(m + s, top, out), P(m + u, top, out), N); }
  }
}

/** Ring of wedge stones round an arch struck from height y, between the radii r0 and r1, going down `leg` metres at its ends. With `second` every other stone is of that colour. */
function archBand(f, x, z, nx, nz, y, r0, r1, leg, out, hex, second = hex, n = 11) {
  const P = (u, v, d) => [x + nz * u + nx * d, y + v, z - nx * u + nz * d], N = [nx, 0, nz];
  for (let i = 0; i < n; i++) {
    const [a, b] = [i, i + 1].map((k) => (k / n) * Math.PI), [ca, sa, cb, sb] = [Math.cos(a), Math.sin(a), Math.cos(b), Math.sin(b)], c = i % 2 ? hex : second, m = (a + b) / 2;
    f.quad(c, P(ca * r0, sa * r0, out), P(ca * r1, sa * r1, out), P(cb * r1, sb * r1, out), P(cb * r0, sb * r0, out), N);
    f.quad(c, P(ca * r1, sa * r1, 0), P(ca * r1, sa * r1, out), P(cb * r1, sb * r1, out), P(cb * r1, sb * r1, 0), [nz * Math.cos(m), Math.sin(m), -nx * Math.cos(m)]);
    f.quad(c, P(ca * r0, sa * r0, 0), P(ca * r0, sa * r0, out), P(cb * r0, sb * r0, out), P(cb * r0, sb * r0, 0), [-nz * Math.cos(m), -Math.sin(m), nx * Math.cos(m)]);
  }
  if (leg) for (const s of [-1, 1]) f.block(x + nz * s * (r0 + r1) / 2, z - nx * s * (r0 + r1) / 2, nx, nz, r1 - r0, y - leg, y, out, hex);
}

/**
 * A window of `k` lights under one round arch: small columns between them, a plastered field with a roundel above, and an arch of brick round it all.
 * inn: a facade of its own for what stands inside the opening, since `f` cuts everything out of it. o.panel: brick field in a frame, from the plinth to the sill.
 */
function arched(f, inn, x, z, nx, nz, y, w, h, { k = 2, panel = true, stones = false, lit = 0.45 } = {}) {
  const hw = w / 2, spring = h - hw, r = w / k / 2 - 0.035, d = -0.13, N = [nx, 0, nz], P = (u, v, q = d) => [x + nz * u + nx * q, y + v, z - nx * u + nz * q];
  f.window(x, z, nx, nz, y, w, h, { arch: true, frame: stones ? STONE : PALE, fw: 0.1, out: 0.04, bars: [0, 1], bar: SASH, depth: 0.24, lit });
  const low = spring + (k > 2 ? 0.12 : -0.08), n = 6 * k, foot = (u) => { const c = (Math.floor((u + hw) / (w / k)) + 0.5) * (w / k) - hw; return low + Math.sqrt(Math.max(0, r * r - (u - c) ** 2)); };
  for (let i = 0; i < n; i++) { const e = 1e-4, a = -hw + (w * i) / n, b = a + w / n, top = (u) => spring + Math.sqrt(Math.max(0, hw * hw - u * u)); inn.quad(STONE, P(a, Math.min(foot(a + e), top(a))), P(b, Math.min(foot(b - e), top(b))), P(b, top(b)), P(a, top(a)), N); }
  const c = low + r + (hw - r - low + spring) * 0.5, q = hw * 0.22; // the roundel
  for (let i = 0; i < 8; i++) { const [a, b] = [i, i + 1].map((j) => (j * Math.PI) / 4); inn.tri(SHADE, P(0, c, d + 0.012), P(Math.cos(a) * q, c + Math.sin(a) * q, d + 0.012), P(Math.cos(b) * q, c + Math.sin(b) * q, d + 0.012), N); }
  for (let i = 1; i < k; i++) { const u = -hw + (w * i) / k, b = [x + nz * u + nx * -0.2, z - nx * u + nz * -0.2]; inn.block(...b, nx, nz, 0.09, y, y + low, 0.1, STONE); for (const [v, s] of [[0, 0.16], [low - 0.14, 0.14]]) inn.block(...b, nx, nz, 0.16, y + v, y + v + s, 0.13, STONE); }
  f.block(x, z, nx, nz, w + 0.3, y - 0.14, y - 0.02, 0.12, STONE);
  if (panel) { f.block(x, z, nx, nz, w, FLOOR + 0.06, y - 0.16, 0.03, PALE); f.block(x, z, nx, nz, w - 0.3, FLOOR + 0.2, y - 0.3, 0.045, SHADE); }
  archBand(f, x, z, nx, nz, y + spring, hw + (stones ? 0.12 : 0.3), hw + 0.5, stones ? 0 : 0.35, 0.07, stones ? BRICK : PALE, stones ? STONE : PALE, stones ? 13 : 9);
}

/** Brick walls on a foot that reaches below the ground. */
const house = (f, ring, drop, top) => { f.walls(ring, -drop, FLOOR, PLINTH); f.walls(ring, FLOOR, top, BRICK); };
/** Plinth of three courses of limestone along a wall, from below the ground up to its moulding. */
const plinth = (f, e, drop, t0 = 0, t1 = e.len) => { course(f, e, t0, t1, -drop, 0.42, 0.2, PLINTH); course(f, e, t0, t1, 0.42, FLOOR - 0.16, 0.13, PLINTH); course(f, e, t0, t1, FLOOR - 0.16, FLOOR, 0.19, PLINTH); };

/** Roof with a ridge along x or z ('x', 'z') from u0 to u1, at v = m and height y: eaves at v0 (height y0) and v1 (y1). e0, e1: how far the ridge stops short of each end, 0 = upright, in `gable`. */
function ridged(f, along, [u0, u1], [v0, v1], [y0, y, y1], m, [e0, e1], { gable = null, over = 0.4 } = {}) {
  const P = (u, h, v) => (along === 'x' ? [u, h, v] : [v, h, u]), up = [0, 1, 0], a = u0 - (e0 ? over : 0), b = u1 + (e1 ? over : 0);
  const w0 = v0 - over, w1 = v1 + over, h0 = y0 + 0.01, h1 = y1 + 0.01, R0 = P(u0 + e0, y, m), R1 = P(u1 - e1, y, m);
  f.quad(RED, P(a, h0, w0), P(b, h0, w0), R1, R0, up); f.quad(RED, P(a, h1, w1), P(b, h1, w1), R1, R0, up);
  if (e0) f.tri(RED, P(a, h0, w0), P(a, h1, w1), R0, up); if (e1) f.tri(RED, P(b, h0, w0), P(b, h1, w1), R1, up);
  for (const [v, h, w] of [[v0, h0, w0], [v1, h1, w1]]) f.quad(RED_PLAIN, P(a, h, w), P(b, h, w), P(b, h, v), P(a, h, v), [0, -1, 0]);
  if (gable) for (const [u, e, s] of [[u0, e0, -1], [u1, e1, 1]]) if (!e) f.tri(gable, P(u, y0, v0), P(u, y1, v1), P(u, y, m), along === 'x' ? [s, 0, 0] : [0, 0, s]);
}
/** One slope of roof over x0..x1, z0..z1, at height y0 along x0 and y1 along x1. */
const slope = (f, x0, x1, z0, z1, y0, y1) => f.quad(RED, [x0, y0, z0], [x1, y1, z0], [x1, y1, z1], [x0, y0, z1], [0, 1, 0]);
/** Fire wall across the roofs, capped with sheet metal: its top follows `line` [[x, y], ...] at depth z. */
function fireWall(f, z, line, foot) {
  const z0 = z - 0.16, z1 = z + 0.16;
  for (let i = 0; i + 1 < line.length; i++) {
    const [[a, h], [b, k]] = [line[i], line[i + 1]];
    f.quad(RED_PLAIN, [a, h, z0], [b, k, z0], [b, k, z1], [a, h, z1], [0, 1, 0]);
    for (const [q, s] of [[z0, -1], [z1, 1]]) { f.quad(PLASTER, [a, foot, q], [b, foot, q], [b, k - 0.12, q], [a, h - 0.12, q], [0, 0, s]); f.quad(RED_PLAIN, [a, h - 0.12, q], [b, k - 0.12, q], [b, k, q], [a, h, q], [0, 0, s]); }
  }
  for (const [[x, h], s] of [[line[0], -1], [line.at(-1), 1]]) f.quad(PLASTER, [x, foot, z0], [x, foot, z1], [x, h, z1], [x, h, z0], [s, 0, 0]);
}
/** Brick chimney with a cap of sheet metal, and a red box with louvres. */
const stack = (f, x, z, y0, y1, w = 0.9, d = 0.6) => { f.walls(rect(x - w / 2, x + w / 2, z - d / 2, z + d / 2), y0, y1, BRICK); box(f, x - w / 2 - 0.1, x + w / 2 + 0.1, z - d / 2 - 0.1, z + d / 2 + 0.1, y1 - 0.45, y1 - 0.25, PALE); box(f, x - w / 2 - 0.12, x + w / 2 + 0.12, z - d / 2 - 0.12, z + d / 2 + 0.12, y1, y1 + 0.1, ZINC); };
const vent = (f, x, z, y0, y1, w = 0.6) => { const r = rect(x - w / 2, x + w / 2, z - w / 2, z + w / 2); f.walls(r, y0, y1, RED_PLAIN); for (let y = y1 - 0.12; y > y0 + 0.25 && y > y1 - 0.8; y -= 0.16) f.band(r, y - 0.05, y, 0.03, LOUVRE); lid(f, rect(x - w * 0.7, x + w * 0.7, z - w * 0.7, z + w * 0.7), [x, z], (a, b) => (a === x && b === z ? y1 + w * 0.45 : y1 + 0.02), RED); };
/** Panes in a level or sloping field given by its four corners, `n` bars across and one along its middle. */
function panes(f, a, b, c, d, n) {
  const mix = (p, q, t) => p.map((v, i) => v + (q[i] - v) * t), lift = ([x, y, z]) => [x, y + 0.04, z], up = [0, 1, 0];
  f.quad(GLASS, a, b, c, d, up);
  for (let i = 0; i <= n; i++) { const w = 0.05 / Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), t = Math.min(1 - w, Math.max(w, i / n)); f.quad(BARS, lift(mix(a, b, t - w)), lift(mix(a, b, t + w)), lift(mix(d, c, t + w)), lift(mix(d, c, t - w)), up); }
  for (const t of [0.01, 0.5, 0.97]) f.quad(BARS, lift(mix(a, d, t)), lift(mix(b, c, t)), lift(mix(b, c, t + 0.02)), lift(mix(a, d, t + 0.02)), up);
}
/** Glass roof on an upright curb. */
function skylight(f, x0, x1, z0, z1, y0, y1) { f.walls(rect(x0, x1, z0, z1), y0, y1, BARS); panes(f, [x0, y1, z0], [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], Math.round(z1 - z0)); }

function bathHouse(p, f, drop) {
  const q = turned(p), g = facade(q, 5), inn = facade(p, 7), ing = facade(q, 9);
  northBlock(p, f, inn, drop);
  southBlock(q, g, ing, drop);
  sides(g, ing, drop);
  middle(q, g);
  chimney(p, f);
  g.done(); inn.done(); ing.done();
}

/** One of the three bays of an entrance, floor at y: an arch of light stones and brick, set in it a door, or a timber window over a parapet. */
function portal(f, x, z, y, w, h, door) {
  const s = y + h - w / 2;
  archBand(f, x, z, 0, 1, s, w / 2 + 0.14, w / 2 + 0.46, 0, 0.06, PALE, STONE, 9); archBand(f, x, z, 0, 1, s, w / 2, w / 2 + 0.14, s - y, 0.1, STONE);
  if (door) f.window(x, z, 0, 1, y, w, h, { arch: true, fw: 0.06, out: 0.05, frame: STONE, glass: TIMBER, panes: true, bars: [1, 1], depth: 0.55 });
  else f.window(x, z, 0, 1, y + 0.75, w, h - 0.75, { arch: true, fw: 0.06, out: 0.05, frame: STONE, bars: [2, 2], bar: TIMBER, thick: 0.06, depth: 0.45, lit: 1 });
}
/** Square corner turret: a moulded head, and a pointed metal cap with a ball. */
function turret(p, f, x, z, y, w) {
  const h = w / 2, r = rect(x - h, x + h, z - h, z + h);
  f.walls(r, y - 1.7, y, STONE); for (const [a, b, o] of [[-1.7, -1.55, 0.06], [-0.32, -0.16, 0.1], [-0.16, 0, 0.2]]) f.band(r, y + a, y + b, o, STONE);
  lid(f, rect(x - h - 0.24, x + h + 0.24, z - h - 0.24, z + h + 0.24), [x, z], (a, b) => (a === x && b === z ? y + 1.15 : y + 0.01), ZINC);
  finial(p, x, y + 0.9, z);
}
const finial = (p, x, y, z) => { p.lathe([[0.2, 0], [0.1, 0.25], [0.3, 0.42], [0.1, 0.55], [0.09, 0.95]], 8, ZINC, x, y, z); p.ball(0.23, ZINC, x, y + 1.12, z); p.cyl(0.015, 0.03, 0.7, 5, ZINC, x, y + 1.6, z); };

/** To Södra Allégatan: 48 m, two storeys, the upper one of the wings from 1931. */
function northBlock(p, f, inn, drop) {
  const EAVE = 9.9, WING = 8.35, B = -12, win = (...a) => arched(f, inn, ...a);
  for (const [x0, x1, z, side] of [[9.8, 23.8, -0.55, 1], [-23.95, -9.8, -0.3, -1]]) {
    const ring = rect(x0, x1, B + 0.3, z), [, right, front, left] = edges(ring), end = side > 0 ? right : left;
    house(f, ring, drop, WING);
    for (const [e, t0, t1] of [[front, side > 0 ? -0.15 : 0.1, side > 0 ? front.len - 0.1 : front.len + 0.15], [end, -0.15, end.len]]) {
      plinth(f, e, drop, t0, t1); frieze(f, e, t0, t1, 4.75, STONE); course(f, e, t0, t1, 5.37, 5.52, 0.27, STONE); course(f, e, t0, t1, 5.52, 5.66, 0.12, STONE);
      course(f, e, t0, t1, WING - 0.34, WING - 0.2, 0.1, PALE); course(f, e, t0, t1, WING - 0.12, WING, 0.26, PALE);
      for (let t = t0 + 0.15; t < t1; t += 0.3) course(f, e, t, t + 0.14, WING - 0.2, WING - 0.12, 0.2, PALE); // dentils
    }
    const five = (e, n, margin, skip) => { for (let i = 0; i < n; i++) if (i !== skip) { const [x, zz] = at(e, margin + ((e.len - 2 * margin) * (i + 0.5)) / n); win(x, zz, ...e.n, 1.95, 1.3, 2.25); } };
    five(front, 5, 0.45); if (side < 0) five(end, 3, 1.2); else five(end, 3, 1.2, 0);
    const pair = (e, t) => { for (const s of [-0.48, 0.48]) f.window(...at(e, t + s), ...e.n, 6.35, 0.68, 1.35, { arch: true, frame: PALE, fw: 0.12, out: 0.05, bars: [0, 1], bar: SASH }); course(f, e, t - 0.98, t + 0.98, 6.08, 6.2, 0.1, STONE); };
    for (let i = 0; i < 5; i++) pair(front, 0.45 + ((front.len - 0.9) * (i + 0.5)) / 5);
    pair(end, end.len / 2);
    ridged(f, 'x', [x0, x1], [B + 0.3, z], [WING, 10.9, WING], (B + z) / 2, side > 0 ? [0, 5.6] : [5.6, 0], { gable: BRICK });
    stack(f, side * 20, -5, 9.5, 12.5, 0.85, 1.7);
    f.drain(front, side > 0 ? front.len - 0.6 : 0.6, -drop, WING - 0.1, { out: 0.22, hex: RED_PLAIN }); f.drain(end, side > 0 ? 0.5 : end.len - 0.5, -drop, WING - 0.1, { out: 0.22, hex: RED_PLAIN });
    if (side > 0) panes(f, [12, 9.8, -8.2], [20, 9.8, -8.2], [20, 9.02, -10], [12, 9.02, -10], 8); // long roof light on the slope to the yard
  }
  // The middle: a shoulder on each side of the entrance bay, which stands a little forward between two light buttresses.
  const M = 5.3, OUT = 0.25, body = rect(-9.8, 9.8, B, 0), [back, right, front, left] = edges(body), bay = rect(-M, M, -2.2, OUT), e = edges(bay)[2];
  house(f, body, drop, EAVE); house(f, bay, drop, 11.1);
  for (const [t0, t1] of [[0, 9.8 - M], [9.8 + M, front.len]]) {
    plinth(f, front, drop, t0, t1); course(f, front, t0, t1, STRING, STRING + 0.18, 0.12, STONE); course(f, front, t0, t1, STRING + 0.18, STRING + 0.4, 0.2, STONE);
    frieze(f, front, t0, t1, EAVE - 0.8); course(f, front, t0 ? t0 : -0.2, t0 ? t1 + 0.2 : t1, EAVE - 0.16, EAVE, 0.32, PALE); course(f, front, t0, t1, STRING - 0.3, STRING - 0.2, 0.07, PALE);
    const [x] = at(front, (t0 + t1) / 2); win(x, 0, 0, 1, 2, 1.45, 2.5, { stones: true }); win(x, 0, 0, 1, 6.25, 1.3, 2.35, { stones: true, panel: false });
  }
  for (const s of [left, right]) { frieze(f, s, 0.1, s.len - 0.1, EAVE - 0.8); course(f, s, 0, s.len, EAVE - 0.16, EAVE, 0.32, PALE); }
  course(f, back, 0, back.len, EAVE - 0.16, EAVE, 0.32, PALE);
  // Lowest first: plinths and three flights of steps, columns with plain capitals (the real ones have carved leaves), three arches; a string course; three triple windows; frieze, lettering, cornice.
  course(f, e, 0, e.len, -drop, FLOOR, 0.05, PLINTH);
  for (const k of [-1, 0, 1]) { portal(f, k * 2.85, OUT, FLOOR, 2.3, 3.75, !k); p.steps(k * 2.85, OUT + 0.05, 0, 1, 2.1, FLOOR, 0.04); }
  for (const x of [-4.05, -1.425, 1.425, 4.05]) {
    const w = Math.abs(x) > 2 ? 0.5 : 0.66;
    f.block(x, OUT, 0, 1, w + 0.06, -drop, FLOOR, 1.25, PLINTH); f.block(x, OUT, 0, 1, w, FLOOR, 1.75, 0.55, STONE); f.block(x, OUT, 0, 1, w + 0.1, 1.75, 1.88, 0.6, STONE);
    p.lathe([[0.24, 0], [0.24, 0.12], [0.17, 0.2], [0.15, 1.32], [0.19, 1.36], [0.16, 1.42], [0.29, 1.78]], 12, STONE, x, 1.88, OUT + 0.3); f.block(x, OUT, 0, 1, w + 0.04, 3.66, 3.82, 0.62, STONE); f.block(x, OUT, 0, 1, w - 0.12, 3.82, 3.95, 0.3, STONE);
  }
  for (let t = 0.75; t < e.len - 0.75; t += 0.26) course(f, e, t, t + 0.13, STRING - 0.24, STRING - 0.06, 0.13, PALE);
  course(f, e, 0, e.len, STRING - 0.06, STRING + 0.18, 0.18, STONE); course(f, e, 0, e.len, STRING + 0.18, STRING + 0.42, 0.28, STONE);
  for (const k of [-1, 0, 1]) win(k * 2.85, OUT, 0, 1, 6.2, 1.85, 2.95, { k: 3, stones: true, panel: false, lit: 0.8 });
  frieze(f, e, 0.7, e.len - 0.7, 9.45); course(f, e, 0.6, e.len - 0.6, 10.07, 10.2, 0.26, STONE);
  course(f, e, 0.7, e.len - 0.7, 10.2, 10.78, 0.06, STONE);
  capitals(f, (u, v, d) => [u, 10.36 + v, OUT + 0.06 + d], 'RENSTRÖMSKA BAD- OCH TVÄTTANSTALTEN', 0.0405, 0.025, LETTER);
  for (let t = 0.75; t < e.len - 0.75; t += 0.26) course(f, e, t, t + 0.13, 10.78, 10.94, 0.16, PALE);
  course(f, e, 0.4, e.len - 0.4, 10.94, 11.12, 0.32, STONE);
  for (const x of [-4.85, 4.85]) {
    f.block(x, OUT, 0, 1, 1.02, -drop, FLOOR + 0.35, 0.5, PLINTH); f.block(x, OUT, 0, 1, 0.86, FLOOR + 0.35, STRING, 0.36, STONE); f.block(x, OUT, 0, 1, 1.06, STRING - 0.06, STRING + 0.42, 0.48, STONE); f.block(x, OUT, 0, 1, 0.74, STRING + 0.42, 9.7, 0.28, STONE);
    turret(p, f, x, OUT - 0.1, 11.4, 0.84); p.disc(0.2, SHADE, x, 10.45, OUT + 0.33, 0, 1, 0.05); // a medallion: the city's arms
  }
  // Hipped roof, and a small flat gable from behind the lettering up to its slope.
  ridged(f, 'x', [-9.8, 9.8], [B, 0], [EAVE, 13.7, EAVE], -6, [7.2, 7.2], { over: 0.44 });
  const m = (y) => ((y - EAVE) / 3.8) * -6, T = [0, 12.4, m(12.4)];
  f.tri(RED, [-M, 11.12, OUT], [M, 11.12, OUT], T, [0, 1, 0]); for (const s of [-1, 1]) f.tri(RED, [s * M, 11.12, OUT], [s * M, 11.12, m(11.12)], T, [0, 1, 0]);
  for (const x of [-2.9, 2.9]) stack(f, x, -8.6, 11.6, 14.3, 1.1, 0.8);
  f.drains(front, 0.35, -drop, EAVE - 0.15, { out: 0.24, hex: RED_PLAIN });
}

/** To Haga Östergata: one tall storey, with a raised middle part between two turrets. */
function southBlock(q, g, ing, drop) {
  const EAVE = 6.1, TOP = 11.3, H = 7.5, PIER = 4.3, Z = 0.12, win = (...a) => arched(g, ing, ...a);
  for (const s of [-1, 1]) {
    const x1 = s < 0 ? -23.7 : EAST, [a, b] = [Math.min(s * H, x1), Math.max(s * H, x1)], front = edges(rect(a, b, SOUTH_BACK, 0))[2], n = 4;
    house(g, s < 0 ? rect(a + 0.5, b, SOUTH_BACK, 0) : rect(a, b - 0.5, SOUTH_BACK, 0), drop, EAVE); // short of the side walls, which have windows where its back would meet them
    const [t0, t1] = s > 0 ? [-0.15, front.len] : [0, front.len + 0.15];
    plinth(g, front, drop, t0, t1); frieze(g, front, t0, t1, EAVE - 0.86); course(g, front, t0, t1, EAVE - 0.24, EAVE, 0.3, PALE);
    for (let i = 0; i < n; i++) win(at(front, 0.7 + ((front.len - 1.4) * (i + 0.5)) / n)[0], 0, 0, 1, 1.95, 1.35, 2.3);
    ridged(g, 'x', [a, b], [SOUTH_BACK, 0], [EAVE, 8.7, EAVE], SOUTH_BACK / 2, s > 0 ? [0, 5.4] : [5.4, 0]);
    for (const x of [12.6, 15.2, 17.8]) vent(g, s * x, -2.1, 7, 7.75, 0.42);
    stack(g, s * 17, -5.6, 8, 10.1);
    g.drain(front, s > 0 ? front.len - 0.3 : 0.3, -drop, EAVE - 0.1, { out: 0.26, hex: RED_PLAIN }); g.drain(front, s > 0 ? 0.5 : front.len - 0.5, -drop, EAVE - 0.1, { out: 0.26, hex: RED_PLAIN });
  }
  const body = rect(-H, H, SOUTH_BACK, Z), [back, right, front, left] = edges(body), P0 = 0.4; // P0: how far the corner parts stand out
  house(g, body, drop, TOP); plinth(g, front, drop, 3, 12);
  for (const s of [left, right, back]) { frieze(g, s, 0.1, s.len - 0.1, TOP - 0.86); course(g, s, 0, s.len, TOP - 0.24, TOP, 0.3, PALE); }
  const corners = [rect(-H, -PIER, -1, Z + P0), rect(PIER, H, -1, Z + P0)], across = [[edges(rect(-PIER, PIER, -1, Z))[2]], ...corners.map((r) => edges(r).slice(1))]; // slice: all but the back
  for (const r of corners) house(g, r, drop, TOP);
  across.forEach((list, corner) => list.forEach((e) => {
    const [t0, t1] = corner && e.n[1] > 0.5 ? [-0.1, e.len + 0.1] : [0, e.len];
    if (corner) plinth(g, e, drop, t0, t1);
    course(g, e, t0, t1, STRING - 0.06, STRING + 0.18, 0.16, STONE); course(g, e, t0, t1, STRING + 0.18, STRING + 0.42, 0.26, STONE);
    course(g, e, t0, t1, 9.1, 9.25, 0.12, STONE); course(g, e, t0, t1, 9.95, 10.1, 0.12, STONE);
    frieze(g, e, t0, t1, TOP - 0.92); course(g, e, t0, t1, TOP - 0.3, TOP, 0.34, STONE);
    if (!corner) { course(g, e, 0.7, e.len - 0.7, 9.32, 9.88, 0.05, STONE); for (let t = 0.1; t < e.len - 0.1; t += 0.26) course(g, e, t, t + 0.13, STRING - 0.24, STRING - 0.06, 0.12, PALE); }
    else if (e.n[1] > 0.5) for (let i = 0; i < 6; i++) course(g, e, 0.32 + i * 0.46, 0.54 + i * 0.46, 9.36, 9.84, 0.05, SHADE);
  }));
  for (const k of [-1, 0, 1]) { // doors in the outer bays, a window between them
    portal(g, k * 2.85, Z, FLOOR, 2.25, 3.75, k); win(k * 2.85, Z, 0, 1, 6.2, 1.45, 2.4, { stones: true, panel: false });
    if (k) { q.steps(k * 2.85, Z + 0.05, 0, 1, 2.1, FLOOR, 0.04); }
  }
  for (const x of [-4.02, -1.42, 1.42, 4.02]) { const w = Math.abs(x) > 2 ? 0.4 : 0.56; g.block(x, Z, 0, 1, w + 0.14, -drop, FLOOR, 1.25, PLINTH); g.block(x, Z, 0, 1, w, FLOOR, 3.72, 0.16, STONE); g.block(x, Z, 0, 1, w + 0.12, 3.6, 3.84, 0.26, STONE); g.block(x, Z, 0, 1, w + 0.1, FLOOR, FLOOR + 0.3, 0.24, STONE); }
  for (const s of [-1, 1]) {
    const x = (s * (H + PIER)) / 2, z = Z + P0;
    win(x, z, 0, 1, 1.95, 1.05, 2.15); win(x, z, 0, 1, 6.2, 1.15, 2.2, { stones: true, panel: false });
    lid(g, rect(x - 1.95, x + 1.95, z - 3.55, z + 0.38), [x, z - 1.6], (a, b) => (a === x && b === z - 1.6 ? TOP + 1.25 : TOP + 0.01), RED);
    finial(q, x, TOP + 1.05, z - 1.6);
    stack(g, s * 4.9, -5.6, 12, 14.1, 1, 0.8);
  }
  ridged(g, 'x', [-H, H], [SOUTH_BACK, Z], [TOP, 13.8, TOP], SOUTH_BACK / 2, [4.6, 4.6], { over: 0.44 });
}

/** The two long sides: one tall storey under a frieze that runs on round the corners of the block. */
function sides(g, ing, drop) {
  const EAVE = 6.1, win = (...a) => arched(g, ing, ...a);
  /** x: the wall's plane, s: the way it faces, d0 and d1: metres from the south front to its two ends. The windows are given by their distance from that front too. */
  const dress = (x, s, d0, d1, { two = [], narrow = [], wide = [], boiler = [], cellar = [], pipes = [] }) => {
    const ring = rect(Math.min(x, x - s), Math.max(x, x - s), -d1, -d0), e = edges(ring)[s > 0 ? 1 : 3], corner = d0 === 0 ? 0.15 : 0, [t0, t1] = s > 0 ? [0, e.len + corner] : [-corner, e.len], pt = (d) => [x, -d];
    house(g, ring, drop, EAVE);
    plinth(g, e, drop, t0, t1); frieze(g, e, t0, t1, EAVE - 0.86); course(g, e, t0, t1, EAVE - 0.24, EAVE, 0.3, PALE);
    for (const d of two) win(...pt(d), s, 0, 1.95, 1.3, 2.25);
    for (const d of narrow) win(...pt(d), s, 0, 2.3, 0.7, 1.6, { k: 1, panel: false });
    // A flat arch over a wide window with an apron of stone.
    for (const d of wide) { g.window(...pt(d), s, 0, 1.85, 3.5, 2.75, { arch: 1.1, frame: PALE, fw: 0.3, out: 0.07, bars: [3, 1], bar: SASH, thick: 0.06, depth: 0.3, lit: 1 }); g.block(...pt(d), s, 0, 3.5, 1.3, 1.65, 0.06, STONE); }
    for (const d of boiler) { g.window(...pt(d), s, 0, FLOOR, 2.5, 3.7, { arch: true, frame: PALE, fw: 0.12, out: 0.05, bars: [3, 3], bar: SASH, depth: 0.35, lit: 0.5 }); archBand(g, ...pt(d), s, 0, FLOOR + 2.45, 1.4, 1.52, 0.2, 0.07, PALE); }
    for (const d of cellar) g.window(...pt(d), s, 0, 0.48, 1, 0.44, { frame: STONE, fw: 0.05, out: 0.03, proud: 0.13, bars: [2, 0], bar: SASH, depth: 0.1, lit: 0 });
    for (const d of pipes) g.drain(e, s > 0 ? e.len - (d - d0) : d - d0, -drop, EAVE - 0.1, { out: 0.26, hex: RED_PLAIN });
  };
  dress(EAST, 1, 0, 42.2, { two: [2.9, 5.9, 8.8, 21.3, 36, 39.7], wide: [13.9], boiler: [26, 29.1, 32.2], cellar: [5.9, 18, 21.3, 36, 39.7], pipes: [9.9, 24.1, 41.7] });
  dress(-23.7, -1, 0, 9, { two: [5.7], cellar: [5.7] });
  dress(WEST, -1, 9, 38.9, { two: [23, 28], narrow: [11.6, 18.6, 31, 38], wide: [15, 34.4], cellar: [18.6, 22, 25, 28], pipes: [9.5, 20.1, 30] });
}

/** Between the two blocks, 1906: swimming hall, dressing rooms, a roof terrace, a small yard, and a row of low roofs along each street. */
function middle(q, g) {
  const EAVE = 6.1, HALL = [-7.8, 9.5], AXIS = 0.85, N = -23.7, S = -9;
  // Low roofs along the streets.
  slope(g, WEST - 0.4, -20.7, -19.4, S, EAVE - 0.05, 7.75); slope(g, WEST - 0.4, -18, -39.6, -19.4, EAVE - 0.05, 8.7);
  slope(g, EAST + 0.4, 19.8, -24, S, EAVE - 0.05, 7.6); slope(g, EAST + 0.4, 9.4, -34, -24, EAVE - 0.05, 8.8); ridged(g, 'z', [-42.2, -34], [19.2, EAST], [EAVE, 7.6, EAVE], 21.4, [2.4, 0], { gable: PLASTER });
  // Two higher roofs beside the hall, each with a row of three wide windows over the street's roof.
  for (const [x, edge, z0, z1] of [[-20.7, HALL[0], -19.4, S], [19.8, HALL[1], -18.8, S]]) {
    const s = Math.sign(x), a = Math.min(x, edge), b = Math.max(x, edge), m = s < 0 ? -14.3 : 14.2;
    g.walls(rect(a, b, z0, z1), 5, 9.4, PLASTER); ridged(g, 'z', [z0, z1], [a, b], s < 0 ? [9.4, 12.1, 9.7] : [9.7, 11.4, 9.4], m, [0, 0], { gable: BRICK, over: 0.15 });
    for (const k of [-1, 0, 1]) g.window(x, (z0 + z1) / 2 + k * 3.05, s, 0, 7.95, 2.65, 1.1, { frame: BARS, fw: 0.14, bars: [0, 0], depth: 0.1 });
    vent(g, s * 17.3, -13.5, 9.8, 11.4, 0.7);
  }
  // Fire walls across the roofs.
  const west = (x) => EAVE + ((x - WEST) * 2.65) / 6.5, east = (x) => EAVE + ((EAST - x) * 2.7) / 14.15;
  fireWall(g, S, [[-22.5, 8.6], [-20.7, 9.8], [-14.3, 12.5], [HALL[0], 10.4], [AXIS, 13.6], [HALL[1], 10.3], [14.2, 11.8], [19.8, 9.8], [22, 8.4]], 6);
  fireWall(g, -19.4, [[WEST + 0.06, EAVE + 0.35], [-20.7, 9.8], [-14.3, 12.5], [HALL[0], 10.1]], 5);
  fireWall(g, -18.8, [[HALL[1], 10.1], [14.2, 11.8], [19.8, 9.8], [EAST - 0.06, EAVE + 0.35]], 5);
  fireWall(g, -24, [[9.4, 9.2], [EAST - 0.06, EAVE + 0.35]], 5); fireWall(g, -34, [[9.4, 9.2], [EAST - 0.06, EAVE + 0.35]], 4.4); fireWall(g, -29.8, [[WEST + 0.06, EAVE + 0.35], [-18, 9.05]], 5);
  // Flat terrace between the roofs on the east, south of the boiler room.
  g.quad(PAVING, [9.4, 6.9, -24], [19.8, 6.9, -24], [19.8, 6.9, -18.8], [9.4, 6.9, -18.8], [0, 1, 0]); box(g, 19.4, 19.8, -23.9, -18.9, 6.5, 7.9, PLASTER, RED_PLAIN); stack(g, 17, -21, 6.9, 10.6, 1.2, 0.8); vent(g, 13, -21.6, 6.9, 9.2, 1.3);
  // The swimming hall: a glass roof on an upright frame, and a turret with louvres at each end of it.
  g.walls(rect(...HALL, N, S), 5, 9.65, PLASTER); ridged(g, 'z', [N, S], HALL, [9.65, 13.2, 9.65], AXIS, [0, 0], { gable: PLASTER, over: 0.1 }); fireWall(g, N, [[HALL[0], 10.1], [AXIS, 13.6], [HALL[1], 10.1]], 6);
  { const x0 = AXIS - 5.05, x1 = AXIS + 5.05, z0 = -20.4, z1 = -12.6, y = 12.75, top = 15.15, r = rect(x0, x1, z0, z1);
    g.walls(r, 10.6, y, BARS); g.band(r, y - 0.12, y, 0.12, BARS); for (const [z, s] of [[z0, -1], [z1, 1]]) g.tri(BARS, [x0, y, z], [x1, y, z], [AXIS, top, z], [0, 0, s]);
    for (const x of [x0, x1]) panes(g, [x, y, z0], [x, y, z1], [AXIS, top, z1], [AXIS, top, z0], 8);
    for (const z of [z0 - 0.55, z1 + 0.55]) vent(g, AXIS, z, 12.6, 16.3, 0.95); }
  // Dressing rooms, with round corners to the yards, and roof lights round the foot of the chimney.
  { const [x0, x1] = [-8.2, 9.4], z = -39, R = 2.2, arc = (x, a) => Array.from({ length: 6 }, (_, i) => [x + Math.cos(a + (i * Math.PI) / 10) * R, z + R + Math.sin(a + (i * Math.PI) / 10) * R]);
    const ring = [[x0, N], ...arc(x0 + R, Math.PI), ...arc(x1 - R, Math.PI * 1.5), [x1, N]], A = [AXIS, 11.6, N], B = [AXIS, 11.6, -33.8]; // A, B: the ends of the ridge
    g.walls(ring, 4, 9, PLASTER); g.band(ring, 8.82, 9, 0.2, RED_PLAIN);
    const eave = (v) => [v[0], 9, v[1]]; g.quad(RED, eave(ring[0]), eave(ring[1]), B, A, [0, 1, 0]); g.quad(RED, eave(ring.at(-1)), eave(ring.at(-2)), B, A, [0, 1, 0]); for (let i = 1; i + 2 < ring.length; i++) g.tri(RED, eave(ring[i]), eave(ring[i + 1]), B, [0, 1, 0]);
    for (const [x, n, z0, z1] of [[x1, 1, -36.6, -34.3], [x0, -1, -36.6, -24.4]]) { const k = Math.round((z1 - z0) / 1.2); for (let i = 0; i < k; i++) g.window(x, z0 + ((z1 - z0) * (i + 0.5)) / k, n, 0, 7.1, 0.7, 1.3, { frame: PLASTER, fw: 0.06, out: 0.03, bars: [0, 1], bar: SASH }); }
    skylight(g, -0.2, 1.9, -35, -32, 10.6, 12.1);
    for (const [a, b] of [[-3.4, -2], [3.9, 5.3]]) { const y = (x) => 11.6 - (Math.abs(x - AXIS) * 2.6) / (AXIS - x0) + 0.12; panes(g, [a, y(a), -33.5], [a, y(a), -28.3], [b, y(b), -28.3], [b, y(b), -33.5], 5); } }
  g.quad(RED, [-9.5, 8.6, -43], [9.4, 8.6, -44.5], [9.4, 8.6, -36.5], [-9.5, 8.6, -36.5], [0, 1, 0]); skylight(g, 0.5, 6.5, -42.6, -39.6, 8.6, 9.3); // up against the north block
  // The bathers' terrace on a low roof in the west, 4.4 m up, with an awning.
  g.quad(PAVING, [-18, 4.4, -40], [-8, 4.4, -40], [-8, 4.4, -19.4], [-18, 4.4, -19.4], [0, 1, 0]);
  { const e = edges(rect(-19, -18, -39.6, -19.4))[1]; box(g, -18.3, -18, -39.6, -19.4, 4.4, 8.7, PLASTER, RED_PLAIN); g.row(e, 7, 5, 1.3, 2.4, { arch: true, frame: PALE, fw: 0.12, out: 0.04, bars: [1, 1], bar: SASH, margin: 0.6 }); }
  box(g, -10.7, -8.2, N, -19.4, 4.4, 9.2, PLASTER, RED_PLAIN);
  g.quad(CANVAS, [-16.9, 7.2, -37.9], [-10.4, 7.2, -37.9], [-10.4, 7.6, -34], [-16.9, 7.6, -34], [0, 1, 0]); g.quad(CANVAS, [-16.9, 7.18, -37.9], [-10.4, 7.18, -37.9], [-10.4, 7.58, -34], [-16.9, 7.58, -34], [0, -1, 0]); for (const [x, z] of [[-16.8, -37.8], [-10.5, -37.8], [-16.8, -34.1], [-10.5, -34.1]]) q.cyl(0.05, 0.05, 3, 6, BARS, x, 5.9, z);
  for (let i = 0; i < 6; i++) { const z = -32.2 + i * 1.5; box(g, -17.4, -15.5, z, z + 0.65, 4.4, 4.75, BARS, CANVAS); }
  for (const d of [23, 28]) vent(g, -18.8, -d, 8.2, 9.9, 1.1);
  // East yard: under glass, behind a wall to Kaponjärgatan with glass over it.
  g.quad(PAVING, [9.4, 3.9, -45], [19.2, 3.9, -45], [19.2, 3.9, -34], [9.4, 3.9, -34], [0, 1, 0]); panes(g, [9.4, 5.2, -43], [9.4, 5.2, -34.2], [15, 4.9, -34.2], [15, 4.9, -43], 6); box(g, 18.9, 19.2, -42.2, -34, 3.9, 6.3, PLASTER, RED_PLAIN);
  g.walls(rect(EAST - 0.4, EAST - 0.1, -45.6, -42.2), -1, 4.3, BRICK); g.block(EAST - 0.1, -43.9, 1, 0, 3.4, 4.2, 4.35, 0.08, STONE); g.window(EAST - 0.1, -43.5, 1, 0, 0.15, 2, 3.2, { glass: TIMBER, panes: true, frame: STONE, fw: 0.16, out: 0.08, bars: [1, 1], depth: 0.25 });
  g.walls(rect(9.4, EAST - 0.25, -45.6, -42.3), 4.3, 5.9, GLASS); panes(g, [9.4, 5.92, -45.8], [EAST - 0.15, 5.92, -45.8], [EAST - 0.15, 5.92, -42.2], [9.4, 5.92, -42.2], 14);
}

/** The round chimney, 38 m, on an eight-sided housing with louvres. */
function chimney(p, f) {
  const X = -0.5, Z = -24.3, eight = (r) => Array.from({ length: 8 }, (_, i) => { const a = ((i + 0.5) * Math.PI) / 4; return [X + Math.cos(a) * r, Z + Math.sin(a) * r]; }), ring = eight(2.32);
  f.walls(ring, 9, 17.95, RED); f.band(ring, 15.2, 15.4, 0.12, ZINC); f.band(ring, 17.8, 17.95, 0.14, RED_PLAIN);
  for (const e of edges(ring)) f.window(...at(e, e.len / 2), ...e.n, 15.5, 1.05, 2, { arch: true, glass: LOUVRE, frame: BARS, fw: 0.1, out: 0.05, bars: [0, 9], bar: ZINC, depth: 0.15 });
  f.slope(eight(2.5), eight(1.5), 17.95, 19.5, RED);
  // Brick on upright flat sides, a stack of 28-cornered drums, each a little narrower: on leaning sides or a smooth round wall the courses do not meet at the corners, and blur.
  const r = (y) => 1.33 - ((y - 19.3) / 18.7) * 0.41, step = Math.PI / 14;
  const on = (a, y, radius) => [X + Math.cos(a) * radius, y, Z + Math.sin(a) * radius];
  const drum = (y0, y1, radius, hex) => p.prism(Array.from({ length: 28 }, (_, i) => { const [x, , z] = on(i * step, 0, radius); return [x, z]; }), y0, y1, hex, hex);
  for (let i = 0; i < 6; i++) {
    const y = 19.3 + i * 2.4;
    drum(y, y + 1.2, r(y + 0.6), SHAFT); drum(y + 1.2, y + 2.4, r(y + 1.8), SHAFT);
    if (i < 5) drum(y + 2.36, y + 2.42, r(y + 1.8) + 0.015, HOOP);
  }
  // Its head, darker and pinker: small openings, a zigzag, more openings, upright slots, and a rounded rim, green on top.
  const R = 0.98;
  drum(33.62, 33.86, R + 0.08, VERDIGRIS); drum(33.7, 37.2, R, HEAD);
  drum(37.1, 37.25, R + 0.05, HEAD); drum(37.25, 37.7, R + 0.1, HEAD);
  p.lathe([[R + 0.1, 37.7], [R + 0.07, 37.85], [R - 0.02, 37.96], [0.62, 38]], 28, VERDIGRIS, X, 0, Z); p.cyl(0.62, 0.62, 0.04, 16, C.dark, X, 37.99, Z);
  for (let i = 0; i < 28; i++) {
    const a = i * step, m = a + step / 2, N = [Math.cos(m), 0, Math.sin(m)];
    /** From share u to share v of this side's width, with the heights of the four corners. */
    const mark = (u, v, ya, yb, yc, yd, hex, out) => { const A = on(a, 0, R + out), B = on(a + step, 0, R + out), q = (t, y) => [A[0] + (B[0] - A[0]) * t, y, A[2] + (B[2] - A[2]) * t]; f.quad(hex, q(u, ya), q(v, yb), q(v, yc), q(u, yd), N); };
    const hole = (y0, y1, u = 0.25) => mark(u, 1 - u, y0, y0, y1, y1, OPENING, 0.012);
    hole(34.05, 34.22); if (i % 2) hole(34.36, 34.53);
    const [y, z] = i % 2 ? [35.1, 34.75] : [34.75, 35.1];
    mark(0, 1, y, z, z + 0.16, y + 0.16, OPENING, 0.02);
    hole(35.5, 35.67); if (i % 2) hole(35.9, 36.8, 0.12);
  }
}
