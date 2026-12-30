// The four stair towers of Hisingsbron, two on each bank, opened in May 2023: from the footway of the bridge a passage between closed parapets of
// pale concrete leads to a balcony shaped like a triangle, and from there one long stair goes back down below the edge of the bridge. The two on the
// west side have a lift between passage and stair. Outlines from the city's aerial photos of 2023 and 2025 and the map's lines, about 1 m either way; the lift after a photo
// from the quay. The few steps down to the balcony are the map's; how many there are, and what holds the towers up, is made up. No three.js or ctx here.
import { pointInRing } from '../core/geo.js';

const N = [-0.555, -0.832];                              // world x, z: north along the bridge
const WIDE = 2.9, STAIR = 2.2, SHAFT = 2.8, WALL = 0.25; // m: the passage and the stair with their parapets, the lift, a parapet
const PARAPET = 1.15, SLAB = 0.35, ROOF = 3;             // m: a parapet above the floor, a floor's thickness, the lift above the deck
const TREAD = 0.36, SHORT = 0.3, RISE = 0.165, FEW = 3;  // m, m where the stair must get low before the edge of the bridge, m, and how many steps there are down to the balcony
const BEFORE = 20, REST = 2;                             // steps from the balcony to the landing in the stair, m of that landing
const UP = 1.2, STEP = 0.7, FALL = 1, HEAD = 2.1;        // m: what is higher above you is a ceiling; the most a bike goes up, and down, at once; room for a rider
const LAP = -0.4;                                       // m: the floor begins that far inside the edge of the deck, a finger's breadth below it
const DOORSTEP = 0.25, RAMP = 4;                         // m: the lift's floor above the ground, the ramp before it

// at: x, z where the south parapet leaves the edge of the deck. In metres out from there and north along the bridge: `end` of the passage, `tip`: the balcony's corners
// between its south parapet and the stair, `head` of the stair, `lift`: from and to, `path`: where the map's way on the ground ends before the stair,
// `legs`: v, v, u, u of what holds up the balcony, clear of the ways below it.
const TOWERS = [
  { name: 'south-west', at: [107.4, -752.7], side: -1, end: 7.1, tip: [[14.3, 5.2], [9, 7.9]], head: 7, lift: [1.5, 5.7], path: [-8.1, 5.5], legs: [] },
  { name: 'north-west', at: [-28.9, -960.1], side: -1, end: 8.1, tip: [[16.3, 0], [10.2, 7.9]], head: 8.4, lift: [3.6, 7.8], path: [-7.4, 7.5], legs: [] },
  { name: 'north-east', at: [0.4, -982.4], side: 1, end: 5.6, tip: [[9, 1], [7, 5.1]], head: 5.6, tread: SHORT, path: [-7.3, 6.5], legs: [[5.2, 5.6, 0.4, 4.8]] },
  { name: 'south-east', at: [141.9, -776.05], side: 1, end: 7.4, tip: [[8.5, 0], [12.2, 4.6], [8.9, 5.1]], head: 7.4, path: [-7.9, 4.9], legs: [[9.3, 9.7, 1.8, 2.2], [3.8, 4.2, 3.8, 4.2]] },
];
const REACH = 17; // m from `at` within which all of a tower lies

/** Is this a line of the map for one of these towers? They have floors of their own. */
export const isTowerStair = (s) => {
  if (s.t !== 'road' || s.tu || !(s.c === 'steps' || (s.lv === 1 && (s.c === 'path' || s.c === 'footway')))) return false;
  return TOWERS.some(({ at: [x, z] }) => { for (let i = 0; i < s.p.length; i += 2) if (Math.hypot(s.p[i] / 10 - x, -s.p[i + 1] / 10 - z) > REACH) return false; return true; });
};

/** The floor of the passage leans as the bridge climbs, and is level where its steps begin. */
const leaning = ({ top, grade, first }, v, u) => top + grade * (u - WIDE / 2) * (1 - Math.max(0, v) / first);

/** One tower on a deck at height `top`, which climbs `grade` to the north, and ground at `low`: its floors, parapets and places, in metres out and north. */
function build(t, top, grade, low) {
  const { end, tip, head, lift, tread = TREAD } = t, from = lift ? WIDE + SHAFT : WIDE, to = from + STAIR, level = top - FEW * RISE, floors = [];
  const box = (v0, v1, u0, u1, y0, y1 = y0, leans = false) => floors.push({ v0, v1, u0, u1, y0, y1, leans }); // y0 at v0, y1 at v1
  const first = end - FEW * SHORT, n = Math.round((level - low) / RISE), rise = (level - low) / n, turn = head - BEFORE * tread, landing = level - BEFORE * rise, foot = turn - REST - (n - BEFORE) * tread;
  const inner = [WALL, WIDE - WALL];
  box(-0.6, first, ...inner, top, top, true);
  box(first, end, ...inner, top, level);
  if (lift) box(-0.6, lift[0], WIDE - WALL, from - WALL, top, top, true);
  box(turn, head, from + WALL, to - WALL, landing, level);
  box(turn - REST, turn, from + WALL, to - WALL, landing);
  box(foot, turn - REST, from + WALL, to - WALL, low, landing);
  if (lift) box(lift[1], lift[1] + RAMP, WIDE + 0.6, from - 0.6, low + DOORSTEP, low);
  const ring = [[end, 0], ...tip, [head, to], [head, from], ...(lift ? [[lift[1], from], [lift[1], WIDE]] : []), [end, WIDE]];
  return { ...t, tread, top, grade, low, level, from, to, first, n, rise, turn, landing, foot, floors, ring, flat: ring.flat() };
}

/** The towers on the bridge as it is: deckAt and ground as in features/bridges.js. */
export function planTowers(deckAt, ground) {
  const list = [];
  for (const t of TOWERS) {
    const [x, z] = t.at, out = [-N[1] * t.side, N[0] * t.side];
    const world = (v, u) => [x + out[0] * v + N[0] * u, z + out[1] * v + N[1] * u], local = (px, pz) => [(px - x) * out[0] + (pz - z) * out[1], (px - x) * N[0] + (pz - z) * N[1]];
    const [deck, further] = [0, 1].map((u) => deckAt(...world(-0.8, WIDE / 2 + u), Infinity));
    if (deck && further) list.push({ ...build(t, deck.y, further.y - deck.y, ground(...world(0, WIDE + STAIR))), world, local });
  }
  const near = (x, z) => list.find(({ at }) => Math.abs(x - at[0]) < REACH && Math.abs(z - at[1]) < REACH);
  /** All floors of tower t at a place v out and u north. */
  function* floorsAt(t, v, u) {
    for (const f of t.floors) if (v >= f.v0 && v <= f.v1 && u >= f.u0 && u <= f.u1) yield f.leans ? leaning(t, v, u) : f.y0 + ((f.y1 - f.y0) * (v - f.v0)) / (f.v1 - f.v0);
    if (pointInRing(v, u, t.flat) && !edges(t).some(([a, b]) => toLine(v, u, a, b) < WALL)) yield t.level;
  }
  /** Highest floor at x, z for somebody at height y, or null. */
  const floorAt = (x, z, y) => {
    const t = y === undefined ? null : near(x, z);
    let best = null;
    if (t) for (const h of floorsAt(t, ...t.local(x, z))) if (h <= y + UP && (best === null || h > best)) best = h;
    return best;
  };
  return {
    list, floorAt,
    /** Is the deck open to a tower here? */
    mouth: (x, z) => { const t = near(x, z); if (!t) return false; const [v, u] = t.local(x, z); return Math.abs(v) < 1.5 && u > WALL / 2 && u < (t.lift ? t.from : WIDE) - WALL / 2; },
    /** From height y to x, z: is there a step, an edge, a parapet or a stair too low to pass under? */
    shutAt(x, z, y, heightAt) {
      const t = near(x, z);
      if (!t) return false;
      const [v, u] = t.local(x, z), h = heightAt(x, z, y);
      if (y - h > FALL || h - y > STEP) return true;
      if (u < t.from || u > t.to || v < t.foot || v > t.head) return false;
      const stair = stairAt(t, v), wall = u < t.from + WALL || u > t.to - WALL;
      return stair - SLAB < y + HEAD && y < stair + (wall ? PARAPET : -STEP);
    },
  };
}

const toLine = (x, y, [ax, ay], [bx, by]) => { const dx = bx - ax, dy = by - ay, k = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy))); return Math.hypot(x - ax - k * dx, y - ay - k * dy); };
/** The sides of the balcony with a parapet: from the passage round to the head of the stair. */
const edges = ({ end, tip, head, to }) => { const line = [[end, 0], ...tip, [head, to]]; return line.slice(1).map((b, i) => [line[i], b]); };
/** Height of the stair v out, along the noses of its steps. */
const stairAt = (t, v) => (v >= t.turn ? t.level - ((t.head - v) / (t.head - t.turn)) * (t.level - t.landing) : v >= t.turn - REST ? t.landing : Math.max(t.low, t.landing - ((t.turn - REST - v) / t.tread) * t.rise));

/** Draws them into the soups of features/bridges.js. triangles(ring): its corners three by three. solid(ring, y): something that stops whoever is near height y, or anybody if y is null. */
export function drawTowers({ list }, structure, triangles, solid) {
  for (const t of list) {
    const { top, grade, low, level, world, from, to, end, first, head, turn, landing, foot, lift } = t;
    const at = (v, u, y) => { const [x, z] = world(v, u); return [x, y, z]; };
    const quad = (colour, ...p) => structure.quad(...p.flatMap((q) => at(...q)), colour);
    /** An upright slab from a to b with its foot at y0, y1 and its head at y2, y3, `thick` to the north of that line, or to its left. */
    const wall = (a, b, [y0, y1], [y2, y3], colour = 'fresh', thick = WALL) => {
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = (-(b[1] - a[1]) / l) * thick, ny = ((b[0] - a[0]) / l) * thick, c = [a[0] + nx, a[1] + ny], d = [b[0] + nx, b[1] + ny];
      quad(colour, [...a, y0], [...b, y1], [...b, y3], [...a, y2]); quad(colour, [...d, y1], [...c, y0], [...c, y2], [...d, y3]);
      quad(colour, [...a, y2], [...b, y3], [...d, y3], [...c, y2]); quad(colour, [...c, y0], [...d, y1], [...b, y1], [...a, y0]);
      quad(colour, [...c, y0], [...a, y0], [...a, y2], [...c, y2]); quad(colour, [...b, y1], [...d, y1], [...d, y3], [...b, y3]);
    };
    const box = (v0, v1, u0, u1, y0, y1, colour) => wall([v0, u0], [v1, u0], [y0, y0], [y1, y1], colour, u1 - u0);
    /** n steps from v0, at height y0, down to v1. */
    const steps = (v0, v1, u0, u1, y0, y1, n) => {
      const dv = (v1 - v0) / n, dy = (y1 - y0) / n;
      for (let k = 0; k < n; k++) {
        const v = v0 + k * dv, y = y0 + (k + 1) * dy;
        quad('concrete', [v, u0, y - dy], [v, u1, y - dy], [v, u1, y], [v, u0, y]); quad('concrete', [v, u0, y], [v, u1, y], [v + dv, u1, y], [v + dv, u0, y]);
        if (k === 0) quad('shade', [v + dv * 0.08, u0, y - dy + 0.004], [v + dv * 0.08, u1, y - dy + 0.004], [v - dv * 0.12, u1, y - dy + 0.004], [v - dv * 0.12, u0, y - dy + 0.004]); // the dark strip before the first step
      }
    };
    // ---------- The passage, the few steps, the balcony.
    const deck = (v, u) => leaning(t, v, u) - (v < 0 ? 0.012 : 0);
    const floor = (v0, v1, u0, u1) => {
      quad('concrete', ...[[v0, u0], [v1, u0], [v1, u1], [v0, u1]].map(([v, u]) => [v, u, deck(v, u)]));
      quad('fresh', ...[[v0, u0], [v1, u0], [v1, u1], [v0, u1]].map(([v, u]) => [v, u, deck(v, u) - SLAB]));
    };
    const north = lift ? WIDE : WIDE - WALL; // up to the lift, or the parapet
    floor(LAP, 0, WALL, lift ? from : north);
    floor(0, first, WALL, north);
    steps(first, end, WALL, north, top, level, FEW);
    quad('fresh', [first, 0, top - SLAB], [end, 0, level - SLAB], [end, WIDE, level - SLAB], [first, WIDE, top - SLAB]);
    if (lift) floor(0, lift[0], WIDE, from);
    for (const [a, b, c] of triangles(t.ring)) { quad('concrete', [...a, level], [...b, level], [...c, level], [...c, level]); quad('fresh', [...a, level - SLAB], [...b, level - SLAB], [...c, level - SLAB], [...c, level - SLAB]); }
    const up = (y) => [y + PARAPET, y + PARAPET], down = (y) => [y - SLAB, y - SLAB];
    wall([LAP, 0], [first, 0], [deck(0, 0) - SLAB, top - SLAB], [deck(0, 0) + PARAPET, top + PARAPET]);
    wall([first, 0], [end, 0], [top - SLAB, level - SLAB], [top + PARAPET, level + PARAPET]);
    for (const [a, b] of edges(t)) wall(a, b, down(level), up(level));
    // Between the passage and what lies north of it.
    if (lift) {
      wall([LAP, from - WALL], [lift[0], from - WALL], [deck(0, from) - SLAB, deck(lift[0], from) - SLAB], [deck(0, from) + PARAPET, deck(lift[0], from) + PARAPET]);
      if (end > lift[1] + 0.5) wall([lift[1], WIDE - WALL], [end, WIDE - WALL], down(level), [top + PARAPET, level + PARAPET]);
    } else wall([LAP, WIDE - WALL], [end, WIDE - WALL], down(level), [top + PARAPET, level + PARAPET]);
    // ---------- The long stair, a closed parapet on both sides of it.
    steps(head, turn, from + WALL, to - WALL, level, landing, BEFORE);
    quad('concrete', [turn, from, landing], [turn, to, landing], [turn - REST, to, landing], [turn - REST, from, landing]);
    steps(turn - REST, foot, from + WALL, to - WALL, landing, low, t.n - BEFORE);
    const ends = [[head, level], [turn, landing], [turn - REST, landing], [foot, low]];
    for (let i = 0; i < 3; i++) {
      const [v0, y0] = ends[i], [v1, y1] = ends[i + 1], below = [Math.max(low - 0.3, y0 - SLAB), Math.max(low - 0.3, y1 - SLAB)];
      quad('fresh', [v0, from, below[0]], [v0, to, below[0]], [v1, to, below[1]], [v1, from, below[1]]);
      for (const u of [from + WALL, to]) wall([v0, u], [v1, u], below, [y0 + PARAPET - 0.1, y1 + PARAPET - 0.1]); // drawn inwards, so its slab lies to the south
    }
    const [pv, pu] = t.path;
    if (foot > pv) { // paving from the foot to that way, which lies a little higher, with sides that go into the ground
      const y0 = low + 0.03, y1 = low + 0.09, sides = [[from, pu - STAIR / 2], [to, pu + STAIR / 2]], [[a, b], [c, d]] = sides;
      quad('paving', [foot, a, y0], [foot, c, y0], [pv, d, y1], [pv, b, y1]);
      for (const [u0, u1] of sides) quad('paving', [foot, u0, low - 0.3], [pv, u1, low - 0.3], [pv, u1, y1], [foot, u0, y0]);
    }
    // ---------- What it stands on.
    const pier = (v0, v1, u0, u1, y) => {
      box(v0, v1, u0, u1, low - 0.3, y, 'fresh');
      solid([[v0, u0], [v1, u0], [v1, u1], [v0, u1]].flatMap(([v, u]) => world(v, u)), low);
    };
    pier(turn - REST / 2 - 0.2, turn - REST / 2 + 0.2, from + 0.3, to - 0.3, landing - SLAB);
    for (const [v0, v1, u0, u1] of t.legs) pier(v0, v1, u0, u1, (u0 > from && v0 < head ? stairAt(t, v1) : level) - SLAB);
    if (!lift) continue;
    // ---------- The lift: concrete walls to the passage and the stair, glass towards the quay and the bridge, a door on every floor.
    const [v0, v1] = lift, roof = top + ROOF, FIN = 0.4;
    for (const u of [WIDE, from - FIN]) box(v0, v1, u, u + FIN, low - 0.3, roof, 'fresh');
    box(v0 - 0.1, v1 + 0.1, WIDE - 0.05, from + 0.05, roof, roof + 0.25, 'fresh');
    box(v0, v1, WIDE + FIN, from - FIN, low - 0.3, low + DOORSTEP, 'concrete');
    solid([[v0, WIDE], [v1, WIDE], [v1, from], [v0, from]].flatMap(([v, u]) => world(v, u)), null);
    for (const [v, floor] of [[v1 - 0.12, level], [v0 + 0.12, top]]) {
      const a = WIDE + FIN, b = from - FIN, bar = (u0, y0, u1, y1) => structure.beam(at(v, u0, y0), at(v, u1, y1), 0.035, 0.035, 'alu');
      quad('lift-glass', [v, a, low + DOORSTEP], [v, b, low + DOORSTEP], [v, b, roof], [v, a, roof]);
      for (const y of [low + DOORSTEP, floor, floor + 2.3, roof - 0.04]) bar(a, y, b, y);
      for (const u of [a, b]) bar(u, low + DOORSTEP, u, roof);
      const doors = v > v0 + 1 ? [low + DOORSTEP, floor] : [floor], mid = (a + b) / 2;
      for (const y of doors) for (const u of [mid - 0.55, mid, mid + 0.55]) bar(u, y, u, y + 2.2);
      if (doors.length > 1) bar(a, low + DOORSTEP + 2.3, b, low + DOORSTEP + 2.3);
    }
    // A ramp to its door, painted, with a rail on each side.
    const u0 = WIDE + 0.45, u1 = from - 0.45, high = low + DOORSTEP, far = v1 + RAMP, rampAt = (v) => high - (DOORSTEP * (v - v1)) / RAMP + 0.03;
    quad('asphalt', [v1, u0, high + 0.02], [v1, u1, high + 0.02], [far, u1, low + 0.02], [far, u0, low + 0.02]);
    for (const u of [u0, u1]) quad('concrete', [v1, u, low - 0.1], [far, u, low - 0.1], [far, u, low + 0.02], [v1, u, high + 0.02]);
    for (const [colour, a, b, c, d] of [['pale-green', 0.08, 0.98, 0, 1], ['faded', 0.12, 0.42, 0.1, 0.9], ['old-rust', 0.42, 0.56, 0.1, 0.9], ['pipe-blue', 0.56, 0.93, 0.1, 0.9]]) {
      const y = colour === 'pale-green' ? 0 : 0.008, p = (k, s) => { const v = v1 + RAMP * k; return [v, u0 + (u1 - u0) * s, rampAt(v) + y]; };
      quad(colour, p(a, c), p(a, d), p(b, d), p(b, c));
    }
    for (const u of [u0 - 0.06, u1 + 0.06]) {
      for (const h of [0.5, 0.95]) structure.beam(at(v1, u, high + h), at(far, u, low + h), 0.022, 0.022, 'alu');
      for (let k = 0; k <= 4; k++) { const v = v1 + 0.05 + ((RAMP - 0.05) * k) / 4; structure.beam(at(v, u, low - 0.05), at(v, u, rampAt(v) + 0.95), 0.02, 0.02, 'alu'); }
      solid([[v1, u - 0.05], [far, u - 0.05], [far, u + 0.05], [v1, u + 0.05]].flatMap(([v, w]) => world(v, w)), low);
    }
  }
}
