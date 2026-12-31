// Doors, gateways and the window bays they take.
import { STONE, MODERN, ENTRANCES, PLAIN, DRESSED, F_RAISED, baysOf } from './styles.js';

const SURROUND = 0.26; // width of the stone around a gateway

export const LEVEL = 0.7; // m a door may lie above or below the ground in front of it
export const EARTH = 0.25; // m of that below it, as long as another place will do; else it comes up to the ground where the wall has room (extrude.js)
export const DEEPEST = 6; // m an entrance of its own may lie below the ground floor
/** Whether the ground is so far down that the entrance has to go down to it, but no further than one may go. */
export const farBelow = (y) => y < -LEVEL && y > -DEEPEST;
/** The same for the door of a stairwell, whose bay is given: can it stay `rise` metres above the ground, as in the shader, or does it go down? */
export const atStreet = (rise) => rise > -0.13 && rise < 0.66, stairsDown = (rise) => rise >= 0.66 && rise < DEEPEST;

/**
 * Bay (0-based) for the street door of a wall, or -1 if the ground is nowhere near the threshold. `soil(bay)`: how high
 * it lies there at the wall, in metres from the ground floor. `r` (0..1) picks among equally good bays.
 */
export function doorBay(bays, soil, r) {
  const off = (b) => { const y = soil(b); return y > 0.15 ? 2.5 * y : Math.abs(y); }; // better a step up to it than a door in the earth
  let best = Math.floor(r * bays), least = off(best);
  if (least > 0.3) for (let b = 0; b < bays && b < 62; b++) { const o = off(b); if (o < least - 0.01) { best = b; least = o; } }
  return best >= 62 || Math.abs(soil(best)) > LEVEL ? -1 : best;
}

/** Where openings touch window bays: [s0, s1, floors to leave without windows], disjoint and in order. */
export function blankBays(gates, bays, L, base, eaves, floors, style) {
  // Floor heights as in the shader.
  const g0 = style === STONE && floors > 2 ? Math.min(4, (eaves / floors) * 1.25) : eaves / floors, fh = floors > 1 ? (eaves - g0) / (floors - 1) : eaves;
  const out = [], room = SURROUND / L, edge = style === MODERN ? 0.02 : 0.11; // part of a bay beside its window that is plain wall
  for (const [s0, s1, , top] of gates) {
    const from = Math.max(0, Math.floor((s0 - room) * bays + edge)) / bays, to = Math.min(bays, Math.ceil((s1 + room) * bays - edge)) / bays;
    let n = 1;
    while (n < floors && n < 15 && g0 + (n - 1) * fh + 0.45 < top - base + SURROUND) n++; // 0.45: the lowest sills
    const last = out[out.length - 1];
    if (last && from < last[1] + 1e-9) { last[1] = Math.max(last[1], to); last[2] = Math.max(last[2], n); } else out.push([from, to, n]);
  }
  return out;
}

/** The bay nearest to `want` that is clear of all openings, `reach` bays to each side included, level with the street (`soil` as above, `level`: another rule; without one, first those at most EARTH below the ground, then those within LEVEL) and `clear` in front; or -1. */
export function freeBay(want, blanks, bays, reach, soil, clear = () => true, level) {
  if (!level) {
    const b = freeBay(want, blanks, bays, reach, soil, clear, (y) => y >= -LEVEL && y <= EARTH);
    return b >= 0 ? b : freeBay(want, blanks, bays, reach, soil, clear, (y) => Math.abs(y) <= LEVEL);
  }
  const free = (b) => b >= reach && b < bays - reach && b < 62 && !blanks.some((o) => (b + reach + 1) / bays > o[0] + 1e-9 && (b - reach) / bays < o[1] - 1e-9)
    && level(soil(b)) && clear(b);
  for (let d = 0; d < bays; d++) { if (free(want - d)) return want - d; if (free(want + d)) return want + d; }
  return -1;
}

/** The same for a long block with an entrance every few bays: the bay nearest to `want` that leaves the fewest of them facing a wall. */
export function openStairs(want, bays, soil, clear) {
  const shut = Array.from({ length: ENTRANCES }, (_, p) => { let n = 0; for (let b = p; b < bays - 1; b += ENTRANCES) if (b && !clear(b)) n++; return n; });
  if (!shut[want % ENTRANCES]) return want;
  const least = Math.min(...shut);
  const b = freeBay(want, [], bays, 0, soil, (o) => shut[o % ENTRANCES] === least && clear(o));
  return b < 0 ? want : b;
}

/** Dressed stone around a gateway: two posts and a lintel, a little proud of the wall. (dx, dy) runs along the wall. `clean`: of boards, or on a new house. */
export function gateSurround(t, ctx, seed, clean, ax, ay, dx, dy, L, [s0, s1, , top]) {
  const a = s0 * L, b = s1 * L, w = SURROUND, d = 0.07, flat = 0.05; // flat: a place on the profile without a bend, for the narrow sides
  const point = (u, out, y, across) => t.vert(ax + dx * u + dy * out, y, -ay - dy * u + dx * out, u + out, y - top, across, w);
  // part: 0 the post left of the opening, 1 the one right of it, 2 the lintel. The shader draws the profile across them.
  const box = (part, u0, u1, y0, y1) => {
    const across = (u, y) => [a - u, u - b, y - top][part];
    const side = (...corners) => { for (const [u, out, y] of corners) point(u, out, y, flat); t.quad(); };
    t.setFac(PLAIN, seed, DRESSED, part + (clean ? 4 : 0));
    t.setNormal(dy, 0, dx); for (const [u, y] of [[u0, y0], [u1, y0], [u1, y1], [u0, y1]]) point(u, d, y, across(u, y)); t.quad();
    t.setNormal(-dx, 0, dy); side([u0, 0, y0], [u0, d, y0], [u0, d, y1], [u0, 0, y1]);
    t.setNormal(dx, 0, -dy); side([u1, d, y0], [u1, 0, y0], [u1, 0, y1], [u1, d, y1]);
    t.setNormal(0, 1, 0); side([u0, d, y1], [u1, d, y1], [u1, 0, y1], [u0, 0, y1]);
    t.setNormal(0, -1, 0); side([u0, 0, y0], [u1, 0, y0], [u1, d, y0], [u0, d, y0]);
  };
  const foot = (u) => ctx.heightAt(ax + dx * u, -ay - dy * u) - 0.3, l = a >= w, r = L - b >= w; // no post round a corner
  if (l) box(0, a - w, a, foot(a), top);
  if (r) box(1, b, b + w, foot(b), top);
  box(2, l ? a - w : a, r ? b + w : b, top, top + w);
}

const BEHIND = 0.6; // m: a passage is up to 0.35 m wider than its opening in the wall, more where it meets the wall at an angle
const ABOVE = 1.8; // m: and 0.15 m higher, up to 1.7 m where the ground slopes across it: the opening follows the lower end, the passage the middle

/**
 * The back of the wall round each of its gateways, for who looks out from the passage: walls are drawn from outside only, and one would see
 * the street through what the wall covers beside the opening and above it. The passage's own walls and ceiling hide the rest of it. `roof`: the wall ends there.
 */
export function gateBacks(t, seed, gates, ax, ay, dx, dy, L, foot, roof) {
  t.setFac(PLAIN, seed, 1, F_RAISED); t.setDepth(0); t.setNormal(-dy, 0, -dx);
  const back = (a, b, y0, y1) => {
    if (b - a < 0.01 || y1 - y0 < 0.01) return;
    for (const [u, y] of [[b, y0], [a, y0], [a, y1], [b, y1]]) t.vert(ax + dx * u, y, -ay - dy * u, u, 4, L, 5);
    t.quad();
  };
  gates.forEach(([s0, s1, , top], i) => {
    const a = s0 * L, b = s1 * L, up = Math.min(roof, top + ABOVE);
    const from = Math.max(i ? gates[i - 1][1] * L : 0, a - BEHIND), to = Math.min(i + 1 < gates.length ? gates[i + 1][0] * L : L, b + BEHIND);
    back(from, a, foot, up); back(b, to, foot, up); back(a, b, top, up);
  });
}

/** Between which bays a wall has to be cut, as parts of its length, so that straight lines follow the ground to within `off` metres. `soil(b)`: the ground where bay b begins. */
export function groundBends(bays, soil, off) {
  const y = Array.from({ length: bays + 1 }, (_, b) => soil(b)), out = [];
  for (let from = 0, to = 2; to <= bays; to++) {
    let strays = false;
    for (let b = from + 1; b < to && !strays; b++) strays = Math.abs(y[from] + ((y[to] - y[from]) * (b - from)) / (to - from) - y[b]) > off;
    if (strays) { from = to - 1; out.push(from / bays); }
  }
  return out;
}

/** A small house has a front door on its longest wall that can take one, and a garden door on the far side; without a wall at street level only one door, further down. `soil(i, bays)`: the ground along wall i, as for doorBay(). `clear(i, bay, bays)`: nothing stands in front. */
export function houseDoors(r, soil, bay, rnd, clear) {
  const n = r.length, out = [];
  let fx = 0, fy = 0;
  for (let round = 0, deep = false; round < 2; round++) { // `deep`: no wall has a door at street level, so one gets an entrance further down
    let best = 0, at = -1;
    for (let i = 0; i < n; i += 2) {
      const k = (i + 2) % n, dx = r[k] - r[i], dy = r[k + 1] - r[i + 1], L = Math.hypot(dx, dy);
      if (L <= best || (round && (dx * fx + dy * fy) / L > -0.7)) continue;
      const bays = baysOf(L, bay);
      if (!bays) continue;
      const along = soil(i, bays), roll = (rnd * 131 + L * 0.37) % 1, b = deep ? Math.floor(roll * bays) : doorBay(bays, along, roll);
      if (b >= 0 && ((!deep && clear(i, b, bays)) || freeBay(b, [], bays, 0, along, (o) => clear(i, o, bays), deep ? farBelow : undefined) >= 0)) { best = L; at = i; }
    }
    if (at < 0) { if (round || deep) break; deep = true; round--; continue; }
    if (deep) return [at];
    out.push(at);
    const k = (at + 2) % n;
    fx = (r[k] - r[at]) / best; fy = (r[k + 1] - r[at + 1]) / best;
  }
  return out;
}

/** The wall (index of its first corner in the anticlockwise outline `r`) that shows most of itself towards `to`, [east, north]. among: only these walls, by their direction alone, however long they are. */
export function facing(r, [east, north], among = null) {
  let best = 0, most = -Infinity;
  for (let i = 0; i < r.length; i += 2) {
    if (among && !among.includes(i)) continue;
    const k = (i + 2) % r.length, dx = r[k] - r[i], dy = r[k + 1] - r[i + 1], seen = (dy * east - dx * north) / (among ? Math.hypot(dx, dy) : 1);
    if (seen > most) [best, most] = [i, seen];
  }
  return best;
}

/** Walls with doors in an outbuilding: the end of a garage, one or both long sides of a row, the long side of a shed.
 * lane: [east, north] to the street, if known: garages with doors on one side open towards it. clear(i): is there room in front of wall i? soil(i): how far the ground there lies over the floor: better a door above it. */
export function shedDoors(r, { garage, row, area, rnd, lane, clear = () => true, soil = () => 0 }) {
  const n = r.length, len = [];
  for (let i = 0; i < n; i += 2) len.push(Math.hypot(r[(i + 2) % n] - r[i], r[(i + 3) % n] - r[i + 1]));
  const walls = (fits) => len.flatMap((l, i) => (fits(l) ? [2 * i] : []));
  const pick = (among) => {
    const free = among.filter(clear), above = free.filter((i) => soil(i) < 0.15);
    const some = above.length ? above : free.length ? [free.reduce((a, b) => (soil(b) < soil(a) ? b : a))] : among;
    return some.length ? [garage && lane ? facing(r, lane, some) : some[Math.floor(rnd * 997) % some.length]] : [];
  };
  const longest = Math.max(...len), long = walls((l) => l > longest * 0.8);
  if (!garage || (longest > 9 && (row || !lane || longest > 12))) return garage && area / longest > 9 ? long : pick(long); // 9 m deep: back to back
  // At the end, where it is too narrow for a car the other way. One for two cars is nearly square, and in a large one the street tells.
  // The width comes from the area, not the shortest wall: an end with a step in it is two short walls.
  const wide = area / longest, most = wide < 4.5 ? 1.15 : longest > 9 ? Infinity : 1.35;
  const ends = walls((l) => l > Math.max(2.4, wide * 0.6) && l < wide * most);
  // An outline with no such end, crooked or very narrow: the wall that comes closest to the width, if a door fits there at all.
  return pick(ends.length ? ends : walls((l) => l > 2.4).sort((p, q) => Math.abs(len[p / 2] - wide) - Math.abs(len[q / 2] - wide)).slice(0, 1));
}
