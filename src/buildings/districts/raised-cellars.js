// The villas in and round Grimmered and in Högsbotorp whose eaves are too high for one floor and too low for two: the ground floor stands on a raised cellar, as in many Swedish villas of the middle of the last century.
// The heights are measured; the cellar is a guess, no source shows the walls.
import { DISTRICTS } from '../../ui/map/districts.js';
import { isMeasured } from '../classify.js';
import { inside, nearestWall } from '../shapes.js';

const EAVES = [40, 51]; // dm: below, one floor with an ordinary foot; above, the walls get two rows of windows
const FLOOR = 3.3, MOST = 1.4; // m from the ground floor to the eaves, and of the cellar above the ground
const HOMES = new Set(['detached', 'house', 'semidetached_house']);
const RINGS = DISTRICTS.filter(([name]) => name === 'Grimmered' || name === 'Högsbotorp').map(([, ring]) => ring);
const own = (x, z) => (x > -5000 && x < -4000 && z > 2538) || (x >= -4000 && x < -3000 && z > 4300) || RINGS.some((ring) => inside(ring, x, z)); // west of Grimmered, south of it

const SILL = 0.8, HEAD = 3, LEAST = 0.3; // m: the windows above the ground floor's floor, with half a metre for an annexe a little further down the slope, and the lowest cellar worth drawing

const most = (r, i) => { let m = -Infinity; for (; i < r.length; i += 2) m = Math.max(m, r[i]); return m; };
const least = (r, i) => { let m = Infinity; for (; i < r.length; i += 2) m = Math.min(m, r[i]); return m; };

/** Whether the house `o` stands against the house `b`: about 2 m of b's walls are inside it, or within 0.8 m of its walls. */
const against = (o, b) => {
  const r = b.r[0];
  for (const i of [0, 1]) if (least(r, i) > most(o.r[0], i) + 8 || most(r, i) < least(o.r[0], i) - 8) return false; // their boxes are apart
  let n = 0;
  for (let i = 0; i < r.length; i += 2) {
    const k = (i + 2) % r.length, dx = r[k] - r[i], dy = r[k + 1] - r[i + 1], parts = Math.ceil(Math.hypot(dx, dy) / 5); // of half a metre
    for (let j = 0; j < parts; j++) {
      const x = r[i] + (dx * (j + 0.5)) / parts, y = r[i + 1] + (dy * (j + 0.5)) / parts;
      if (inside(o.r[0], x, y) || nearestWall(o.r[0], x, y).d < 8) n++;
    }
  }
  return n > 3;
};

const CELL = 400, cell = (r, i = 0, j = 0) => (Math.floor(r[0] / CELL) + i) * 1e4 + Math.floor(r[1] / CELL) + j; // squares of 40 m

/** What stands round a house and may be a porch or an annexe of it, the highest first. */
function lowerOnes(buildings) {
  const squares = new Map();
  for (const o of buildings) if (o.r[0][0] < -15000 && o.r[0][1] < -25000 && !o.mh && o.h < (MOST + HEAD) * 10) {
    const k = cell(o.r[0]);
    if (squares.has(k)) squares.get(k).push(o); else squares.set(k, [o]);
  }
  return (b) => [-1, 0, 1].flatMap((i) => [-1, 0, 1].flatMap((j) => squares.get(cell(b.r[0], i, j)) ?? [])).sort((p, q) => q.h - p.h);
}

export const LOOKS = {};

/** After the districts that give these houses their walls: only what has no look of its own. The eaves and the roof stay where they are. Returns how many it raised. */
export function settle(buildings) {
  const round = lowerOnes(buildings);
  let raised = 0;
  for (const b of buildings) {
    if (b.look || b.mh || !isMeasured(b) || Math.abs(b.f) > 1 || !HOMES.has(b.c) || b.h < EAVES[0] || b.h > EAVES[1] || !own(b.r[0][0] / 10, -b.r[0][1] / 10)) continue;
    let cellar = Math.min(MOST, b.h / 10 - FLOOR);
    // Windows that a porch or an annexe hides must not look over its roof: the cellar is lower there.
    for (const o of round(b)) if (o !== b && o.h / 10 > cellar + SILL && o.h / 10 < cellar + HEAD && against(o, b)) cellar = o.h / 10 - HEAD;
    if (cellar < LEAST - 0.01) continue;
    b.cellar = cellar;
    raised++;
  }
  return raised;
}
