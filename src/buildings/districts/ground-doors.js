// Doors for looks with `grounded`: a long wall can cross a hollow between its corners, and then a door at the height of the ground floor hangs in the air.
// The wall is told the real ground at every bay, so the shader draws a door only where a few steps lead up to it. The other stairwells get their door here,
// down at the ground with stairs up or down behind it (at most a flight, unless `grounded` is 2), as in most blocks of the 1950s and 1960s on a slope.
import { DOOR_SHIFT, ENTRANCES, F_BRICK, F_RAISED, LAMELLA, MODERN, SOBER, STONE } from '../styles.js';

const STEPS = [-0.13, 0.66]; // m the ground may lie below the ground floor at a door of the shader's, see `stairs` there
const STOREY = 2; // m: a foot lower than this is a plinth, and the window over it belongs to the wall
const REACH = [-1.2, 2.7];   // and at one of these; at any height with `steep`
const TALL = 2.5, WIDE = 1.9, FRESH = 2.5, BAY = 3.3; // m: the piece of wall with a door in it, a wider one over the wide windows of `fresh` houses, and one bay to the shader
const SHORT = 2.09; // m: as low as that piece gets under a moulding, for a door of 1.9 m with its frame
const LAST = 62; // bays: the shader's door number has six bits

/** Doors of a wall with `bays`: { door: the shader's (from 1, 0: none), low: bays with a door at the ground }. `want`: a bay; `rise(b)`: from the ground up to the ground floor there; `row`: one at every stairwell; `steep`: see REACH; `room`: see roomFor(). */
export function groundDoors(want, bays, row, rise, clear, steep = false, room = Infinity) {
  const reach = steep ? [-Infinity, Infinity] : REACH;
  const within = (b, [low, high]) => b >= 0 && b < Math.min(bays, LAST) && rise(b) > low && rise(b) < high && clear(b);
  const near = (range) => { for (let d = 0; d < bays; d++) for (const b of [want - d, want + d]) if (within(b, range) && (!row || (b > 0 && b < bays - 1))) return b; return -1; };
  const level = near(STEPS), fits = (b) => rise(b) > -room, low = [];
  let first = level < 0 ? near([Math.max(reach[0], -room), reach[1]]) : level;
  if (first < 0) first = near(reach);
  if (first < 0) return { door: 0, low };
  if (!row) return { door: level + 1, low: level < 0 ? [first] : low };
  for (let b = first % ENTRANCES || ENTRANCES; b < bays - 1; b += ENTRANCES) if (within(b, reach) && !(level >= 0 && within(b, STEPS))) low.push(b);
  return { door: level + 1, low: level >= 0 || low.some(fits) ? low.filter(fits) : low };
}

/** The stairwells of a look's `wells` whose door has to stand down at the ground; the shader draws it in the others. */
export const wellDoors = (wells, rise) => wells.filter((b) => (rise(b) <= STEPS[0] || rise(b) >= STEPS[1]) && rise(b) > REACH[0] && rise(b) < REACH[1]);

/** `grounded: 2` for all houses of a table that get their doors from extrude.js: the doors stand on the real ground in front of them, also on a slope. */
export function groundAll(looks) {
  for (const look of Object.values(looks)) if ((look.style === LAMELLA || look.style === MODERN) && !look.slab && !look.row && !look.terrace && !look.wells) look.grounded = 2;
}

/** The bay of a wide entrance, from 1: the nearest to `door` with a few steps at most, or else the one with the fewest. */
export function levelBay(door, bays, rise, clear) {
  const cost = (b) => (rise(b) > STEPS[0] && rise(b) < STEPS[1] ? 0 : Math.abs(rise(b))) + Math.abs(b + 1 - door) / 1000;
  const free = Array.from({ length: Math.min(bays, LAST) - 2 }, (_, i) => i + 1).filter(clear);
  return free.length ? free.reduce((p, q) => (cost(q) < cost(p) ? q : p)) + 1 : door;
}

/**
 * Up to where the piece of wall round such a door covers the window over it: just under what facade-shader.js draws at the top of the ground floor.
 * `fh`: a floor; `foot`: the look's, where the wall has one, with the height it really gets.
 */
export function coverTop(style, floors, fh, foot) {
  const cornice = style === STONE ? 0.76 : 0.32; // of a wall of one storey, with its shadow
  if (foot?.[4] && foot[0] > STOREY) return foot[0] - cornice; // drawn as a wall of one storey
  if (floors === 1) return fh - cornice;
  return (style === STONE && floors > 2 ? Math.min(4, fh * 1.25) : fh) - 0.2; // half the band between two floors, with its shadow
}

/** Does a stone wall have a moulding at the top of its ground floor that such a door could cut? Not with two floors, unless its foot is drawn as a storey of its own. */
export const moulded = (style, floors, foot) => style === STONE && (floors !== 2 || !!foot?.[4]);

/** How far the ground may lie above the ground floor before such a door cuts that moulding, m. Only stone houses are held to it: no landshövdingehus in the city has such a door. */
export const roomFor = (style, floors, fh, foot) => (moulded(style, floors, foot) ? coverTop(style, floors, fh, foot) - SHORT - 0.2 : Infinity); // 0.2: the ground is not level in front of the door

/** How high a door down at the ground reaches when it stands at `y`: no strip of a window is left over it. `cover`: see coverTop(). */
export const lowDoorTop = (y, cover) => (y + TALL > 0.7 ? Math.max(y + TALL, cover) : y + TALL);

/** Such a door, at `u` metres along the wall and `y` above the ground floor: the shader's own, on a piece of wall just before the real one. `squeeze`: a lower door where that keeps it under `cover`. */
export function lowDoor(t, { ax, ay, ux, uy, base, cover, seed, brick, fresh, squeeze }, u, y) {
  const wide = fresh ? FRESH : WIDE;
  const low = squeeze && cover - y < TALL && cover - y >= SHORT;
  const top = low ? cover : lowDoorTop(y, cover);
  const H = low ? (top - y - 0.19) / 0.9 : top - y + 0.4; // the shader's door is 0.9 of a low storey high, and starts 0.1 m up; the rest is its frame
  t.setDepth(0); t.setNormal(uy, 0, ux); t.setFac(LAMELLA, seed, low ? 1 + SOBER : 1, F_RAISED | (brick ? F_BRICK : 0) | (1 << DOOR_SHIFT));
  for (const [side, h] of [[-1, 0], [1, 0], [1, top - y], [-1, top - y]]) {
    const s = u + (side * wide) / 2;
    t.vert(ax + ux * s + uy * 0.03, base + y + h, -ay - uy * s + ux * 0.03, (BAY + side * wide) / 2, h, BAY, H);
  }
  t.quad();
}
