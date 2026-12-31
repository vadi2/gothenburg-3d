// The quay at Klippan: the porter brewery that became a hotel in 1985, and the houses round it.
// Outlines from the map data; shapes, colours and the rows of windows read off photos listed in docs/reference/klippan.md, which also
// says what is measured and what is estimated. The hotel's name and signs are left out.
// Drawn with the sculptor of landmarks-river.js. Heights are above the lowest ground under each house.
import { hall, row } from './gotaverken.js';

const BRICK = '#937769', DEEP = '#7d6458', ARCH = '#a38070', PALE_BRICK = '#c9b29d', CLAD = '#75604f', CLAD_RIB = '#655343', RED = '#8d5a50', RED_SEAM = '#784a41', STONE = '#8b857c';
const COPPER = '#5d7c88', COPPER_SEAM = '#4d6974', SLATE = '#4a5459', UMBER = '#6d5c52', STEEL = '#2f3639', DARK = '#33383a', TAR = '#55575a', CREAM = '#e3d6b4', TRIM = '#efeadd', TILE = '#b06a45', AWNING = '#b5532c', WOOD = '#6d5640';
const PANE = { hex: '#3a4650', g: 0.95, lit: 0.45 }, HALL = { hex: '#46545a', g: 0.9, lit: 1.01 }, BLUE = { hex: '#43555e', g: 1, lit: 0.35 }, OFFICE = { hex: '#4a6066', g: 1, lit: 0.6 };
export const paint = (s) => {
  s.photo([BRICK, DEEP, ARCH], 'brick-red'); s.photo([STONE], 'granite-blocks'); s.photo([TILE], 'roof-tiles'); s.photo([CREAM, WOOD], 'wood-panel');
  s.finish([CLAD, CLAD_RIB, RED, RED_SEAM, SLATE, UMBER, TRIM, AWNING], 0.7); s.finish([COPPER, COPPER_SEAM], 0.6); s.finish([STEEL, DARK], 0.5);
};
const rad = (deg) => (deg * Math.PI) / 180;
/** Outline in a frame at (e, n) turned by `A`; sets the sculptor to that frame. */
function local(s, ring, e, n, A) {
  const c = Math.cos(A), d = Math.sin(A);
  s.at(e, n, A);
  return ring.map(([x, y]) => [(x - e) * c + (y - n) * d, (y - n) * c - (x - e) * d]);
}
const world = (ring, e, n, A) => ring.map(([u, v]) => [e + u * Math.cos(A) - v * Math.sin(A), n + u * Math.sin(A) + v * Math.cos(A)]);

/** Window of two lights in a dark frame, `W` wide, with a brick arch over it when `arch` is the arch's rise. */
export function win(w, t, y, W, H, { k = PANE, frame = DARK, arch = 0, lights = 2, sill = PALE_BRICK } = {}) {
  const a = t - W / 2, b = t + W / 2, m = 0.07;
  if (arch) w.poly([[a - 0.24, y + H - 0.1], [b + 0.24, y + H - 0.1], [b + 0.24, y + H + 0.18], [t + W * 0.25, y + H + arch + 0.24], [t - W * 0.25, y + H + arch + 0.24], [a - 0.24, y + H + 0.18]], ARCH, 0.03);
  if (arch) w.poly([[a, y], [b, y], [b, y + H], [t + W * 0.25, y + H + arch], [t - W * 0.25, y + H + arch], [a, y + H]], frame, 0.05); else w.face(a, b, y, y + H, frame, 0.05);
  // One pane with bars over it, so that a window is lit as a whole
  const d = (W - m) / lights;
  w.face(a + m, b - m, y + m, y + H - (arch ? 0 : m), k, 0.08);
  for (let i = 1; i < lights; i++) w.face(a + i * d, a + i * d + m, y + m, y + H - (arch ? 0 : m), frame, 0.1);
  if (H > 1.25 && W < 2.2) w.face(a + m, b - m, y + H * 0.64, y + H * 0.64 + 0.06, frame, 0.1); // transom
  if (sill) w.face(a - 0.12, b + 0.12, y - 0.14, y, sill, 0.1);
}
/** Walls of `hall` with polygons drawn on them as well: points are [along, height]. */
export const walls = (s, ...a) => hall(s, ...a).map((w) => ({ ...w, poly: (p, k, out) => s.poly(p.map(([t, y]) => w.at(t, y, out)), k) }));
/** `n` windows evenly between two places on a wall. */
const many = (w, from, to, n, y, W, H, o) => { for (let i = 0; i < n; i++) win(w, from + ((i + 0.5) * (to - from)) / n, y, W, H, o); };

/**
 * Pitched roof, ridge along u at v = `mid`: eaves at `low`, ridge at `high`, `hip` = how far the ends lean in (0 = gable with a wall of `wall`).
 * With `turn` the ridge runs along v instead and u, v change places.
 */
export function roof(s, [u0, u1, v0, v1], mid, low, high, { hip = [0, 0], wall = BRICK, k = RED, seam = RED_SEAM, step = 2.4, over = 0.45, turn = false } = {}) {
  const P = (u, v, y) => (turn ? [v, u, y] : [u, v, y]), poly = (p, c) => s.poly(turn ? p.slice().reverse() : p, c);
  const fall = (v) => low - ((high - low) * over) / Math.abs(v - mid), A = u0 - over, B = u1 + over, a = hip[0] ? u0 + hip[0] : A, b = hip[1] ? u1 - hip[1] : B;
  const n0 = v0 - over, n1 = v1 + over, y0 = fall(v0), y1 = fall(v1);
  poly([P(A, n0, y0), P(B, n0, y0), P(b, mid, high), P(a, mid, high)], k);
  poly([P(B, n1, y1), P(A, n1, y1), P(a, mid, high), P(b, mid, high)], k);
  // Underside, seen from the street where the roof reaches past the walls
  poly([P(a, mid, high - 0.25), P(b, mid, high - 0.25), P(B, n0, y0 - 0.25), P(A, n0, y0 - 0.25)], seam);
  poly([P(b, mid, high - 0.25), P(a, mid, high - 0.25), P(A, n1, y1 - 0.25), P(B, n1, y1 - 0.25)], seam);
  for (const [end, ridge, at, d, lean] of [[A, a, u0, -1, hip[0]], [B, b, u1, 1, hip[1]]]) {
    if (lean) { const t = [P(end, n1, y1), P(end, n0, y0), P(ridge, mid, high)]; poly(d < 0 ? t : t.reverse(), k); continue; }
    const g = [P(at, v1, low), P(at, v0, low), P(at, mid, high)]; poly(d < 0 ? g : g.reverse(), wall);
    for (const [v, y] of [[n0, y0], [n1, y1]]) s.quad(P(end, v, y - 0.25), P(end, mid, high - 0.25), P(end, mid, high), P(end, v, y), seam, true);
  }
  // Standing seams, eaves and ridge
  if (step) for (let u = a + step / 2; u < b; u += step) for (const [v, y] of [[n0, y0], [n1, y1]]) s.quad(P(u - 0.05, v, y + 0.05), P(u + 0.05, v, y + 0.05), P(u + 0.05, mid, high + 0.05), P(u - 0.05, mid, high + 0.05), seam, true);
  for (const [v, y] of [[n0, y0], [n1, y1]]) s.quad(P(A, v, y - 0.25), P(B, v, y - 0.25), P(B, v, y), P(A, v, y), seam, true);
  s.beam(P(a, mid, high), P(b, mid, high), 0.12, 0.12, seam, 5);
}

// ---- The brewery -------------------------------------------------------------------------------------------------------------------
// u runs along the river front from its east corner to the west, v into the hill.
const E0 = -3482.6, N0 = -1839.2, TURN = Math.atan2(-24.6, -63.2);
const TOP = 16.4, FLOORS = [TOP, 19.15, 21.9]; // top of the brick, then two floors clad in sheet
const BODY = [[0, 0], [67.8, 0], [67.8, -4.9], [120.6, -4.9], [120.6, 35.2], [102, 35.2], [102, 14], [81.5, 14], [81.5, 19], [53.3, 19], [53.3, 31], [0.8, 31.7]];
const VERANDA = [[104.6, -4.9], [104.6, -6.5], [121.5, -6.5], [121.5, -4.9]];
const pair = { lights: 2, sill: null }, arched = { arch: 0.28 };

/** Front of a gabled tower that stands a little proud of the river front. */
function gable(s, u0, u1, v, deep) {
  const mid = (u0 + u1) / 2, w = walls(s, [[u0, v], [u1, v], [u1, v + deep], [u0, v + deep]], 1, [[v, 22.6, v + deep, 22.6]], { wall: BRICK, roof: RED })[0];
  roof(s, [v, v + deep, u0, u1], mid, 22.6, RIDGE_Y, { turn: true, step: 0 });
  for (const y of [0.9, 4, 7, 10, 13.2]) many(w, 0.4, w.l - 0.4, 2, y, 1.5, 1.55, arched);
  for (const y of [16.9, 19.6]) many(w, 0.4, w.l - 0.4, 2, y, 1.4, 1.35, arched);
  win(w, w.l / 2, 23, 0.95, 1.1, { lights: 1 });
  s.box(mid - 0.12, mid + 0.12, v - 0.45, v - 0.1, 25.4, 25.65, STEEL); s.lamp(mid, v - 0.6, 25.3, 0, -1, true);
}

/** Height of the slope to the land at `v`, seen from the place `u` along the house. */
const landHeight = (u, v) => { const l = landSide(u), i = l.findIndex(([w]) => w >= v), [a, p] = l[i - 1], [b, q] = l[i]; return p + ((q - p) * (v - a)) / (b - a); };
/** The long roof: one straight ridge over the whole house. The slope to the river begins further out in the west, the one to the land ends where the house does and is bent in the deep eastern part. */
const RIDGE_V = 10.5, RIDGE_Y = 27.6, WEST = 108.3; // the wing's ridge meets it at WEST
const landSide = (u) => [[RIDGE_V, RIDGE_Y], ...(u < 53.3 ? [[20, 26.1], [31.45, 21.72]] : [[u < 81.5 ? 19.45 : 14.45, 21.72]])];
function breweryRoof(s) {
  const EAVE = 21.72, HIP = 11.6, EAST = 2.95, face = (p, k = RED) => s.poly(p, k);
  const river = (u) => (u < 67.8 ? 0.65 : -4.25);
  /** The edge of the roof from p to q: a board, and the underside from it to the wall, which lies towards (du, dv). */
  const eave = ([a, b], [c, d], du, dv) => {
    const y = EAVE - 0.25, w = 0.6;
    s.quad([a, b, y], [c, d, y], [c, d, EAVE], [a, b, EAVE], RED_SEAM, true);
    s.quad([a, b, y], [a + du * w, b + dv * w, y], [c + du * w, d + dv * w, y], [c, d, y], RED_SEAM, true);
  };
  const seams = (u0, u1, line) => {
    const n = Math.round((u1 - u0 - 2.4) / 2.4);
    for (let i = 0; i <= n; i++) {
      const u = u0 + 1.2 + ((u1 - u0 - 2.4) * i) / n, a = u - 0.05, b = u + 0.05;
      line.slice(1).forEach(([v, y], k) => { const [w, z] = line[k]; s.quad([a, w, z + 0.05], [b, w, z + 0.05], [b, v, y + 0.05], [a, v, y + 0.05], RED_SEAM, true); });
    }
  };
  for (const [u0, u1] of [[HIP, 67.8], [67.8, WEST]]) {
    const v = river(u0);
    face([[u0, v, EAVE], [u1, v, EAVE], [u1, RIDGE_V, RIDGE_Y], [u0, RIDGE_V, RIDGE_Y]]);
    eave([u0 === HIP ? EAST : u0, v], [u1, v], 0, 1);
    seams(u0, u1, [[RIDGE_V, RIDGE_Y], [v, EAVE]]);
  }
  for (const [u0, u1] of [[HIP, 53.3], [53.3, 81.5], [81.5, WEST]]) {
    const line = landSide(u0), [end] = line.at(-1);
    line.slice(1).forEach(([v, y], i) => face([[u1, v, y], [u0, v, y], [u0, ...line[i]], [u1, ...line[i]]]));
    eave([u1, end], [u0 === HIP ? EAST : u0, end], 0, -1);
    seams(u0, u1, line);
  }
  // Where the house gets shallower: the end of the deeper roof over the lower one beside it.
  face([[53.3, RIDGE_V, RIDGE_Y], [53.3, 20, 26.1], [53.3, 31.45, EAVE], [53.3, 19.45, EAVE]].reverse(), CLAD);
  face([[81.5, RIDGE_V, RIDGE_Y], [81.5, 19.45, EAVE], [81.5, 14.45, EAVE]].reverse(), CLAD);
  face([[67.8, RIDGE_V, RIDGE_Y], [67.8, 0.65, EAVE], [67.8, -4.25, EAVE]], CLAD);
  face([[WEST, -4.25, EAVE], [WEST, 14.45, EAVE], [WEST, RIDGE_V, RIDGE_Y]], CLAD);
  // The eastern end is hipped; the lower gable behind it reaches past its edge and is hipped down to the slope.
  const top = [HIP, RIDGE_V, RIDGE_Y], bend = [9.4, 20, 26.1], a = [EAST, 0.65, EAVE], b = [EAST, 31.45, EAVE];
  face([a, [HIP, 0.65, EAVE], top]); face([b, a, top, bend]); face([[HIP, 20, 26.1], bend, top]); face([[HIP, 31.45, EAVE], b, bend, [HIP, 20, 26.1]]);
  eave([EAST, 31.45], [EAST, 0.65], 1, 0);
  s.beam(top, [WEST, RIDGE_V, RIDGE_Y], 0.12, 0.12, RED_SEAM, 5);
  for (const p of [a, bend]) s.beam(top, p, 0.1, 0.1, RED_SEAM, 5);
}

function brewery(s, ring, ground, annexes) {
  if (!ring) return;
  paint(s); s.at(E0, N0, TURN);
  const w = walls(s, BODY, 1, [[-4.9, TOP, 35.2, TOP]], { wall: BRICK, roof: TAR }), [east, , mid, west, tail, inner, back, , back2, , yard, end] = w;
  // The two upper floors step back from the river and from both ends.
  FLOORS.slice(0, 2).forEach((low, i) => {
    const d = 0.55 + i * 0.55, e = 1.4 + i * 2, x = 1.2 + i * 1.4, y1 = FLOORS[i + 1];
    const up = walls(s, [[e, d], [67.8, d], [67.8, d - 4.9], [120.6 - x, d - 4.9], [120.6 - x, 35.1], [102.1, 35.1], [102.1, 13.9], [81.4, 13.9], [81.4, 18.9], [53.2, 18.9], [53.2, 30.9], [e, 30.9]], 1, [[-5, y1, 36, y1]], { wall: CLAD, ribs: CLAD_RIB, step: 1.05, roof: RED });
    const y = low + 0.65, [n0, , n1, side, s2, s3, s0, , , , s1, e0] = up;
    many(n0, 0.8, 46 - e, 12, y, 1.75, 1.3, pair); many(n0, 53.4 - e, 66, 4, y, 1.75, 1.3, pair); many(n1, 0.8, 29.4, 9, y, 1.75, 1.3, pair); many(n1, 36.6, n1.l - 0.6, 4, y, 1.7, 1.3, pair);
    many(side, 2, side.l - 1, 9, y, 1.7, 1.3, pair); many(s0, 0.8, 19.8, 6, y, 1.7, 1.3, pair); many(s2, 1, s2.l - 1, 4, y, 1.7, 1.3, pair); many(s3, 1, s3.l - 1, 6, y, 1.7, 1.3, pair); many(s1, 1, s1.l - 1, 14, y, 1.7, 1.3, pair); many(e0, 21, 29.6, 3, y, 0.95, 1.3, { sill: null });
  });
  breweryRoof(s);
  roof(s, [2, 32, 102, 115.5], WEST, 21.9, RIDGE_Y, { turn: true, hip: [RIDGE_V - 2, 5] }); // the wing towards the land, hipped at both ends
  roof(s, [20, 31.2, 14, 22.4], 18.2, 21.9, 25.6, { turn: true, hip: [0, 3.6], step: 0 }); // the small one towards the land
  roof(s, [-0.05, 14, 18.6, 31.75], 25, 21.6, 25.6, { hip: [0, 3] }); // lower gable at the back of the east end
  const back0 = walls(s, [[-0.06, 18.6], [1.6, 18.6], [1.6, 31.8], [-0.06, 31.8]], 1, [[18.6, 21.6, 31.8, 21.6]], { wall: BRICK, roof: RED })[3];
  for (const y of [17.2, 19.4]) many(back0, 1, back0.l - 1, 4, y, 0.7, 1.4, { sill: null });
  win(back0, back0.l / 2, 22.6, 0.7, 1.3, { sill: null });
  s.box(28, 44, 14.4, 17.4, 26, 28.3, TRIM, BLUE); // long roof light on the slope to the land
  for (const u of [16, 24, 36, 47, 60, 74, 88]) { const v = u > 53 ? 12 : 19, y = landHeight(u, v); s.box(u - 0.5, u + 0.5, v - 0.5, v + 0.5, y - 0.8, y + 0.9, DEEP, DARK); }

  // East part of the front: nearly blind, with a frieze of pale bricks.
  many(east, 7.4, 12.4, 2, 0.5, 1.4, 1.5); many(east, 7.4, 12.4, 2, 3.4, 1.4, 1.6); win(east, 3.9, 9, 1.5, 1.6); many(east, 7.4, 12.4, 2, 11.6, 1.4, 1.7);
  s.box(7.6, 11.9, -0.9, 0, 8.2, 10.9, STEEL); s.quad([7.9, -0.93, 8.5], [11.6, -0.93, 8.5], [11.6, -0.93, 10.6], [7.9, -0.93, 10.6], HALL);
  for (const [t, n] of [[2.6, 3], [6.4, 1], [8.6, 1], [11.3, 3]]) for (let i = 0; i < n; i++) win(east, t + (i - (n - 1) / 2) * 0.95, 14.6, 0.62, 0.72, { lights: 1, sill: null });
  for (const y of [13.95, 15.75]) east.face(0.8, 13, y, y + 0.09, PALE_BRICK, 0.03);
  for (let t = 0.8; t < 12.6; t += 1.2) for (const [a, b] of [[12.95, 13.85], [13.85, 12.95]]) { const p = [[t, a], [t + 0.12, a], [t + 1.32, b], [t + 1.2, b]]; east.poly(b > a ? p : p.reverse(), PALE_BRICK, 0.03); }
  // Six close bays
  for (const [y, h] of [[4, 1.6], [6.9, 1.8], [9.8, 1.8], [12.3, 1.35], [14.05, 1]]) many(east, 13.8, 25.8, 6, y, 1.45, h);
  many(east, 13.8, 21.8, 2, 0.4, 2.6, 2.5, { k: HALL, lights: 3, sill: null });
  // Entrance under a glazed bay with a lit awning
  for (const [y, h] of [[12, 1.2], [14.9, 0.8]]) many(east, 26.4, 45.6, 6, y, 1.6, h, pair);
  east.face(26.3, 45.8, -1, 7.1, DARK, 0.06);
  s.box(26.4, 45.7, -2.4, 0, 7.1, 10.3, STEEL); s.box(26.1, 46, -3.1, 0, 10.3, 11, AWNING, RED);
  for (let i = 0; i < 9; i++) { const a = 26.6 + i * 2.12; s.quad([a, -2.44, 7.6], [a + 1.9, -2.44, 7.6], [a + 1.9, -2.44, 10.1], [a, -2.44, 10.1], i % 2 ? BLUE : HALL); }
  s.quad([26.4, -2.44, 7.6], [26.4, -2.44, 10.1], [26.36, -0.1, 10.1], [26.36, -0.1, 7.6], BLUE);
  many(east, 26.6, 45.6, 8, 4.6, 1.8, 1.7, { sill: null }); many(east, 26.6, 45.6, 6, 0.1, 2.5, 3.4, { k: HALL, frame: STEEL, lights: 2, sill: null });
  s.box(33, 40, -4.6, 0, 3.7, 3.95, STEEL); for (const u of [33.3, 39.7]) s.beam([u, -4.3, 0], [u, -4.3, 3.7], 0.07, 0.07, STEEL, 6);
  for (const u of [34.5, 38.5]) s.lamp(u, -3, 3.6, 0, -1);

  // West of the first gable: rows of paired windows under brick arches.
  const rows = (q, from, to, n) => { for (const y of [0.9, 4, 7, 10.1]) many(q, from, to, n, y, 1.6, 1.6, arched); many(q, from, to, n, 13.5, 2, 0.8, { lights: 3, sill: null }); };
  rows(east, 53.6, 67.2, 4); rows(mid, 0.6, 29, 9); rows(mid, 37, 52.4, 5);
  for (const y of [4, 7, 10.1, 13.2]) { many(west, 1, 8, 2, y, 1.5, 1.6, arched); many(west, 19.5, 39, 6, y, 1.5, 1.6, arched); }
  for (const y of [7, 10.1, 13.2]) { many(back, 1, 19.5, 5, y, 1.6, 1.5, arched); many(back2, 1, 27, 7, y, 1.6, 1.5, arched); many(tail, 1, 17.6, 4, y, 1.6, 1.5, arched); many(inner, 1, 20, 5, y, 1.6, 1.5, arched); many(yard, 1, 51, 14, y, 1.5, 1.5, arched); }
  for (const y of [1.2, 4.3, 7.3, 10.3, 13.3]) many(end, 1, 30.5, 9, y, 0.85, 1.55, arched);
  for (const q of w) { q.face(0, q.l, -1.2, 0.35, STONE, 0.07); q.face(0, q.l, TOP - 0.5, TOP - 0.32, ARCH, 0.05); }
  gable(s, 46, 53.2, -0.5, 10.5); gable(s, 97.2, 104.2, -5.3, 15.3); // back to the ridge

  // Terrace with glazed verandas under orange awnings, on a wall of rough stone
  s.prism([[104.6, -6.5], [121.5, -6.5], [121.5, -4.8], [104.6, -4.8]], -1.2, 3.2, STONE, TAR);
  for (const [a, b] of [[104.8, 111.8], [112.6, 121.2]]) {
    for (let u = a; u < b - 0.5; u += (b - a) / 5) s.quad([u + 0.05, -6.2, 3.3], [u + (b - a) / 5 - 0.05, -6.2, 3.3], [u + (b - a) / 5 - 0.05, -6.2, 5.6], [u + 0.05, -6.2, 5.6], HALL);
    s.quad([a, -7, 5.5], [b, -7, 5.5], [b, -4.9, 6.7], [a, -4.9, 6.7], AWNING, true);
    for (let i = 0; i <= 5; i++) { const u = a + (i * (b - a)) / 5; s.beam([u, -6.22, 3.2], [u, -6.22, 5.7], 0.06, 0.06, STEEL, 4); }
  }
  s.railing([[104.7, -6.4], [121.4, -6.4]], 3.2, 1, STEEL, 2.8, true);
  for (const u of [107, 112, 117]) s.quad([u - 0.6, -6.56, 0], [u + 0.6, -6.56, 0], [u + 0.6, -6.56, 2.3], [u - 0.6, -6.56, 2.3], WOOD);
  // Lamps half-way up
  for (const [u, v] of [[5, 0], [17, 0], [29, 0], [58, 0], [72, -4.9], [82, -4.9], [92, -4.9], [111, -4.9]]) { s.box(u - 0.2, u + 0.2, v - 0.8, v, 16.05, 16.2, STEEL); s.lamp(u, v - 0.8, 16, 0, -1, true); }

  // Low red house against the west end
  const q = walls(s, [[120.6, 3.3], [134.3, 3.3], [134.3, 13.6], [120.6, 13.6]], 1, [[3.3, 6.4, 13.6, 6.4]], { wall: BRICK, roof: RED });
  roof(s, [120.6, 134.3, 3.3, 13.6], 8.4, 6.4, 9.2, {});
  many(q[0], 0.8, 13, 4, 3.6, 1.3, 1.5, arched); many(q[0], 0.8, 13, 4, 0.8, 1.3, 1.5, arched); many(q[1], 0.8, 9.5, 3, 3.6, 1.2, 1.5, arched);
  // Two low annexes with dark roofs in the yard behind
  s.at(0, 0, 0);
  for (const a of annexes) { const y = ground(-3503, -1889) + 4.3; s.prism(a.ring, -1.2, y, BRICK, UMBER); s.windows(a.ring, y - 2.4, y - 1, PANE, { step: 3, gap: 1.6, out: 0.06, inset: 0.8 }); s.windows(a.ring, y - 0.4, y + 0.02, STEEL, { step: 99, gap: 0, out: 0.1 }); }
  return [ring, ...annexes.map((a) => a.ring), ...[VERANDA, [[97.4, 0], [97.4, -5.3], [104.2, -5.3], [104.2, 0]]].map((r) => world(r, E0, N0, TURN))];
}

// ---- Its neighbours ----------------------------------------------------------------------------------------------------------------

/** Tower of flats from the 2000s: brick, a steep roof with the ridge east to west, tall bands of dark glazing and balconies at the corners. */
function tower(s, ring) {
  if (!ring) return;
  paint(s);
  const A = rad(5), c = [-3475.6, -1896.6], p = local(s, ring, ...c, A), u = p.map((q) => q[0]), v = p.map((q) => q[1]), [u0, u1, v0, v1] = [Math.min(...u), Math.max(...u), Math.min(...v), Math.max(...v)];
  const EAVES = 28.6, H = 2.86, box = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]], w = walls(s, box, 1, [[v0, EAVES, v1, EAVES]], { wall: BRICK, roof: SLATE });
  roof(s, [u0, u1, v0, v1], (v0 + v1) / 2, EAVES, 37, { k: UMBER, seam: DEEP, over: 0.15 });
  const [south, east, north, west] = w;
  for (const q of [south, north]) for (const [a, b] of [[2.2, 7.6], [q.l - 7.8, q.l - 2.4]]) for (let i = 0; i < 9; i++) {
    const y = 2.6 + i * H; q.face(a, b, y, y + H - 0.25, STEEL, 0.06); for (let j = 0; j < 3; j++) { const d = (b - a) / 3; q.face(a + j * d + 0.07, a + (j + 1) * d - 0.07, y + 0.12, y + H - 0.4, BLUE, 0.1); }
  }
  for (const q of [east, west]) for (let i = 0; i < 9; i++) { const y = 2.6 + i * H; many(q, q.l * 0.4, q.l * 0.6, 1, y + 0.4, 1.8, 1.7, { sill: null }); for (const t of [3.4, q.l - 3.4]) win(q, t, y + 0.1, 2.6, 2.2, { k: BLUE, sill: null }); }
  // Balconies: slabs with a glass front, two on each side of the narrow ends
  const mid = (v0 + v1) / 2;
  for (const d of [-1, 1]) for (const e of [-1, 1]) for (let i = 1; i < 9; i++) {
    const x = d < 0 ? u0 : u1, y = 2.4 + i * H, a = Math.min(x, x + d * 1.7), b = Math.max(x, x + d * 1.7), m = mid + e * ((v1 - v0) / 2 - 3.4);
    s.box(a, b, m - 2, m + 2, y - 0.18, y, STEEL); s.railing([[x, m - 2], [x + d * 1.65, m - 2], [x + d * 1.65, m + 2], [x, m + 2]], y, 1.05, STEEL, 2, true);
  }
  // One broad glazed dormer through each of the two slopes, west of the middle (aerial photo of 2025)
  for (const [d, y0] of [[-1, v0], [1, v1]]) { const x = -1.8, f = y0 - d * 0.4, a = Math.min(f, f - d * 6), b = Math.max(f, f - d * 6); s.box(x - 3.25, x + 3.25, a, b, EAVES - 0.4, EAVES + 5.2, BRICK, UMBER); for (const y of [EAVES, EAVES + 2.6]) for (let j = 0; j < 4; j++) { const l = x - 3.18 + j * 1.62, r = l + 1.5, o = f + d * 0.05; if (d < 0) s.quad([l, o, y], [r, o, y], [r, o, y + 2.3], [l, o, y + 2.3], BLUE); else s.quad([r, o, y], [l, o, y], [l, o, y + 2.3], [r, o, y + 2.3], BLUE); } }
  return [ring];
}

/** The house in front of the brewery: three floors of brick under a tall faceted copper roof with a deck on top. */
function copperRoof(s, ring) {
  if (!ring) return;
  paint(s);
  const A = Math.atan2(-14.9, 3.8), c = [-3545.8, -1838], p = local(s, ring, ...c, A), R = 7.75;
  const w = walls(s, p, 1, [[-9, 9.2, 9, 9.2]], { wall: BRICK, roof: COPPER });
  const cut = (r, x) => [[-r + x, -r], [r - x, -r], [r, -r + x], [r, r - x], [r - x, r], [-r + x, r], [-r, r - x], [-r, -r + x]];
  s.loft([[cut(R + 0.35, 0.02), 9], [cut(R - 1.7, 1.4), 12.9], [cut(R - 3.6, 1.7), 15.3], [cut(2.3, 1), 17.7]], COPPER, COPPER_SEAM);
  const at = (d, a, b, y) => { const q = [[a, -b], [b, a], [-a, b], [-b, -a]][d]; return [...q, y]; };
  for (let d = 0; d < 4; d++) {
    for (let x = -6; x <= 6; x += 1.5) s.quad(at(d, x - 0.04, R + 0.4, 9.05), at(d, x + 0.04, R + 0.4, 9.05), at(d, x * 0.8 + 0.04, R - 1.64, 12.95), at(d, x * 0.8 - 0.04, R - 1.64, 12.95), COPPER_SEAM);
    // Dormers: three in the steep part, one tall one above
    for (const [x, wide, y0, y1, out] of [[-4.2, 0.62, 9.7, 11.5, R - 0.2], [0, 0.9, 9.4, 11.8, R - 0.1], [4.2, 0.62, 9.7, 11.5, R - 0.2], [0, 0.95, 12.6, 14.5, R - 1.9]]) {
      const q = (a, b, y) => at(d, a, b, y), i = out - 2.4;
      s.quad(q(x - wide, out, y0), q(x + wide, out, y0), q(x + wide, out, y1), q(x - wide, out, y1), COPPER_SEAM); s.quad(q(x - wide + 0.12, out + 0.04, y0 + 0.12), q(x + wide - 0.12, out + 0.04, y0 + 0.12), q(x + wide - 0.12, out + 0.04, y1 - 0.12), q(x - wide + 0.12, out + 0.04, y1 - 0.12), PANE);
      s.quad(q(x - wide, out, y1), q(x + wide, out, y1), q(x + wide, i, y1 + 0.25), q(x - wide, i, y1 + 0.25), COPPER); s.quad(q(x + wide, out, y0), q(x + wide, i, y0), q(x + wide, i, y1), q(x + wide, out, y1), COPPER, true); s.quad(q(x - wide, out, y0), q(x - wide, i, y0), q(x - wide, i, y1), q(x - wide, out, y1), COPPER, true);
    }
  }
  s.railing(cut(2.3, 1), 17.7, 1.1, STEEL, 1.4); s.beam([0, 0, 17.7], [0, 0, 21], 0.06, 0.03, STEEL, 5);
  for (const q of w) { if (q.l < 5) continue; for (const y of [3.7, 6.6]) many(q, 0.8, q.l - 0.8, 4, y, 1.5, 1.4, { sill: null }); many(q, 0.8, q.l - 0.8, 4, 0.7, 1.7, 1.8, { k: HALL, sill: null }); q.face(q.l / 2 - 0.55, q.l / 2 + 0.55, 0.1, 8.6, STEEL, 0.05); for (const y of [0.2, 3.1, 6]) q.face(q.l / 2 - 0.42, q.l / 2 + 0.42, y, y + 2.5, HALL, 0.09); q.face(0, q.l, -1.2, 0.3, STONE, 0.06); }
  return [ring];
}

/** Office with a glazed gable towards the river. */
function glassGable(s, ring) {
  if (!ring) return;
  paint(s);
  const A = Math.atan2(14.7, -14.6), c = [-3461.9, -1837], p = local(s, ring, ...c, A), u = p.map((q) => q[0]), v = p.map((q) => q[1]), [u0, u1, v0, v1] = [Math.min(...u), Math.max(...u), Math.min(...v), Math.max(...v)];
  const EAVES = 11.4, RIDGE = 16.2, mid = (v0 + v1) / 2, w = walls(s, [[u0, v0], [u1, v0], [u1, v1], [u0, v1]], 1, [[v0, EAVES, v1, EAVES]], { wall: STEEL, roof: SLATE });
  roof(s, [u0, u1, v0, v1], mid, EAVES, RIDGE, { k: SLATE, seam: DARK, wall: STEEL, over: 0.35 });
  for (const q of w) for (let i = 0; i < 4; i++) row(q, 0.35 + i * 2.85, 2.75 + i * 2.85, 1.55, 0.12, OFFICE, 0.25, q.l - 0.25);
  const front = w[1], half = front.l / 2, top = (t) => EAVES + (1 - Math.abs(t - half) / half) * (RIDGE - EAVES) - 0.35;
  for (const q of [w[1], w[3]]) for (let i = 0; i < 8; i++) { const a = 0.5 + (i * (q.l - 1)) / 8 + 0.06, b = 0.5 + ((i + 1) * (q.l - 1)) / 8 - 0.06; if (top(a) < 11.6 || top(b) < 11.6) continue; q.poly([[a, 11.55], [b, 11.55], [b, top(b)], [a, top(a)]], OFFICE, 0.13); }
  for (const y of [3.05, 5.9]) { const [a, b] = [front.at(2, y, 1.4), front.at(front.l - 2, y, 1.4)]; s.box(a[0] - 1.35, a[0], Math.min(a[1], b[1]), Math.max(a[1], b[1]), y - 0.15, y, STEEL); s.railing([a.slice(0, 2), b.slice(0, 2)], y, 1, STEEL, 2.4, true); }
  return [ring];
}

/** The old pale wooden house by the water, now a café: tiled roof, white window frames. */
function paleHouse(s, ring) {
  if (!ring) return;
  paint(s);
  const A = Math.atan2(7.5, 20.8), c = [-3620.7, -1884], p = local(s, ring, ...c, A), u = p.map((q) => q[0]), v = p.map((q) => q[1]), [u0, u1, v0, v1] = [Math.min(...u), Math.max(...u), Math.min(...v), Math.max(...v)];
  const EAVES = 6.2, RIDGE = 10.4, white = { frame: TRIM, sill: TRIM }, w = walls(s, [[u0, v0], [u1, v0], [u1, v1], [u0, v1]], 1, [[v0, EAVES - 0.3, (v0 + v1) / 2, RIDGE - 0.3], [(v0 + v1) / 2, RIDGE - 0.3, v1, EAVES - 0.3]], { wall: CREAM, roof: TILE });
  roof(s, [u0, u1, v0, v1], (v0 + v1) / 2, EAVES, RIDGE, { k: TILE, seam: DEEP, wall: CREAM, step: 0, over: 0.5 });
  for (const q of w) {
    q.face(0, q.l, -1.2, 0.6, STONE, 0.07); q.face(0, q.l, 3.2, 3.36, TRIM, 0.06); for (const t of [0, q.l - 0.2]) q.face(t, t + 0.2, 0.6, EAVES - 0.3, TRIM, 0.06);
    const n = q.l > 15 ? 8 : 3; many(q, 0.7, q.l - 0.7, n, 1.2, 1.1, 1.5, white); many(q, 0.7, q.l - 0.7, n, 4, 1.1, 1.4, white);
    if (n === 3) many(q, q.l / 2 - 1.2, q.l / 2 + 1.2, 2, 7.2, 0.8, 1.2, white);
    else { q.face(q.l / 2 - 0.65, q.l / 2 + 0.65, 0.4, 2.8, TRIM, 0.12); q.face(q.l / 2 - 0.5, q.l / 2 + 0.5, 0.5, 2.7, WOOD, 0.14); }
  }
  for (const x of [-5, 6]) s.box(x - 0.45, x + 0.45, -0.4, 0.5, RIDGE - 0.8, RIDGE + 1.1, DEEP, DARK);
  return [ring];
}

export const KLIPPAN_QUAY = [
  { name: 'Klippan, brewery', e: -3530, n: -1870, build: brewery, extra: [[-3505, -1888], [-3503, -1894]] },
  { name: 'Klippan, tower', e: -3476, n: -1897, build: tower },
  { name: 'Klippan, copper roof', e: -3546, n: -1838, build: copperRoof },
  { name: 'Klippan, glass gable', e: -3462, n: -1837, build: glassGable },
  { name: 'Klippan, pale house', e: -3621, n: -1884, build: paleHouse },
];
