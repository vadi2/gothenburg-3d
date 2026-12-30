// The rest of the block behind Pagoden: brick warehouses and offices along Kämpegatan (1914 to 1964), the tobacco factory and its mill of
// 1917 in red plaster along Torsgatan, the house of 1927 with an arcade between the two courts, and a car park of the 1990s in the corner.
// Shapes and colours from the city museum's study of the area (2022); outlines from the map. Same local frame as pagoden.js: x along the
// quay to the north-east, z away from the river, so Kämpegatan is at x = 0 and Torsgatan at x = 86.4.
import { paint } from '../../core/landmark-kit.js';
import { hash01 } from '../../core/geo.js';
import { UNLIT, edges, rect } from './facade.js';
import { FELT, LOUVRE, flatRoof, onWall, rod } from './on-wall.js';
import { CORTEN, planter } from './planters.js';

const flat = (hex) => paint(hex, 0), UP = [0, 1, 0], DOWN = [0, -1, 0];
export const STONE = paint('#b9b2a5', 'step'), GRANITE = paint('#8f9496', 'granite'), CREAM = flat('#cfc79f');
const BRICK = paint('#7c665c', 'brick'), BROWN = paint('#705650', 'brick'), DARK = paint('#66534b', 'brick'), PALEBRICK = paint('#b3aea2', 'brick'), SEAMED = paint('#554f52', 'copper'), DORMER = flat('#5b5558'), PANTILE = paint('#a8694e', 'tile');
const RED = paint('#ab6c5d', 'ochre'), LISENE = paint('#d5d0c0', 'ochre'), GREY = paint('#83868a', 'ochre'), GREY2 = flat('#6b6e73'), MAROON = flat('#59393a'), SASH = flat('#6c4540');
const IRON = flat('#33363a'), WHITE = flat('#dcdad2'), OAK = flat('#8f5a30'), SOFFIT = flat('#2f302f'), COPPER = paint('#92ada1', 'copper'), RAIL = flat('#a9adaf'), SHEET = flat('#7f8587'), INNER = flat('#b4b5b1');
const L = 86.4, W = 32.1;
const over = (n, a, b) => Array.from({ length: n - 1 }, (_, i) => a + ((b - a) * (i + 1)) / n);

/** Window with many small panes in a flat stone frame that stands a little out of the wall. */
export function window(w, [t0, t1, y0, y1], nx, ny, { rim = 0.42, depth = 0.24, frame = CREAM, reveal = STONE, stone = STONE, lit = 0.55, bar = 0.075 } = {}) {
  w.pane(t0, t1, y0, y1, { depth, n: nx, rails: over(ny, y0, y1), reveal, frame, bar, lit, blinds: 0.08 });
  if (!rim) return;
  for (const [a, b, c, d] of [[t0 - rim, t1 + rim, y0 - rim, y0], [t0 - rim, t1 + rim, y1, y1 + rim], [t0 - rim, t0, y0, y1], [t1, t1 + rim, y0, y1]]) w.quad(stone, a, b, c, d, 0.09);
  w.ledge(stone, t0 - rim, t1 + rim, y1 + rim, 0, 0.09); w.ledge(stone, t0 - rim, t1 + rim, y0 - rim, 0, 0.09, DOWN);
}

/** Top of an arched hole from t0 to t1: the wall above the curve up to `top`, its underside, and a rim of stone. The caller leaves the hole. */
function arch(f, w, t0, t1, spring, rise, top, hex, { depth = 0.4, rim = 0, foot = 0, stone = STONE } = {}) {
  const c = (t0 + t1) / 2, h = (t1 - t0) / 2, n = 10, { P, N } = w, at = (i, o = 0) => { const a = Math.PI * (1 - i / n); return [c + Math.cos(a) * (h + o), spring + Math.sin(a) * (rise + o)]; };
  for (let i = 0; i < n; i++) {
    const [a, y] = at(i), [b, z] = at(i + 1), [q, r] = at(i, rim), [s, v] = at(i + 1, rim), m = (a + b) / 2 - c, side = P(1, 0, 0).map((k, j) => k - P(0, 0, 0)[j]);
    f.quad(hex, P(a, y, 0), P(b, z, 0), P(b, top, 0), P(a, top, 0), N);
    f.quad(stone, P(a, y, 0), P(b, z, 0), P(b, z, -depth), P(a, y, -depth), side.map((k, j) => -k * m * rise + (j === 1 ? -h : 0)));
    if (rim) f.quad(stone, P(a, y, 0.08), P(b, z, 0.08), P(s, v, 0.08), P(q, r, 0.08), N);
  }
  if (rim) for (const [a, b] of [[t0 - rim, t0], [t1, t1 + rim]]) w.quad(stone, a, b, foot, spring, 0.08);
  for (const [t, s] of [[t0, 1], [t1, -1]]) f.quad(stone, P(t, foot, 0), P(t, foot, -depth), P(t, spring, -depth), P(t, spring, 0), P(s, 0, 0).map((k, j) => k - P(0, 0, 0)[j]));
}

/** Long dormer: windows in a flat-topped box that comes out of the roof, `front` metres in from the wall. */
function dormer(w, t0, t1, y0, y1, front, back, n, hex, frame = IRON) {
  w.box(hex, t0, t1, y0, y1, -back, -front); w.box(hex, t0 - 0.12, t1 + 0.12, y1, y1 + 0.12, -back, 0.18 - front);
  w.pane(t0 + 0.14, t1 - 0.14, y0 + 0.55, y1 - 0.14, { d: 0.05 - front, depth: 0.03, n, frame, bar: 0.09, lit: 0.6, blinds: 0.1 });
}

/** Rows of brick that stand out of the wall between t0 and t1, for stair ends and gateways. */
const rustic = (w, t0, t1, y0, y1, hex, step = 0.62) => { for (let y = y0; y + 0.45 < y1; y += step) w.quad(hex, t0, t1, y, y + 0.42, 0.06); };

/** Entrance above the street: door, canopy, and a ramp of rusty steel with a rail that climbs `run` metres along the wall to it. */
function entrance(f, w, t, run, sill = 0.8) {
  const { P, N } = w, a = t - 1.7, b = t + 1.7, s = Math.sign(run), e = (s < 0 ? a : b) + run, m = s < 0 ? a : b, D = 1.9;
  w.quad(IRON, t - 1.1, t + 1.1, sill, 3.3, 0.05); w.pane(t - 1, t + 1, sill + 0.05, 3.2, { d: 0.12, depth: 0.04, n: 2, frame: IRON, bar: 0.1, lit: 1, blinds: 0 });
  w.box(SOFFIT, t - 2.3, t + 2.3, 3.55, 3.85, 0, 1.9);
  w.box(CORTEN, a, b, -1.5, sill, 0, D); w.ledge(GRANITE, a, b, sill + 0.01, 0, D);
  f.quad(CORTEN, P(m, -1.5, D), P(e, -1.5, D), P(e, 0.02, D), P(m, sill, D), N); f.quad(GRANITE, P(m, sill, 0), P(e, 0.02, 0), P(e, 0.02, D), P(m, sill, D), UP);
  const rail = (u, y, v, z, d) => { const n = Math.max(1, Math.round(Math.abs(v - u) / 1.6)); for (const h of [0.5, 0.95]) rod(f.fine ?? f, P(u, y + h, d), P(v, z + h, d), 0.025, RAIL); for (let i = 0; i <= n; i++) { const q = i / n, x = u + (v - u) * q, k = y + (z - y) * q; rod(f.fine ?? f, P(x, k, d), P(x, k + 0.95, d), 0.025, RAIL); } };
  rail(s < 0 ? b : a, sill, m, sill, D - 0.08); rail(m, sill, e, 0.02, D - 0.08);
}

/** Kämpegatan 6, of the 1920s: four floors in brick, a gateway, a pale frieze, long dormers and a tall chimney. */
function number6(p, f) {
  const S = rect(0, 20.4, W, 88), EAVE = 14.6, E = edges(S), rows = [[5.7, 7.3], [8.8, 10.4], [11.35, 12.75]];
  const w = onWall(f, E[3], 0, 981), n = 14, s = w.len / n, cols = w.cols(n, 1.15), gate = w.len - s / 2, l = gate - 1.45, r = gate + 1.45;
  w.quad(GRANITE, 0, l - 0.4, -1.5, 0.9, 0.06); w.quad(GRANITE, r + 0.4, w.len, -1.5, 0.9, 0.06);
  w.grid(BRICK, 0.6, 5, w.cols(n, 1.25).slice(0, n - 1), [[1.75, 3.95]], (t0, t1, y0, y1, c) => {
    window(w, [t0, t1, y0, y1], 2, 4, { rim: 0.24, frame: IRON }); w.box(STONE, t0 - 0.45, t1 + 0.45, y1 + 0.24, y1 + 0.42, 0, 0.2);
    if (c % 2) f.tri(STONE, w.P(t0 - 0.45, y1 + 0.42, 0.14), w.P(t1 + 0.45, y1 + 0.42, 0.14), w.P((t0 + t1) / 2, y1 + 0.85, 0.14), w.N);
  }, 0, l);
  arch(f, w, l, r, 2.95, 1.45, 5, BRICK, { depth: 0.9, rim: 0.42, foot: -1.5 }); w.quad(BRICK, r, w.len, -1.5, 5);
  w.quad(IRON, l, r, -1.5, 4.4, -0.88); for (let k = 0; k < 6; k++) w.quad(OAK, l + 0.06 + k * 0.483, l + 0.44 + k * 0.483, 0.1, 4.3, -0.86);
  rustic(w, l - 1.6, l - 0.42, 0, 5, DARK); w.box(STONE, l - 0.9, w.len, 5, 5.35, 0, 0.3);
  w.grid(BRICK, 5, 13.1, cols, rows, (t0, t1, y0, y1, c) => {
    window(w, [t0, t1, y0, y1], 2, 3, { rim: 0.22, frame: IRON });
    if (c % 7 && c < n - 1) for (const t of [t0 - 0.62, t1 + 0.5]) { w.quad(STONE, t - 0.06, t + 0.18, y0 - 0.2, y1 + 0.2, 0.03); w.quad(IRON, t, t + 0.12, y0 - 0.1, y1 + 0.1, 0.04); } // slits beside the windows
  });
  w.box(STONE, 0, w.len, 13.1, 13.3, 0, 0.12); w.quad(STONE, 0, w.len, 13.3, EAVE, 0.03);
  for (let c = 1; c < n; c += 2) for (let k = 0; k < 3; k++) w.quad(IRON, c * s - 0.35, c * s + 0.35, 13.6 + k * 0.13, 13.67 + k * 0.13, 0.04);
  w.box(STONE, 0, w.len, EAVE - 0.35, EAVE, 0, 0.55);
  const court = onWall(f, E[1], 0, 983); court.quad(GRANITE, 0, court.len, -1.5, 0.6, 0.05);
  court.grid(BRICK, 0.6, EAVE, court.cols(n, 1.4), [[1.6, 3.7], ...rows], (t0, t1, y0, y1) => window(court, [t0, t1, y0, y1], 2, 3, { rim: 0, depth: 0.16, frame: IRON, reveal: BRICK })); court.box(STONE, 0, court.len, EAVE - 0.3, EAVE, 0, 0.3);
  f.hip(0, 20.4, W, 88.4, EAVE, 19.8, SEAMED, { over: 0.5, end: 0, wall: BRICK });
  for (const q of [w, court]) for (let k = 0; k < 5; k++) { const t = 7 + k * 10.6; dormer(q, t - 3.6, t + 3.6, EAVE + 0.55, 17.5, 0.9, 5.4, 5, DORMER); }
  f.chimney(3.2, 86.4, EAVE, 22.6, 1.9, 2.4, DARK);
  entrance(f, w, w.len - 30.1, -9); for (const t of [0.4, 19.2, 37.6]) f.drain(E[3], t, 0, EAVE - 0.4, { out: 0.1, hex: MAROON });
}

/** Kämpegatan 8 to 12, of 1914 and 1954, seen as one house: even rows of windows, a cornice with dentils and a glazed floor set back on top. */
function number8(p, f) {
  const S = rect(0, 20.4, 88, 146.8), TOP = 14.7, E = edges(S), rows = [[5.7, 7.4], [8.75, 10.45], [11.7, 13.3]];
  const w = onWall(f, E[3], 0, 985), n = 16, cols = w.cols(n, 1.2);
  w.quad(GRANITE, 0, w.len, -1.5, 0.9, 0.06);
  w.grid(BRICK, 0.6, TOP, cols, [[1.75, 3.95], ...rows], (t0, t1, y0, y1, c, r) => { window(w, [t0, t1, y0, y1], 2, r ? 3 : 4, { rim: 0.24, frame: IRON }); if (!r) w.box(STONE, t0 - 0.42, t1 + 0.42, y1 + 0.24, y1 + 0.5, 0, 0.16); });
  for (let t = 0.3; t < w.len; t += 0.52) w.box(STONE, t, t + 0.26, TOP - 0.55, TOP - 0.28, 0, 0.26);
  w.quad(STONE, 0, w.len, TOP - 0.62, TOP, 0.05); w.box(STONE, 0, w.len, TOP - 0.28, TOP, 0, 0.6);
  for (const [i, m] of [[1, 14]]) { const q = onWall(f, E[i], 0, 986); q.quad(GRANITE, 0, q.len, -1.5, 0.6, 0.05); q.grid(BRICK, 0.6, TOP, q.cols(m, 2.2), [[1.4, 3.9], ...rows], (t0, t1, y0, y1) => q.pane(t0, t1, y0, y1, { n: 3, rails: [y0 + (y1 - y0) * 0.6], reveal: BRICK, frame: IRON })); }
  flatRoof(p, f, S, TOP, { up: 0.05, coping: STONE, inside: STONE, busy: 0 });
  const A = rect(0.7, 19.7, 88, 146.8), Y = 17.55;
  edges(A).forEach((e, i) => { // the floor of 2012 on top
    const q = onWall(f, e, 0, 987 + i), m = Math.round(e.len / 3.67);
    if (i === 2) return;
    q.grid(i % 2 ? BRICK : DARK, TOP - 0.05, Y, i % 2 ? q.cols(m, 2.1) : [], i % 2 ? [[15.35, 17.05]] : [], (t0, t1, y0, y1) => q.pane(t0, t1, y0, y1, { n: 3, rails: [y0 + 0.85], frame: IRON, reveal: BRICK, depth: 0.14, bar: 0.07 }));
  });
  f.band(A, Y, Y + 0.22, 0.45, MAROON); // its roof slopes gently to both sides, with five roof lights on each
  const [x0, x1] = [0.7, 19.7], RISE = 1.7, half = (x1 - x0) / 2 + 0.45; f.hip(x0, x1, 88, 146.8, Y + 0.2, Y + 0.2 + RISE, SEAMED, { over: 0.45, end: 0, wall: BRICK });
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) {
    const m = (x0 + x1) / 2, z = 95.5 + i * 10.4, P = (u, v) => [m + s * u, Y + 0.28 + RISE * (1 - u / half), v];
    f.quad(UNLIT, P(4, z), P(6, z), P(6, z + 1.6), P(4, z + 1.6), [s * RISE, half, 0]);
  }
  entrance(f, w, w.len - 23.9, -11);
  // Glazed porch on a base of rusty steel, next to the corner house
  const [x, z0, z1] = [-3, 137.4, 145.8], ring = rect(x, 0, z0, z1);
  edges(ring).forEach((e, i) => { if (i === 1) return; const q = onWall(f, e, 0, 991 + i); q.quad(CORTEN, 0, e.len, -1.5, 0.95); q.pane(0, e.len, 0.95, 3.7, { d: 0, depth: 0.03, n: Math.round(e.len / 1.05), frame: IRON, bar: 0.09, rails: [2.9], lit: 1, blinds: 0 }); q.box(IRON, 0, e.len, 3.7, 4, 0, 0.08); });
  f.quad(FELT, [x, 3.98, z0], [0, 3.98, z0], [0, 3.98, z1], [x, 3.98, z1], UP);
  for (const t of [0.35, 21.5, 43]) f.drain(E[3], t, 0, TOP - 0.5, { out: 0.1, hex: MAROON });
}

/** Kämpegatan 14 to 16: the store for wine and spirits of 1964. Nearly closed walls, loading bays, a strip of windows under a copper roof. */
function number14(p, f) {
  const S = rect(0, 29.2, 146.8, 182.3), E = edges(S), WALL = 14.75, STRIP = 16.25, EAVE = 16.9, RIDGE = 24.3, O = 1.3, BLOCKS = flat('#a9c4b6'), JOINT = flat('#7f978b'), PIER = flat('#4a5157');
  E.forEach((e, i) => {
    const w = onWall(f, e, 0, 1001 + i), HEX = i === 1 ? SHEET : BROWN, frame = i === 1 ? IRON : WHITE;
    w.quad(HEX, 0, w.len, -1.5, 0); w.quad(HEX, 0, w.len, WALL - 0.15, WALL); w.quad(SOFFIT, 0, w.len, STRIP, EAVE);
    if (i !== 1) { w.ledge(IRON, 0, w.len, WALL, -0.3, 0.03); w.pane(0.35, w.len - 0.35, WALL, STRIP, { depth: 0.3, n: Math.round(w.len / 1.55), frame: IRON, bar: 0.12, lit: 0.55, blinds: 0.12 }); for (const t of [0, w.len - 0.35]) w.quad(IRON, t, t + 0.35, WALL, STRIP, -0.05); }
    if (i === 0) { w.quad(HEX, 0, w.len, 0, WALL - 0.15); return; }
    if (i === 1) { w.quad(HEX, 0, w.len, 0, STRIP); for (let t = 0.6; t < w.len; t += 0.6) w.quad(LOUVRE, t, t + 0.06, 0, STRIP, 0.02); return; } // sheet metal over the fire wall
    if (i === 3) { // Kämpegatan; t = 0 at the street corner
      const [a, b] = [9.8, 34], H = 3.9, IN = 4.2, small = [[2.9, 3.6], [9.4, 10.1], [15.3, 16], [21.2, 21.9], [27, 27.7], [32.2, 32.9]];
      w.grid(HEX, H, WALL - 0.15, small, [[5.6, 6.35], [8.7, 9.45], [11.8, 12.55]], (t0, t1, y0, y1, c, r) => ((c * 5 + r * 3) % 7 === 4 ? w.quad(HEX, t0, t1, y0, y1) : w.pane(t0, t1, y0, y1, { depth: 0.14, frame, reveal: HEX, lit: 0.4 })));
      w.quad(HEX, 0, 1.2, 0, H); w.quad(HEX, 1.2, 6.2, 0, 0.35); w.quad(HEX, 1.2, 6.2, 3.1, H); w.quad(BLOCKS, 1.2, 6.2, 0.35, 3.1, -0.06); // glass blocks at the corner
      for (let t = 1.4; t < 6.2; t += 0.2) w.quad(JOINT, t, t + 0.02, 0.35, 3.1, -0.05); for (let y = 0.55; y < 3.1; y += 0.2) w.quad(JOINT, 1.2, 6.2, y, y + 0.02, -0.045);
      w.quad(HEX, 6.2, 7.5, 0, H); w.quad(HEX, 8.7, a, 0, H); w.quad(HEX, 7.5, 8.7, 2.6, H); w.pane(7.5, 8.7, 0, 2.6, { depth: 0.3, frame: IRON, reveal: HEX, rails: [2.1], lit: 1, blinds: 0, bar: 0.1 });
      w.quad(HEX, b, w.len, 0, H);
      w.quad(INNER, a, b, -1.5, H, -IN); w.ledge(PIER, a, b, H, -IN, 0, DOWN); w.ledge(GRANITE, a, b, 0.03, -IN, 0); // the bays go four metres into the house
      for (const [t, s] of [[a, 1], [b, -1]]) f.quad(INNER, w.P(t, -1.5, 0), w.P(t, -1.5, -IN), w.P(t, H, -IN), w.P(t, H, 0), w.P(s, 0, 0).map((k, j) => k - w.P(0, 0, 0)[j]));
      for (let k = 0; k < 4; k++) { const c = a + 3.02 + k * 6.05; w.quad(PIER, c - 1.9, c + 1.9, 0.9, 3.5, 0.04 - IN); for (let y = 1.25; y < 3.5; y += 0.36) w.quad(LOUVRE, c - 1.9, c + 1.9, y, y + 0.04, 0.06 - IN); w.box(PIER, c - 2.3, c + 2.3, 0, 0.9, -IN, 1.2 - IN); w.quad(WHITE, c - 0.7, c + 0.7, H - 0.2, H - 0.12, 0.05 - IN); if (k) w.box(PIER, c - 3.3, c - 2.75, -1.5, H, -0.7, -0.05); }
    } else { // towards the south; t = 0 at the car park, the street corner is at the end
      const cols = w.cols(9, 1, 0.8, 22.6), H = 4.1;
      w.grid(HEX, H, WALL - 0.15, [...cols, [25.8, 26.5]], [[5, 6.9], [8.2, 10.1], [11.5, 13.4]], (t0, t1, y0, y1, c) => { if (c === 9) { w.quad(HEX, t0, t1, y0, y0 + 0.5); w.pane(t0, t1, y0 + 0.5, y0 + 1.2, { depth: 0.14, frame, reveal: HEX }); w.quad(HEX, t0, t1, y0 + 1.2, y1); } else w.pane(t0, t1, y0, y1, { depth: 0.14, frame, reveal: HEX, rails: [y1 - 0.5], blinds: 0.4 }); });
      const holes = [...cols.slice(0, 3), ...Array.from({ length: 13 }, (_, k) => [9.6 + k * 0.95, 9.78 + k * 0.95])];
      w.grid(HEX, 0, H, holes, [[0.55, 3.1]], (t0, t1, y0, y1, c) => (c < 3 ? w.pane(t0, t1, y0, y1, { depth: 0.14, frame, reveal: HEX, rails: [2.3] }) : w.quad(BLOCKS, t0, t1, y0, y1, -0.1)));
      f.drain(e, 24.2, 0, EAVE, { hex: COPPER });
    }
  });
  f.hip(0, 29.2, 146.8, 182.3, EAVE, RIDGE, COPPER, { over: O });
  f.quad(SOFFIT, [-O, EAVE - 0.02, 146.8 - O], [29.2 + O, EAVE - 0.02, 146.8 - O], [29.2 + O, EAVE - 0.02, 182.3 + O], [-O, EAVE - 0.02, 182.3 + O], DOWN); f.band(rect(-O, 29.2 + O, 146.8 - O, 182.3 + O), EAVE - 0.03, EAVE + 0.14, 0.03, COPPER);
  const k = (RIDGE - EAVE) / (14.6 + O), lift = (x) => EAVE + (x + O) * k + 0.07;
  for (const z of [157.5, 160.5, 165.5, 168.5]) for (const [hex, g, o] of [[IRON, 0.12, 0], [UNLIT, 0, 0.03]]) f.quad(hex, [3 - g, lift(3 - g) + o, z - 1 - g], [3 - g, lift(3 - g) + o, z + 1 + g], [6 + g, lift(6 + g) + o, z + 1 + g], [6 + g, lift(6 + g) + o, z - 1 - g], [-k, 1, 0]);
  for (const [x, z] of [[11, 165], [18, 160], [13, 171]]) p.cyl(0.3, 0.3, 2, 10, SHEET, x, lift(Math.min(x, 29.2 - x)) + 0.6, z);
}

const TOWERS = [[66.4, 72, 66.6, 72, 23.2, true], [67.6, 71.6, 89, 93, 21.4, false]], ANNEX = [66.9, 69.1, 73.2, 80.4]; // lift towers and a low porch on the court side

/** Torsgatan 3 to 5: the snuff factory and the tobacco mill of 1917 and the house of the 1940s between them, as one long front. */
function torsgatan(p, f) {
  const S = rect(69.1, L, W, 105.9), G = 4.1, EAVE = 15.6, rows = [[5.6, 7.7], [8.8, 10.9], [12, 13.8]];
  edges(S).forEach((e, i) => {
    if (!i) return;
    const w = onWall(f, e, 0, 1011 + i), n = Math.max(3, Math.round(e.len / 3.69)), s = e.len / n;
    const door = (c) => i === 1 && (c === 5 || c === 14);
    w.quad(GREY2, 0, e.len, -1.5, 0.5, 0.05);
    w.grid(GREY, 0.5, G, w.cols(n, 1.6), [[1.25, 3.4]], (t0, t1, y0, y1, c) => { if (door(c)) w.quad(GREY, t0, t1, y0, y1); else window(w, [t0, t1, y0, y1], 4, 4, { rim: 0, depth: 0.2, frame: SASH, reveal: SASH, bar: 0.05 }); });
    for (let c = 0; c < n; c++) if (door(c)) { const t = s * (c + 0.5); w.box(GREY2, t - 1.25, t + 1.25, -1, 3.35, 0, 0.1); w.quad(MAROON, t - 0.95, t + 0.95, 0.05, 3.05, 0.11); for (const q of [-0.88, 0.08]) { w.quad(SASH, t + q, t + q + 0.8, 0.2, 1.1, 0.12); w.pane(t + q, t + q + 0.8, 1.25, 2.9, { d: 0.15, depth: 0.02, n: 2, rails: [1.8, 2.35], frame: SASH, lit: 1, blinds: 0 }); } }
    w.box(GREY2, 0, e.len, G, G + 0.22, 0, 0.12); w.box(GREY2, 0, e.len, G + 0.22, G + 0.5, 0, 0.2); w.ledge(MAROON, 0, e.len, G + 0.51, 0, 0.22);
    w.grid(RED, G + 0.5, 14.5, w.cols(n, 1.55), rows, (t0, t1, y0, y1) => { window(w, [t0, t1, y0, y1], 4, y1 - y0 > 2 ? 4 : 3, { rim: 0, depth: 0.15, frame: SASH, reveal: RED, bar: 0.05 }); w.box(SASH, t0 - 0.08, t1 + 0.08, y0 - 0.1, y0, 0, 0.08); });
    for (let c = 0; c <= n; c++) { const a = Math.max(0, c * s - 0.62), b = Math.min(e.len, c * s + 0.62); w.box(LISENE, a, b, G + 0.52, 14.5, 0, 0.07); }
    w.quad(LISENE, 0, e.len, 14.5, EAVE, 0.07); w.box(LISENE, 0, e.len, EAVE - 0.55, EAVE - 0.25, 0, 0.22); w.box(MAROON, 0, e.len, EAVE - 0.25, EAVE, 0, 0.42);
    if (i === 2) return;
    // Attic: roof windows on the snuff factory to the north, dormers on the two houses to the south.
    const at = (z) => (i === 1 ? z - W : 105.9 - z), k = 5.8 / 9.05, slope = (d) => EAVE + (d + 0.4) * k + 0.06, { P, N } = w;
    for (let z = 36.5; z < 104; z += 3.69) {
      const t = at(z);
      if (i === 3 && TOWERS.some((q) => z > q[2] - 1.4 && z < q[3] + 1.4)) continue;
      if (z > 72) { dormer(w, t - 0.75, t + 0.75, EAVE + 0.4, 17.75, 0.45, 3.6, 2, MAROON, SASH); continue; }
      if (Math.round((z - 36.5) / 3.69) % 2) continue;
      for (const [hex, g, o] of [[MAROON, 0.1, 0], [UNLIT, 0, 0.03]]) f.quad(hex, P(t - 0.55 - g, slope(1.6 - g) + o, g - 1.6), P(t + 0.55 + g, slope(1.6 - g) + o, g - 1.6), P(t + 0.55 + g, slope(2.9 + g) + o, -2.9 - g), P(t - 0.55 - g, slope(2.9 + g) + o, -2.9 - g), [N[0], 1, N[2]]);
    }
    for (const t of [0.35, at(68), at(83), e.len - 0.35]) f.drain(e, t, 0, EAVE - 0.3, { out: 0.12, hex: MAROON });
  });
  f.hip(69.1, L, W, 105.9, EAVE, 21.4, PANTILE, { over: 0.4, end: 0, wall: RED });
  const plant = rect(74.6, 80.9, 44, 53); f.walls(plant, 19, 22.4, MAROON); f.band(plant, 22.3, 22.5, 0.12, MAROON); f.quad(MAROON, ...plant.map(([x, z]) => [x, 22.4, z]), UP);
  for (const [x0, x1, z0, z1, top, head] of TOWERS) {
    f.walls(rect(x0, x1, z0, z1), -1.5, top - (head ? 3.4 : 0), RED);
    const H = head ? rect(x0 - 0.45, x1 + 0.45, z0 - 0.45, z1 + 0.45) : rect(x0, x1, z0, z1), xs = H.map((v) => v[0]), zs = H.map((v) => v[1]);
    if (head) { f.walls(H, top - 3.4, top, RED); f.quad(RED, ...H.map(([x, z]) => [x, top - 3.4, z]), DOWN); const w = onWall(f, edges(H)[3], 0, 1021); w.pane(w.len / 2 - 0.9, w.len / 2 + 0.9, top - 1.7, top - 0.8, { d: 0.05, depth: 0.03, n: 2, frame: SASH }); }
    f.hip(Math.min(...xs) - 0.6, Math.max(...xs), Math.min(...zs), Math.max(...zs), top, top + 1.7, MAROON, { over: 0.7, end: 0, wall: MAROON });
    f.quad(MAROON, [Math.min(...xs) - 1.3, top - 0.01, Math.min(...zs) - 0.7], [Math.max(...xs) + 0.7, top - 0.01, Math.min(...zs) - 0.7], [Math.max(...xs) + 0.7, top - 0.01, Math.max(...zs) + 0.7], [Math.min(...xs) - 1.3, top - 0.01, Math.max(...zs) + 0.7], DOWN);
  }
  const duct = rect(68.2, 69.1, 65.1, 66.3); f.walls(duct, 0, 17.4, MAROON); f.band(duct, 17.3, 17.5, 0.1, MAROON); for (let y = 2.5; y < 17; y += 2.5) f.band(duct, y, y + 0.08, 0.04, SASH);
  const [x0, x1, z0, z1] = ANNEX, low = rect(x0, x1, z0, z1); // porch with a red tin roof
  edges(low).forEach((e, i) => { if (i === 1) return; const w = onWall(f, e, 0, 1025 + i); w.grid(GREY, -1.5, 2.9, w.cols(Math.max(1, Math.round(e.len / 2.6)), 1.3), [[1, 2.4]], (t0, t1, y0, y1) => window(w, [t0, t1, y0, y1], 2, 2, { rim: 0, depth: 0.12, frame: SASH, reveal: GREY })); });
  f.quad(MAROON, [x0 - 0.3, 2.85, z0 - 0.3], [x0 - 0.3, 2.85, z1 + 0.3], [x1, 3.7, z1 + 0.3], [x1, 3.7, z0 - 0.3], [-0.3, 1, 0]); f.quad(MAROON, [x0 - 0.3, 2.65, z0 - 0.3], [x0 - 0.3, 2.65, z1 + 0.3], [x0 - 0.3, 2.86, z1 + 0.3], [x0 - 0.3, 2.86, z0 - 0.3], [-1, 0, 0]);
}

const HUT = [42, 46.6, 53.5, 61.5], HUTBED = [[47, 53], [48.2, 53], [48.2, 56.1], [47, 56.1]];

/** Between the courts: the house of 1927 with its arcade to the west, newer pale brick behind it and the little transformer house of 1918. */
function courts(p, f) {
  const S = rect(34.2, 42, W, 77), EAVE = 10.9, rows = [[5.1, 6.9], [8.1, 9.7]];
  edges(S).forEach((e, i) => {
    if (!i) return;
    const w = onWall(f, e, 0, 1031 + i);
    if (i === 1) { // rebuilt towards the east
      const n = 9; w.quad(GRANITE, 0, w.len, -1.5, 0.7, 0.04); w.grid(PALEBRICK, 0.7, EAVE, w.cols(n, 2.6), [[1.2, 3.4], ...rows], (t0, t1, y0, y1) => w.pane(t0, t1, y0, y1, { n: 4, rails: over(3, y0, y1), frame: IRON, reveal: PALEBRICK, depth: 0.2 }));
    } else if (i === 2) { w.quad(GRANITE, 0, w.len, -1.5, 0.7, 0.04); w.grid(BRICK, 0.7, EAVE, w.cols(2, 1.3), [[1.6, 3.5], ...rows], (t0, t1, y0, y1) => window(w, [t0, t1, y0, y1], 2, 3, { rim: 0, frame: IRON, reveal: BRICK })); }
    else {
      const Q = 5, n = 9, s = (w.len - 2 * Q) / n, SP = 2.75, RISE = 0.7, T = 3.75;
      w.quad(BRICK, 0, w.len, T, 4.6); // above the arches; the stair ends stand in front of it
      for (let k = 0; k < n; k++) {
        const t0 = Q + s * k + 0.42, t1 = Q + s * (k + 1) - 0.42;
        arch(f, w, t0, t1, SP, RISE, T, BRICK, { depth: 0.9, foot: -1.5, stone: BRICK });
        w.pane(t0, t1, 0, SP + RISE, { depth: 0.9, n: 4, rails: [2.2], frame: IRON, shop: true });
        w.quad(BRICK, Q + s * k, t0, SP + 0.3, T); w.quad(BRICK, t1, Q + s * (k + 1), SP + 0.3, T);
      }
      for (let k = 0; k <= n; k++) { const t = Q + s * k; w.box(STONE, t - 0.42, t + 0.42, -1.5, SP - 0.2, -0.3, 0.06); w.box(STONE, t - 0.52, t + 0.52, SP - 0.2, SP + 0.32, -0.3, 0.14); }
      w.grid(BRICK, 4.6, EAVE, w.cols(n, 1.2, Q, w.len - Q), rows, (t0, t1, y0, y1) => window(w, [t0, t1, y0, y1], 2, 3, { rim: 0, frame: IRON, reveal: BRICK, depth: 0.14 }), Q, w.len - Q);
      for (let k = 0; k < 7; k++) { const t = w.len / 2 + (k - 3) * 0.9; for (const [a, y] of [[-0.3, 7.25], [-0.3, 7.65]]) w.quad(DARK, t + a, t - a, y, y + 0.07, 0.03); for (const a of [-0.3, 0.23]) w.quad(DARK, t + a, t + a + 0.07, 7.25, 7.72, 0.03); } // pattern of brick in the middle
      for (const [t0, t1, way] of [[0, Q, true], [w.len - Q, w.len, false]]) { // stair ends
        const c = (t0 + t1) / 2, D = 0.35, at = (a, b) => [c - a, c + b];
        w.box(BRICK, t0, t1, -1.5, EAVE + 0.1, 0, D); w.quad(STONE, t0, t1, -1.5, 0.7, D + 0.04);
        for (let y = 0.8; y + 0.5 < EAVE - 0.4; y += 0.66) w.quad(DARK, t0, t1, y + 0.56, y + 0.66, D + 0.02); // deep joints
        for (const [y0, y1] of [[5.1, 6.9], [7.6, 9]]) { const [a, b] = at(0.65, 0.65); w.pane(a, b, y0, y1, { d: D + 0.06, depth: 0.03, n: 2, rails: over(3, y0, y1), frame: IRON }); }
        for (let q = 0; q < 8; q++) { const a = (Math.PI * q) / 8, b = (Math.PI * (q + 1)) / 8, u = (r, v) => w.P(c + Math.cos(v) * r, 9.45 + Math.sin(v) * r, D + 0.05); f.tri(UNLIT, u(0, 0), u(0.72, a), u(0.72, b), w.N); f.quad(STONE, u(0.72, a), u(0.72, b), u(0.86, b), u(0.86, a), w.N); }
        if (way) { w.box(STONE, c - 1.35, c + 1.35, 0, 3.6, D, D + 0.14); w.quad(OAK, c - 0.95, c + 0.95, 0.05, 3.1, D + 0.15); w.pane(c - 0.85, c + 0.85, 1, 3, { d: D + 0.19, depth: 0.03, n: 2, rails: [1.6, 2.2], frame: OAK, lit: 1, blinds: 0, bar: 0.1 }); }
        const y = EAVE + 0.1; w.box(WHITE, t0 - 0.2, t1 + 0.2, y, y + 0.35, -0.5, D + 0.4); f.tri(BRICK, w.P(t0, y + 0.35, D), w.P(t1, y + 0.35, D), w.P(c, y + 1.5, D), w.N);
        for (const t of [t0, t1]) f.quad(BRICK, w.P(t, y, D), w.P(t, y, -3), w.P(t, y + 0.55, -3), w.P(t, y + 0.55, D), w.P(t - c, 0, 0).map((k, j) => k - w.P(0, 0, 0)[j]));
        for (const [a, b] of [[t0 - 0.25, c], [t1 + 0.25, c]]) { f.quad(WHITE, w.P(a, y + 0.3, D + 0.4), w.P(b, y + 1.4, D + 0.4), w.P(b, y + 1.6, D + 0.4), w.P(a, y + 0.5, D + 0.4), w.N); f.quad(MAROON, w.P(a, y + 0.5, D + 0.4), w.P(b, y + 1.6, D + 0.4), w.P(b, y + 1.6, -3.4), w.P(a, y + 0.5, -3.4), UP); f.quad(WHITE, w.P(a, y + 0.3, D + 0.4), w.P(b, y + 1.4, D + 0.4), w.P(b, y + 1.4, D), w.P(a, y + 0.3, D), DOWN); }
      }
      w.box(WHITE, Q, w.len - Q, EAVE - 0.4, EAVE, 0, 0.45);
    }
  });
  f.hip(34.2, 42, W, 77, EAVE, 13, LOUVRE, { over: 0.3, end: 0, wall: BRICK });
  const N = rect(42, 50.9, 65.5, 84.1), H = 13.4; // four floors of pale brick with steel windows
  edges(N).forEach((e, i) => { const w = onWall(f, e, 0, 1041 + i), n = Math.round(e.len / 4.5), s = 3.15; w.quad(GRANITE, 0, e.len, -1.5, 0.8, 0.04); w.grid(PALEBRICK, 0.8, H, w.cols(n, 2.9), [0, 1, 2, 3].map((k) => [1.3 + k * s, 3.35 + k * s]), (t0, t1, y0, y1) => w.pane(t0, t1, y0, y1, { n: 5, rails: over(4, y0, y1), frame: IRON, reveal: PALEBRICK, depth: 0.2, lit: 0.6 })); });
  flatRoof(p, f, N, H + 0.3, { up: 0.6, coping: IRON, inside: PALEBRICK, busy: 0.8 }); f.walls(N, H, H + 0.3, IRON);
  const [x0, x1, z0, z1] = HUT, T = rect(x0, x1, z0, z1), Y = 6.9;
  edges(T).forEach((e, i) => {
    if (i === 3) return;
    const w = onWall(f, e, 0, 1051 + i), c = e.len / 2, front = i === 1, cols = front ? [[c - 2.95, c - 1.75], [c - 0.75, c + 0.75], [c + 1.75, c + 2.95]] : [];
    w.quad(GREY, 0, e.len, -1.5, 0.35, 0.04);
    w.grid(RED, 0.35, Y, cols, [[1.1, 2.9], [4.3, 6]], (t0, t1, y0, y1, k, r) => { if (k === 1 && !r) { w.quad(RED, t0, t1, y0, y1); return; } window(w, [t0, t1, y0, y1], 4, 3, { rim: 0, depth: 0.1, frame: WHITE, reveal: RED, bar: 0.06 }); w.box(WHITE, t0 - 0.05, t1 + 0.05, y0 - 0.08, y0, 0, 0.08); });
    if (front) { w.quad(SHEET, c - 0.9, c + 0.9, 0.05, 2.75, 0.05); w.quad(GREY2, c - 0.02, c + 0.02, 0.05, 2.75, 0.06); for (const q of [-0.7, 0.15]) w.pane(c + q, c + q + 0.55, 2, 2.55, { d: 0.09, depth: 0.02, n: 2, frame: SHEET, bar: 0.04 }); const dial = (r, hex, d) => { for (let q = 0; q < 12; q++) f.tri(hex, w.P(c, 3.55, d), w.P(c + Math.cos(q * 0.5236) * r, 3.55 + Math.sin(q * 0.5236) * r, d), w.P(c + Math.cos((q + 1) * 0.5236) * r, 3.55 + Math.sin((q + 1) * 0.5236) * r, d), w.N); }; dial(0.38, IRON, 0.12); dial(0.31, WHITE, 0.13); w.quad(IRON, c - 0.015, c + 0.015, 3.55, 3.8, 0.14); w.quad(IRON, c, c + 0.18, 3.54, 3.57, 0.14); }
    w.box(RED, 0, e.len, Y - 0.35, Y, 0, 0.14); w.box(IRON, 0, e.len, Y, Y + 0.12, 0, 0.22);
  });
  f.quad(FELT, [x0, Y + 0.5, z0], [x1 + 0.2, Y + 0.1, z0], [x1 + 0.2, Y + 0.1, z1], [x0, Y + 0.5, z1], UP);
  planter(p, f, HUTBED, 0.45, 0.45, { grow: 'shrubs', trees: [0.5], seed: 77 }); p.bare(...HUTBED);
}

/** Everything in the block but Pagoden itself. */
export function bronset(p, f) {
  number6(p, f); number8(p, f); number14(p, f); torsgatan(p, f); courts(p, f);
  const S = rect(20.4, 25.7, 104.7, 112.7); // stairs on the court side
  edges(S).forEach((e, i) => { if (i === 3) return; const w = onWall(f, e, 0, 995 + i); w.quad(BRICK, 0, e.len, -1.5, 15.4); if (i === 1) for (let k = 0; k < 4; k++) w.pane(3, 5, 2.6 + k * 3.1, 4.6 + k * 3.1, { d: 0.05, depth: 0.03, n: 2, frame: IRON }); });
  flatRoof(p, f, S, 15.7, { up: 0.3, coping: IRON, inside: DARK, busy: 0 }); f.walls(S, 15.4, 15.7, IRON);
}
/** What stands outside the outline on the map and stops a bicycle. */
export const SOLIDS = [rect(-1.9, 0, 56.8, 71), rect(-1.9, 0, 110.2, 126), rect(-3, 0, 137.4, 145.8), ...TOWERS.map(([a, , c, d]) => rect(a, 69.1, c, d)), rect(...ANNEX), rect(...HUT), HUTBED];

// ---- The car park of the 1990s
const CARS = [[42.2, 152.5], [42.2, 150.7], [84.3, 151], [84.2, 166], [31.3, 165.6], [31.4, 152.5]];

/** No photo of it was found: an ordinary open car park of its time, four decks and the roof, with concrete parapets and slim steel posts. */
function carPark(p, f) {
  const K = paint('#b1b0aa', 'step'), K2 = paint('#a19f99', 'step'), CEIL = flat('#55544f'), VOID = flat('#1d1e1e'), LAMP = flat('#d6d2c0'), H = 2.9, N = 4, TOP = N * H, IN = 5.6, JOINT = flat('#6f6e69');
  const TINTS = ['#6d7478', '#7f2f2a', '#c4c6c5', '#2d3b52', '#3a3d3e', '#7b7f80'].map(flat), g = p.ground(58, 158);
  edges(CARS).forEach((e, i) => {
    const w = onWall(f, e, g, 1061 + i), n = Math.max(1, Math.round(e.len / 5.1)), s = e.len / n;
    if (e.len < 5) { w.quad(K, 0, e.len, -1.5, TOP + 0.95); return; }
    const way = i === 3 ? 2 : -1; // the bay where the cars go in, on the south side
    for (let k = 0; k <= N; k++) {
      const y = k * H, low = k ? y - 0.3 : -1.5, gap = !k && way >= 0;
      for (const [a, b] of gap ? [[0, way * s], [(way + 1) * s, e.len]] : [[0, e.len]]) { w.box(K, a, b, low, y + 0.95, -0.15, 0.12); f.quad(K2, w.P(a, y + 0.95, -0.15), w.P(b, y + 0.95, -0.15), w.P(b, y, -0.15), w.P(a, y, -0.15), [-e.n[0], 0, -e.n[1]]); }
      for (let q = s; q < e.len - 1; q += s) w.quad(JOINT, q - 0.015, q + 0.015, low, y + 0.95, 0.13);
      if (k === N) continue;
      const y1 = y + H - 0.3;
      w.quad(VOID, 0, e.len, y, y1, -IN); w.ledge(CEIL, 0, e.len, y1, -IN, -0.1, DOWN); if (k) w.ledge(CEIL, 0, e.len, y, -IN, -0.1);
      for (let c = 0; c < n; c++) {
        const t = (c + 0.5) * s; w.quad(LAMP, t - 0.65, t + 0.65, y1 - 0.12, y1 - 0.05, -2.6);
        if (gap && c === way) continue;
        for (const o of [-1.25, 1.25]) { const q = hash01(c * 13 + k * 5 + i * 3 + o * 8); if (q > 0.6 || t + o < 1.2 || t + o > e.len - 1.2) continue; const hex = TINTS[Math.floor(q * 97) % TINTS.length]; w.box(hex, t + o - 0.86, t + o + 0.86, y + 0.3, y + 1, -4.8, -0.7); w.box(UNLIT, t + o - 0.68, t + o + 0.68, y + 1, y + 1.4, -3.9, -1.7); w.ledge(hex, t + o - 0.66, t + o + 0.66, y + 1.41, -3.7, -1.9); }
      }
    }
    for (let k = 0; k <= n; k++) { const t = Math.min(e.len - 0.2, Math.max(0.2, k * s)); w.box(SHEET, t - 0.11, t + 0.11, -1.5, TOP + 0.95, 0.12, 0.3); }
  });
  const y = g + TOP, r = p.grow(CARS, -0.15);
  p.prism(r, y - 0.25, y, CEIL, paint('#77756f', 'roofing'));
  const lump = (x, z, a, b, c, d, y0, y1, hex, top) => { const q = (u, v) => rect(x - u, x + u, z - v, z + v), t = q(c, d); f.slope(q(a, b), t, y0, y1, hex); f.quad(top, ...t.map(([u, v]) => [u, y1, v]), UP); };
  for (let x = 46; x < 82; x += 2.5) for (const z of [154, 163]) {
    const q = hash01(Math.round(x * 3) + z * 17); f.quad(WHITE, [x - 1.3, y + 0.02, z - 2.3], [x - 1.2, y + 0.02, z - 2.3], [x - 1.2, y + 0.02, z + 2.3], [x - 1.3, y + 0.02, z + 2.3], UP);
    if (q < 0.4) { const hex = TINTS[Math.floor(q * 997) % TINTS.length]; lump(x, z, 0.88, 2.15, 0.88, 2.15, y + 0.2, y + 0.9, hex, hex); lump(x, z + 0.2, 0.78, 1.25, 0.66, 0.85, y + 0.9, y + 1.42, UNLIT, hex); }
  }
  for (const x of [52, 65, 78]) { p.cyl(0.05, 0.07, 4, 8, SHEET, x, y + 2, 158.5); p.box(0.3, 0.1, 1.5, IRON, x, y + 4, 158.5); }
  const T = rect(31.4, 37.4, 152.6, 158.2); f.walls(T, y - 0.2, y + 2.8, K2); f.band(T, y + 2.7, y + 2.95, 0.1, SHEET); f.quad(FELT, ...T.map(([a, b]) => [a, y + 2.8, b]), UP); // stairs and lift
}

export default [
  { name: 'Car park at Torsgatan', at: [505, -824], origin: [372.7, -923.2], heading: 34.63, door: [58, 167], fine: true, gates: false, build: carPark },
];
