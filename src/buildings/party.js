// Walls that stand against the house next door. Nobody builds windows there: what shows above a lower neighbour is a bare fire wall.
import { inside } from './shapes.js';

const CELL = 400, OUT = 0.6, SAMPLES = [0.15, 0.5, 0.85]; // decimetres; metres in front of the wall; along it
export const SHOWS = 1.5; // metres above the neighbour from where a bare side counts
export const STEPS_OUT = [0.25, 0.6, 1, 1.5]; // metres in front of a door
const ROOMY = [2, 2.5, 3]; // and further out, for houses that ask for more room
const WIDE = [0, -0.8, 0.8], AT_IT = [0]; // metres beside the middle of a door
const DEEP = 24; // metres: no house is deeper
// What a bare side is clad in: ribbed sheet, or [paint]; the others keep the plaster or brick of the house.
export const FIRE_SHEET = ['#c6c8c5', '#b7b9b5', '#cfcdc4'], FIRE_PAINT = '#5f3f3c';

/** Which houses stand in each square of the map. */
function gridOf(buildings, solid) {
  const cells = new Map();
  buildings.forEach((b, i) => {
    if (!solid(b)) return;
    const o = b.r[0];
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (let k = 0; k < o.length; k += 2) { x0 = Math.min(x0, o[k]); x1 = Math.max(x1, o[k]); y0 = Math.min(y0, o[k + 1]); y1 = Math.max(y1, o[k + 1]); }
    for (let cx = Math.floor(x0 / CELL); cx <= Math.floor(x1 / CELL); cx++) for (let cy = Math.floor(y0 / CELL); cy <= Math.floor(y1 / CELL); cy++) {
      const k = cx * 65536 + cy, list = cells.get(k);
      if (list) list.push(i); else cells.set(k, [i]);
    }
  });
  return cells;
}
const key = (x, y) => Math.floor(x / CELL) * 65536 + Math.floor(y / CELL);
const holds = (b, x, y) => b.r.every((r, q) => inside(r, x, y) === !q);

/** Returns (x, y, nx, ny, room): how many metres in front of a door there, in metres and opening towards (nx, ny), a wall stands; 0 if none is near.
 * With `room` it looks as far as that, and as wide as a door: none is in the corner of a wall that sticks out. */
export function wallsAhead(buildings) {
  const cells = gridOf(buildings, (b) => !b.open && !b.mh && b.c !== 'roof');
  return (x, y, nx, ny, room = 0) => {
    for (const d of room ? [...STEPS_OUT, ...ROOMY.filter((o) => o <= room)] : STEPS_OUT) {
      for (const s of room ? WIDE : AT_IT) {
        const px = (x + nx * d - ny * s) * 10, py = (y + ny * d + nx * s) * 10;
        for (const o of cells.get(key(px, py)) ?? []) if (holds(buildings[o], px, py)) return d;
      }
    }
    return 0;
  };
}

/** Is `o`, with its eaves `up` decimetres above the floor of `b`, a lower part of the same house, by its name? A house has windows above its own low parts. */
const ownLower = (b, o, up) => b.n && b.n === o.n && b.h - up >= 28;

/** How high the eaves of `o` are above the ground floor of `b`, in decimetres. On a slope the two floors differ: known where both houses are measured to an `exact` floor, otherwise taken as level. */
const eavesFrom = (b, o) => o.h + (b.exact && o.exact ? (o.floor - b.floor) * 10 : 0);

/** Returns (bi, ring): for each wall of an outline in metres, how high the lowest house along it stands (metres), 0 where it is free or has windows above a low neighbour. */
export function partyWalls(buildings) {
  const cells = gridOf(buildings, (b) => !b.open && !b.mh && b.h >= 45 && b.c !== 'roof');
  return (bi, ring) => {
    const n = ring.length, out = new Float32Array(n);
    for (let i = 0; i < n; i += 2) {
      const k = (i + 2) % n, dx = ring[k] - ring[i], dy = ring[k + 1] - ring[i + 1], L = Math.hypot(dx, dy);
      if (L < 2.5) continue;
      let low = Infinity;
      for (const s of SAMPLES) {
        const x = (ring[i] + dx * s + (dy / L) * OUT) * 10, y = (ring[i + 1] + dy * s - (dx / L) * OUT) * 10;
        let h = 0;
        for (const o of cells.get(key(x, y)) ?? []) {
          const up = eavesFrom(buildings[bi], buildings[o]);
          if (o !== bi && up > h && holds(buildings[o], x, y) && !ownLower(buildings[bi], buildings[o], up)) h = up;
        }
        if (!h) { low = 0; break; }
        low = Math.min(low, h / 10);
      }
      const h = buildings[bi].h / 10;
      if (h - low < SHOWS || (L <= DEEP && low >= h * 0.5)) out[i] = low; // a long side above low houses in the yard keeps its windows
    }
    return out;
  };
}
