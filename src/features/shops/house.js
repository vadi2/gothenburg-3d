// Shops in old houses: Haga, Majorna, Annedal. The house keeps its wall, and each window and door the shop uses gets
// a frame, glass and perhaps an awning of its own, right in front of the one that src/buildings/ draws there.
import { balconySides, lookSides, pairBays } from '../../buildings/attached.js';
import { classify, chance, storeys } from '../../buildings/classify.js';
import { doorBay } from '../../buildings/openings.js';
import { inside, orient, signedArea, toSegment } from '../../buildings/shapes.js';
import { LOOKS } from '../../buildings/suburbs.js';
import { AVENYN, AVENYN_WIDTH, footAt, SEEN } from '../../buildings/colours.js';
import { bayWarp, doorsOnWall, EVEN, yields } from '../../buildings/mapped-doors.js';
import { BAY, baysOf, LAMELLA, LANDSHOVDING, MODERN, STONE, tightBay, WOOD } from '../../buildings/styles.js';
import { SIGN_ASPECT, STRIPES } from './atlas.js';
import { letterGlass } from './lettering.js';
import { roomNumber } from './rooms.js';

const LOW = 14, KEPT = 0.55;                     // metres; of the taller stone houses this share keeps its wall too, for the rest see claddingOf
const CLAD = 0.7, CLADDING = ['#d3ccbe', '#a6a7a6', '#b79a89', '#c4b8a3', '#858482', '#b9b7b2']; // pale limestone, grey and red granite
const INNER = 1500; // metres from the middle: further out every shop in a post-war block has its own front
const TIMBER = ['#26332c', '#2b2d30', '#43231f', '#d2cab8'], PANELS = ['#43484c', '#6f7270', '#b3b0a7', '#665f57']; // painted panels in old houses, metal and pale stone sheets in new ones
const TRIM = ['#d8d2c3', '#cfc6b2', '#4a3b2f', '#2f4438', '#5a2a27', '#33383a', '#6d5a43', '#dedbd2'];
const CAP = 0.075; // m: how high the cap over a window is
export const CANVAS = ['#24382d', '#4f1f22', '#1f2022', '#5a5347', '#2b3440']; // plain awnings, faded dark cloth
// Fronts of upright boards with battens, and the paint of their frames.
const BOARDED = [['#938c85', '#5e2622'], ['#938c85', '#5e2622'], ['#6d7a72', '#d8d2c3'], ['#7c8a93', '#dedbd2'], ['#4f5a50', '#cfc6b2']];
const CLOTH = 1, BOARDS = 2, METAL = 4, SOCKLE = 5, STEP = 6, PAINT = 7; // surfaces, as in shops.js

/** The height of the ground floor of house `b` on a street between `lo` and `hi`, as in extrude.js. */
export const floorOf = (b, lo, hi) => b.exact ? b.floor : Math.max(lo + (hi - lo < 2 ? hi - lo : Math.min(Math.max(2, (hi - lo) * 0.6), 5)), b.floor ?? -Infinity);

/** The kind of house that stands there, as extrude.js decides it: after a photo, or from its size and place. */
function styleOf(b, rings) {
  const [x, y] = rings[0], h = b.h / 10;
  const seen = SEEN.find(({ at }) => Math.abs(at[0] - x) < 120 && Math.abs(at[1] - y) < 120 && inside(rings[0], ...at));
  if (seen) return seen.style;
  const style = classify(b, h, rings.reduce((a, r) => a + signedArea(r), 0), Math.hypot(x, y));
  const rebuilt = style === STONE && h > 9 && !b.fc && !LOOKS[b.look] && (chance(b) * 131) % 1 < 0.3 && toSegment(x, y, ...AVENYN) < AVENYN_WIDTH;
  return rebuilt ? LAMELLA : style;
}

/**
 * Where a post-war block has its stacks of balconies, as extrude.js hangs them: [x, z, metres to either side]. It may count in more than is
 * drawn (over the door of a stairwell, on a wall against a neighbour, at a house near the limits of three and twelve floors), never less.
 * What else a look draws along with a wall is measured there: src/buildings/overhangs.js.
 */
export function balconiesOf(b) {
  const rings = b.r.map((r, i) => orient(r, i === 0)), r = rings[0], j = chance(b), look = LOOKS[b.look];
  let rows; // [its options, the walls it hangs on], for every entry of a list
  if (look?.balcony) rows = [look.balcony].flat().map((own) => [own, lookSides(r, own).sides]);
  else {
    if (b.mh || look?.plain || (j * 977) % 1 >= 0.72 || styleOf(b, rings) !== LAMELLA) return [];
    const above = look?.set?.[0] ?? 0, floors = storeys(b, b.h / 10 - above, LAMELLA, look, above);
    if (floors < 3 || floors > 13) return [];
    rows = [[null, balconySides(r).sides]];
  }
  const out = [], spare = b.doors?.length ? 1.7 : 0; // m: beside a door that a map has, windows and balconies move by up to half a bay
  for (const [own, sides] of rows) {
    const every = own?.every ?? (j < 0.5 ? 3 : 4), from = own?.from ?? 1;
    for (const i of sides) {
      const k = (i + 2) % r.length, dx = r[k] - r[i], dy = r[k + 1] - r[i + 1], L = Math.hypot(dx, dy), bays = baysOf(L, BAY[LAMELLA]), bw = L / bays;
      const only = own?.at?.map((p) => Math.floor(p * bays)) ?? (own?.pairs && pairBays(L, bays, own.pairs)), end = Math.max(2, from ? bays - 1 : bays);
      for (let q = from; q < end; q += every) if (!only || only.includes(q)) out.push([r[i] + dx * (q + 0.5) / bays, -r[i + 1] - dy * (q + 0.5) / bays, (own?.wide ? bw * 0.5 : Math.min(1.45, bw * 0.46)) + 0.1 + spare]);
    }
  }
  return out;
}

/**
 * The window grid of an old house, or null for any other building.
 * `wall(ax, az, bx, bz)` takes a wall as the outline lists it and gives { bays, bw, door }: the door's bay counted from a, or -1.
 */
export function houseOf(ctx, b) {
  const h = b.h / 10;
  if (b.mh) return null;
  const rings = b.r.map((r, i) => orient(r, i === 0)), f = rings[0], style = styleOf(b, rings);
  if (style !== LANDSHOVDING && style !== STONE && style !== WOOD) return null;
  const own = LOOKS[b.look], arched = style === STONE && !!footAt(f[0], f[1]) && !(own && !(own.seed > 127)); // a look decides its own ground floor
  if (h > LOW && !arched && (style !== STONE || (chance(b) * 7.31) % 1 > KEPT)) return null; // one roll for the whole house: its shops look alike
  let base = -Infinity, lo = Infinity;
  for (let i = 0; i < f.length; i += 2) { const y = ctx.heightAt(f[i], -f[i + 1]); base = Math.max(base, y); lo = Math.min(lo, y); }
  if (base - lo >= 2 && !arched) return null; // from here on the ground floor lies below the highest corner
  base = floorOf(b, lo, base);
  const j = chance(b), ccw = signedArea(b.r[0]) > 0; // extrude.js walks every wall counter-clockwise
  return {
    base, stone: style === STONE, arched, wood: style === WOOD,
    wall(ax, az, bx, bz) {
      const L = Math.hypot(bx - ax, bz - az), bays = baysOf(L, BAY[style]);
      if (!bays) return null;
      const soil = (b) => { const m = ((ccw ? b : bays - 1 - b) + 0.5) / bays; return ctx.heightAt(ax + (bx - ax) * m, az + (bz - az) * m) - base; };
      const d = doorBay(bays, soil, (j * 131 + L * 0.37) % 1);
      return { bays, bw: L / bays, door: d < 0 || ccw ? d : bays - 1 - d };
    },
  };
}

/**
 * The ground floor of a town house or office block that has no bays to fit its shops in: { color, kind, top, canopy, cloth }, the same
 * for every shop in the house. `top` is a level height, just above the windows drawn on the wall; `cloth`: its
 * awnings, one of CANVAS or the stripes after them, or -1. Null: each shop has a front of its own.
 */
export function claddingOf(ctx, b) {
  if (b.mh) return null;
  const rings = b.r.map((r, i) => orient(r, i === 0)), f = rings[0], style = styleOf(b, rings);
  if (style !== STONE && style !== MODERN && (style !== LAMELLA || Math.hypot(f[0], f[1]) > INNER)) return null;
  let hi = -Infinity, lo = Infinity;
  for (let i = 0; i < f.length; i += 2) { const y = ctx.heightAt(f[i], -f[i + 1]); hi = Math.max(hi, y); lo = Math.min(lo, y); }
  const base = floorOf(b, lo, hi);
  const roll = (chance(b) * 13.7) % 1, one = (list, r) => list[Math.min(list.length - 1, Math.floor(r * list.length))];
  const cloth = (roll * 91.7) % 1 < (style === STONE ? 0.65 : 0.4) ? Math.floor(((roll * 37.1) % 1) * (CANVAS.length + 1)) : -1;
  if (style !== STONE) return { color: one(PANELS, roll), kind: 'metal', top: base + 3.45, canopy: (roll * 17.3) % 1 < 0.45, cloth };
  return roll < CLAD ? { color: one(CLADDING, roll / CLAD), kind: 'stone', top: base + 3.75, canopy: false, cloth }
    : { color: one(TIMBER, (roll - CLAD) / (1 - CLAD)), kind: 'timber', top: base + 3.75, canopy: false, cloth };
}

/** About how far apart the windows on the walls of a house are, or 0 for offices and halls without a grid; extrude.js fits a whole number of them to each wall. */
export function bayOf(b) {
  const look = LOOKS[b.look];
  return look?.tight ? tightBay(look.seed) : BAY[styleOf(b, b.r.map((r, i) => orient(r, i === 0)))] ?? 0;
}

/**
 * Where the windows of a wall of flats from (ax, az) along (dx, dz) are, which stand aside for the doors on the map: from a part of `len` in even bays to
 * metres along the wall. As extrude.js places them, but for the few doors that something stands before, and offices, whose windows count as even here.
 */
export function windowsOf(ctx, b) {
  const even = (ax, az, dx, dz, len) => (s) => s * len;
  if (!b.doors || !yields(styleOf(b, b.r.map((r, i) => orient(r, i === 0))), LOOKS[b.look]) || bayOf(b) !== BAY[LAMELLA]) return even;
  const back = signedArea(b.r[0]) < 0; // extrude.js goes round the house the other way, and two doors in reverse order may end up elsewhere
  return (ax, az, dx, dz, len) => {
    const way = back ? { ax: ax + dx, ay: -az - dz, dx: -dx, dy: dz } : { ax, ay: -az, dx, dy: -dz };
    const doors = doorsOnWall(b.doors, { ...way, L: len, bays: baysOf(len, BAY[LAMELLA]), reach: 0, base: 0, eaves: Infinity, floors: 1, heightAt: ctx.heightAt, clear: () => true, exact: true });
    const { place } = doors.length ? bayWarp(doors) : EVEN;
    return back ? (s) => (1 - place(1 - s)) * len : (s) => place(s) * len;
  };
}

/** How high above its floor such a front ends: on a level between two rows of windows of the house, which lie `ROW` apart, or up to a metre above it. */
export function crownOf(s) {
  const LEAST = 3.46, ROW = 3.2; // room for the window and the name
  let up = s.clad.top - s.y;
  up += ROW * Math.ceil((LEAST - 1 - up) / ROW);
  return Math.min(up < LEAST ? up + 1 : up, Math.max(LEAST, s.head - 0.15));
}

/**
 * How far the ground floor of a post-war house lies above y = 0, or null for any other house. A shop there has its window in the wall
 * itself, in thin metal, and no joinery that stands out from it.
 */
export function flushFloor(ctx, b) {
  const rings = b.r.map((r, i) => orient(r, i === 0)), style = styleOf(b, rings), f = rings[0];
  if (style !== LAMELLA && style !== MODERN) return null;
  let hi = -Infinity, lo = Infinity;
  for (let i = 0; i < f.length; i += 2) { const y = ctx.heightAt(f[i], -f[i + 1]); hi = Math.max(hi, y); lo = Math.min(lo, y); }
  return floorOf(b, lo, hi);
}

/** Awning over one window: cloth that sags a little, and a valance. `striped` or one dark colour. */
export function awning(t, atlas, c, hw, top, look, rolled, shuts) {
  const striped = look >= CANVAS.length, k = striped ? STRIPES.length - 1 : 0, uv = striped ? atlas.stripes[k] : t.white, cloth = striped ? '#ffffff' : CANVAS[look];
  const a = c - hw, b = c + hw, out = 0.95, yt = top + 0.06, yb = top - 0.36, yv = yb - 0.17;
  if (rolled) {
    t.k = CLOTH; t.box(a, b, yt - 0.1, yt + 0.03, 0.06, 0.2, striped ? '#8b8a86' : cloth);
    t.k = METAL; t.box(a - 0.03, b + 0.03, yt + 0.03, yt + 0.05, 0, 0.22, '#5a5d5e');
    t.k = 0; return;
  }
  t.k = CLOTH; t.t = shuts;
  const u1 = striped ? uv[0] + (uv[2] - uv[0]) * 0.5 : uv[2], half = (uv[1] + uv[3]) / 2, mid = [(yb + yt) / 2 - 0.035, (out + 0.1) / 2];
  for (const [y0, d0, y1, d1, v0, v1] of [[yb, out, ...mid, uv[1], half], [...mid, yt, 0.1, half, uv[3]]]) {
    t.coarse = true;
    t.quad([[a, y0, d0], [b, y0, d0], [b, y1, d1], [a, y1, d1]], cloth, [uv[0], v0, u1, v1]);
    t.coarse = false;
    t.quad([[b, y0 - 0.01, d0], [a, y0 - 0.01, d0], [a, y1 - 0.01, d1], [b, y1 - 0.01, d1]], striped ? '#a8a8a8' : cloth, [u1, v0, uv[0], v1]);
  }
  for (let i = 0; i < 4; i++) {
    const p = a + (hw * i) / 2, q = p + hw / 2, col = striped ? (i % 2 ? '#ddd6c6' : STRIPES[k]) : cloth;
    t.quad([[p, yv, out], [q, yv, out], [q, yb, out], [p, yb, out]], col);
    t.quad([[q, yv, out - 0.01], [p, yv, out - 0.01], [p, yb, out - 0.01], [q, yb, out - 0.01]], col);
  }
  t.k = METAL;
  for (const u of [a + 0.05, b - 0.05]) t.box(u - 0.012, u + 0.012, yb - 0.03, yb - 0.006, 0.1, out, '#4d5051');
  t.k = 0; t.t = 0;
}

/** A shop in a landmark model, which has its own windows, lit rooms and doors: only awnings over the windows, and the name over the door. Returns where the hanging sign may begin. */
export function modelFront(t, s, { atlas, T, late, night, shuts, h }) {
  const { head, axes, name } = s.house.model, top = head - s.y, look = Math.floor(h('s') * (CANVAS.length + 2)), rolled = h('ro') < 0.35, hw = s.w / 2;
  if (h('a') < T.awning) for (const u of axes) awning(t, atlas, u, 0.78, top, look, rolled, shuts);
  const sw = Math.min(hw - 0.1, Math.max(1.1, Math.min(1.9, 0.17 * s.w))), sh = sw / SIGN_ASPECT, y = top + (name?.up ?? 0.16 + sh);
  if (y + sh < s.head) nameBoard(t, s, atlas, T, Math.max(sw - hw, Math.min(hw - sw, name?.u ?? s.house.door)), y, sw, sw + 0.03, name?.out ?? 0.095, late, night);
  return top + (axes.length ? 0.3 : 0.45); // over the awnings of a model that has its own
}

/** What is left of a sign from afar, `sw` and `sh` to each side of (`c`, `y`), `out` from the wall: the name from the sheet, and its colour all round it. */
export function signFace(t, s, atlas, T, c, y, sw, sh, out, glow) {
  const pieces = atlas.signs[s.type][s.nameIdx], half = sw * pieces.reduce((sum, p) => sum + p.part, 0);
  const piece = (a, b, lo, hi, ...look) => t.quad([[c + a, y + lo, out], [c + b, y + lo, out], [c + b, y + hi, out], [c + a, y + hi, out]], ...look);
  t.coarse = true;
  const board = (a, b, lo, hi) => piece(a, b, lo, hi, T.bg, atlas.white, glow);
  let u = -half;
  for (const { uv, part, band: [foot, top] } of pieces) {
    const from = u; u += 2 * sw * part;
    piece(from, u, foot * sh, top * sh, '#ffffff', uv, glow);
    board(from, u, -sh, foot * sh); board(from, u, top * sh, sh);
  }
  board(-sw, -half, -sh, sh); board(half, sw, -sh, sh);
  t.coarse = false;
}

/** The name on a board as wide as `wide` to each side of `c`, at the height `y`, `out` from the wall; the lettering is `sw` wide to each side. */
function nameBoard(t, s, atlas, T, c, y, sw, wide, out, late, night) {
  const sh = sw / SIGN_ASPECT;
  t.k = PAINT;
  t.box(c - wide, c + wide, y - sh - 0.02, y + sh + 0.02, 0, out, T.bg, false, late);
  signFace(t, s, atlas, T, c, y, sw, sh, out + 0.005, night || late);
  t.k = 0;
}

/** Everything on the wall. `o`: { atlas, T, light, late, night, group, shuts, h, letters }. */
export function houseFront(t, panes, s, o) {
  const { atlas, T, light, late, night, group, shuts, h, letters } = o, { n, bw, door, rise, stone, arched, wood } = s.house, f = atlas.fronts[s.look];
  const pick = (list, k) => list[Math.floor(h(k) * list.length) % list.length];
  const plain = door >= n / 2, hw = s.w / 2, tall = stone ? 3.3 : 2.8, glow = night || 0.8 * late, room = roomNumber(s, !plain, group);
  // Boards, also over the brick ground floor of a landshövdingehus, where there is room for their cornice (3.45 m).
  const boards = !stone && s.head > rise + 3.45 && h('bo') < 0.2 ? pick(BOARDED, 'bc') : null;
  const trim = boards ? boards[1] : pick(TRIM, 'f'), dark = '#' + t.c.set(trim).multiplyScalar(0.72).getHexString(), leaf = h('dl') < 0.5 ? trim : pick(TRIM.slice(2, 7), 'dc');
  const before = (plain ? door : n - 1 - door) * bw + (s.w - n * bw) / 2; // metres along the drawing to the bay with the door, where nothing stands behind the glass
  panes.door = [before, before + bw];
  const U = (u) => { const q = Math.min(1, Math.max(0, (u + hw) / s.w)); return plain ? f[0] + (f[2] - f[0]) * q : f[2] + (f[0] - f[2]) * q; };
  const V = (y) => f[1] + (f[3] - f[1]) * y / tall;
  /** A pane from u0 to u1, or one that is narrower at the top, u2 to u3. */
  const glass = (u0, u1, y0, y1, u2 = u0, u3 = u1) => panes.quad([[u0, rise + y0, 0.03], [u1, rise + y0, 0.03], [u3, rise + y1, 0.03], [u2, rise + y1, 0.03]], light, [U(u0), V(y0), U(u1), V(y0), U(u3), V(y1), U(u2), V(y1)], glow, room);
  const bar = (u0, u1, y0, y1, d, color) => t.bar(u0, u1, rise + y0, rise + y1, 0.03, d, color);
  // The openings cover the ones drawn on the wall: narrow in wooden houses, wide and high in stone ones.
  const half = stone ? 0.92 : h('ww') < 0.5 ? 0.62 : 0.74, sill = stone ? 0.62 : 0.66, head = stone ? 3.1 : 2.58, w = 0.1, cx = (i) => (i - (n - 1) / 2) * bw;
  // Under a round arch, drawn on the wall 0.85 m wide to each side of a middle at 2.15 m (fHole in facade-shader.js), glass and frame follow the curve.
  const SPRING = 2.15, R = 0.87, ARC = 8, arch = (c) => {
    const on = (k, r, d) => { const a = Math.PI * (1 - k / ARC); return [c + Math.cos(a) * r, rise + SPRING + Math.sin(a) * r, d]; };
    for (let k = 0; k < ARC / 2; k++) { const [a, y0] = on(k, R), [b, y1] = on(k + 1, R); glass(a, 2 * c - a, y0 - rise, y1 - rise, b, 2 * c - b); }
    for (let k = 0; k < ARC; k++) {
      t.coarse = true; t.quad([on(k, R, 0.09), on(k + 1, R, 0.09), on(k + 1, R + w, 0.09), on(k, R + w, 0.09)], trim); t.coarse = false;
      t.quad([on(k, R, 0.03), on(k + 1, R, 0.03), on(k + 1, R, 0.09), on(k, R, 0.09)], trim);
      t.quad([on(k, R + w, 0.09), on(k + 1, R + w, 0.09), on(k + 1, R + w, 0), on(k, R + w, 0)], trim);
    }
  };
  const awn = h('a') < T.awning, look = Math.floor(h('s') * (CANVAS.length + 2)), rolled = h('ro') < 0.35, cross = h('mu') < 0.6;
  const capped = wood || boards, edge = (i) => (i === door ? 0.67 : half + w); // edge: from the middle of an opening to the outside of its frame
  // Over windows and doors in a wooden wall: a moulded cap, for the rain.
  const cap = (c, e) => {
    if (!capped) return;
    bar(c - e - 0.03, c + e + 0.03, head + w, head + w + 0.035, 0.13, trim); bar(c - e - 0.07, c + e + 0.07, head + w + 0.035, head + w + CAP, 0.18, trim);
  };
  for (let i = 0; i < n; i++) {
    const c = cx(i);
    t.k = PAINT;
    cap(c, edge(i));
    if (i !== door && arched) {
      glass(c - R, c + R, sill, SPRING); arch(c);
      bar(c - R - w, c - R, sill, SPRING, 0.09, trim); bar(c + R, c + R + w, sill, SPRING, 0.09, trim);
      bar(c - R, c + R, SPRING - 0.03, SPRING + 0.03, 0.065, trim);
      if (cross) bar(c - 0.025, c + 0.025, sill, SPRING + R, 0.065, trim);
      bar(c - R - w - 0.03, c + R + w + 0.03, sill - 0.09, sill, 0.17, '#8f897e');
      if (awn) awning(t, atlas, c, 0.7, rise + SPRING + 0.5, look, rolled, shuts); // inside the arch
      continue;
    }
    if (i !== door) {
      glass(c - half, c + half, sill, head);
      bar(c - half - w, c - half, sill, head + w, 0.09, trim); bar(c + half, c + half + w, sill, head + w, 0.09, trim);
      bar(c - half, c + half, head, head + w, 0.09, trim);
      bar(c - half - w - 0.03, c + half + w + 0.03, sill - 0.09, sill, 0.17, stone ? '#8f897e' : trim);
      if (cross) bar(c - 0.025, c + 0.025, sill, head, 0.065, trim);
      bar(c - half, c + half, head - 0.52, head - 0.47, 0.065, trim);
      if (awn) awning(t, atlas, c, half + w + 0.04, rise + head, look, rolled, shuts);
      continue;
    }
    // The door, with a light over it, and a narrow window on each side where the opening is wide.
    const d = 0.52, side = stone ? half : d;
    glass(c - side, c + side, 0.05, head);
    if (stone) for (const q of [-1, 1]) {
      const p = c + q * d, e = c + q * side, lo = Math.min(p, e), hi = Math.max(p, e);
      bar(lo, hi, 0, 0.72, 0.075, dark);
      t.panel(lo + 0.09, hi - 0.09, rise + 0.14, rise + 0.6, 0.075, dark);
      bar(p - 0.04, p + 0.04, 0, head, 0.09, trim);
    }
    const e = stone ? w : 0.15; // covers the frame drawn on the wall
    bar(c - side - e, c - side, 0, head + w, 0.09, trim); bar(c + side, c + side + e, 0, head + w, 0.09, trim);
    bar(c - side, c + side, head, head + w, 0.09, trim);
    bar(c - side, c + side, 2.12, 2.19, 0.09, trim);
    bar(c - d, c + d, 0, 0.72, 0.06, leaf);
    t.panel(c - d + 0.12, c + d - 0.12, rise + 0.14, rise + 0.6, 0.06, leaf);
    bar(c - d, c - d + 0.1, 0.72, 2.12, 0.06, leaf); bar(c + d - 0.1, c + d, 0.72, 2.12, 0.06, leaf);
    bar(c - d + 0.1, c + d - 0.1, 2.02, 2.12, 0.06, leaf);
    const grip = c + (plain ? -1 : 1) * (d - 0.05);
    t.k = METAL; t.box(grip - 0.009, grip + 0.009, rise + 0.96, rise + 1.16, 0.08, 0.096, '#8c7038', true); t.k = 0;
    const card = (z, uv, g) => t.quad([[c - 0.14, rise + 1.5, z], [c + 0.14, rise + 1.5, z], [c + 0.14, rise + 1.64, z], [c - 0.14, rise + 1.64, z]], '#ffffff', uv, g);
    card(0.05, atlas.cards[0], 0.3);
    if (late < 0) card(0.06, atlas.cards[1], -2);
    // Steps of stone up to a raised floor, down to the pavement in any case.
    t.k = STEP;
    const reach = side + 0.12, steps = Math.max(1, Math.round(rise / 0.17));
    for (let k = steps - 1; k >= 0; k--) { // the lowest first: it hides much of the others
      const y = rise - (rise * k) / steps;
      if (y > 0.05) t.box(c - reach, c + reach, -s.drop - 0.3, y + 0.02, 0, 0.36 + 0.26 * k, '#858279');
    }
    if (h('la') < 0.6) { // a lamp beside the door
      const u = c + (door ? -1 : 1) * bw / 2, y = rise + 2.3;
      s.lamp = [u, y - 0.14];
      t.k = METAL; t.box(u - 0.03, u + 0.03, y - 0.02, y + 0.04, 0, 0.2, '#232323', true); t.box(u - 0.09, u + 0.09, y - 0.06, y - 0.02, 0.09, 0.27, '#232323', true);
      t.k = 0; t.box(u - 0.06, u + 0.06, y - 0.22, y - 0.06, 0.12, 0.24, '#ffdca8', true, 1.1);
    }
  }
  const e = arched ? R : half, windows = Array.from({ length: n }, (_, i) => cx(i)).filter((_, i) => i !== door).map((c) => [c - e, c + e]);
  letterGlass(letters, atlas.letters, s, { h, group, glow, out: 0.035, y0: rise + sill, y1: rise + (arched ? SPRING : head - 0.52), rise, small: true,
    door: { c: cx(door), half: 0.42, handle: plain ? -1 : 1 }, windows, panes: cross ? windows.map(([a, b]) => [a, (a + b) / 2 - 0.025]) : windows });
  // The sign: a small board over the door or in the middle, or one narrow band along the shop.
  const band = h('si') < 0.25, sw = band ? Math.min(1.45, hw - 0.1) : 1.02 + 0.3 * h('sw'), sh = sw / SIGN_ASPECT, y = rise + head + w + (capped ? CAP + 0.05 : 0.07) + sh;
  const c = band || h('sd') < 0.5 ? 0 : Math.max(sw - hw, Math.min(hw - sw, cx(door))), wide = band ? hw : sw + 0.03, out = boards ? 0.095 : 0.05; // clear of the battens
  nameBoard(t, s, atlas, T, c, y, sw, wide, out, late, night);
  if (boards) boardedWall(t, s, boards, Array.from({ length: n }, (_, i) => [cx(i), edge(i), i === door ? 0 : rise + sill - 0.09]), rise + head + w, y + sh + 0.12);
  return y + sh;
}

/** Upright boards with battens round the openings [middle, half the width, where they begin] that end at `head`, over a foot of granite, under a cornice. */
function boardedWall(t, s, [color, trim], openings, head, top) {
  const hw = s.w / 2, foot = s.house.rise + 0.3, shade = '#' + t.c.set(color).multiplyScalar(0.45).getHexString(), wide = (at) => openings.find(([c, e]) => Math.abs(at - c) < e);
  let from = -hw;
  for (const [c, e, sill] of [...openings, [hw + 1, 1, 0]]) {
    t.k = BOARDS; t.bar(from, c - e, foot, head, 0, 0.045, color);
    if (sill) t.bar(c - e, c + e, foot, sill, 0, 0.045, color);
    t.k = SOCKLE; t.bar(from, sill ? c + e : c - e, -s.drop - 0.3, foot, 0, 0.075, '#8a857c');
    from = c + e;
  }
  t.k = BOARDS;
  t.bar(-hw, hw, head, top, 0, 0.045, color);
  for (let i = 1, k = Math.round(s.w / 0.2); i < k; i++) {
    const u = -hw + (s.w * i) / k, over = wide(u), up = (y0, y1) => {
      t.quad([[u - 0.032, y0, 0.05], [u + 0.032, y0, 0.05], [u + 0.032, y1, 0.05], [u - 0.032, y1, 0.05]], shade);
      t.bar(u - 0.02, u + 0.02, y0, y1, 0.045, 0.075, color);
    };
    up(over ? head : foot, top);
    if (over?.[2]) up(foot, over[2]);
  }
  for (const e of [-1, 1]) t.bar(e * hw - 0.06, e * hw + 0.06, foot, top, 0, 0.085, trim);
  t.bar(-hw - 0.1, hw + 0.1, top, top + 0.05, 0, 0.13, trim); t.bar(-hw - 0.15, hw + 0.15, top + 0.05, top + 0.09, 0, 0.2, trim);
  t.k = 0;
}
