// What grows in the raised beds, the stepped park and the courtyard in Kallebäck, between the terraces in Skår and between the stepped homes in Mölndal (T55): rows of shrubs, [x, z, dx, dz, length, how wide against the usual].
import { distSqToSegment, pointInRing } from '../core/geo.js';
import { Grid } from '../core/spatial.js';
import { bedRows } from './bed-rows.js';
import { RING_BEDS, RING_BOXES, RING_PLAY } from './kalleback-ring.js';
import { BEDS } from './kalleback-site.js';
import { HOME_SHRUBS } from './overas-home.js';
import { STEP_BEDS } from './kalleback-steps.js';
import { TERRACE_BEDS } from './skar-terraces.js';
import { WORKS_BEDS } from './works-courts.js';
import { GARDEN_BEDS } from './krokslatt-courts.js';

const LONGEST = 4, STEP = 0.25; // m. Short pieces: where a path crosses a row, only the longest part of it is kept

/** The middles of the growing boxes: x, z, turn. */
export const GROWING = RING_BOXES.flatMap(([ax, az, bx, bz, n]) => Array.from({ length: n }, (_, k) => [ax + ((bx - ax) * k) / (n - 1), az + ((bz - az) * k) / (n - 1), -Math.atan2(bz - az, bx - ax)]));
const kept = (x, z) => RING_PLAY.some(([a, b, r]) => Math.hypot(x - a, z - b) < r + 0.7) || GROWING.some(([a, b]) => Math.hypot(x - a, z - b) < 1.2);

/** Cut where children play and where the growing boxes stand. */
const cut = ([x, z, dx, dz, len]) => {
  const pieces = [];
  let from = null;
  for (let u = -len / 2; from !== null || u < len / 2; u += STEP) {
    const free = u <= len / 2 && !kept(x + dx * u, z + dz * u);
    if (free) from ??= u;
    if (from !== null && (!free || u - from >= LONGEST)) {
      const to = free ? u : u - STEP, mid = (from + to) / 2;
      if (to - from > 0.6) pieces.push([x + dx * mid, z + dz * mid, dx, dz, to - from]);
      from = null;
    }
  }
  return pieces;
};

/** Along each part of a raised bed, 1.1 m apart. */
const raised = BEDS.flatMap(([line, wide]) => line.slice(1).flatMap(([bx, bz], i) => {
  const [ax, az] = line[i], len = Math.hypot(bx - ax, bz - az), dx = (bx - ax) / len, dz = (bz - az) / len, n = Math.round((wide - 0.4) / 1.1);
  return Array.from({ length: n }, (_, k) => { const v = ((k + 0.5) / n - 0.5) * (wide - 0.4); return [(ax + bx) / 2 - dz * v, (az + bz) / 2 + dx * v, dx, dz, len - 0.6]; });
}));

/** Rows of small shrubs in a bed with an edge of stone, clear of that edge: along its longest side; one down the middle if it is narrow. */
const edged = (bed) => {
  const sides = bed.map(([ax, az], i) => { const [bx, bz] = bed[(i + 1) % bed.length]; return [ax, az, bx, bz, Math.hypot(bx - ax, bz - az)]; }), [ax, az, bx, bz, long] = sides.reduce((a, b) => (b[4] > a[4] ? b : a));
  const dx = (bx - ax) / long, dz = (bz - az) / long, u = bed.map(([x, z]) => x * dx + z * dz), v = bed.map(([x, z]) => z * dx - x * dz), low = Math.min(...v), across = Math.max(...v) - low;
  const narrow = across < 1.2, wide = narrow ? 0.45 : 0.62, ring = bed.flat(), rows = [];
  const clear = (x, z) => pointInRing(x, z, ring) && sides.every(([px, pz, qx, qz]) => distSqToSegment(x, z, px, pz, qx, qz) > (0.38 * wide + 0.12) ** 2);
  for (let w = narrow ? low + across / 2 : low + 0.5; w < low + across; w += narrow ? across : 0.1) {
    const before = rows.length;
    for (let a = Math.min(...u), from = null; from !== null || a < Math.max(...u); a += 0.1) {
      const free = clear(a * dx - w * dz, a * dz + w * dx);
      if (free) from ??= a;
      else if (from !== null) {
        const mid = (from + a - 0.1) / 2, len = a - 0.1 - from + 0.3; // the first and the last stand 0.16 m or more in from the ends of a row
        if (len > 0.7) rows.push([mid * dx - w * dz, mid * dz + w * dx, dx, dz, len, wide]);
        from = null;
      }
    }
    if (rows.length > before) w += 0.55; // to the next row
  }
  return rows;
};

const COURT_ROWS = [...bedRows([...RING_BEDS, ...STEP_BEDS, ...WORKS_BEDS, ...GARDEN_BEDS]).flatMap(cut), ...[...TERRACE_BEDS, HOME_SHRUBS].flatMap(edged), ...raised];

const DOOR = 2; // m round a door, as in place.js
const luck = (x, z) => { const v = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return v - Math.floor(v); };

/** Of every row the longest part that is clear of paths, doors, walls, fences, steps and trunks. All helpers are place.js's; rows and steps: what stands there by now. */
export function placeCourtRows(ctx, { add, anyRoad, post, doors, rows, steps }) {
  const bare = (x, z, room) => {
    const road = anyRoad(x, z, 5);
    return !ctx.blockedAt(x, z) && !(road && road.dist < (road.seg.width || 2) / 2 + room) && !post(x, z, 0.25) && !doors.at(x, z).some((d) => Math.hypot(d[0] - x, d[1] - z) < DOOR);
  };
  const stones = new Grid(4), courts = new Grid(32);
  for (const row of COURT_ROWS) courts.insert(row, row[0], row[1], row[0], row[1]);
  for (const list of [rows, steps]) for (const { x, z, rot, len, kind, wide = 0.36 } of list) {
    if (['hedge', 'shrubs', 'bush'].includes(kind) || !courts.near(x, z, 16).length) continue;
    const a = Math.max(0, len / 2 - 0.1), dx = a * Math.sin(rot), dz = a * Math.cos(rot);
    stones.insert([x - dx, z - dz, x + dx, z + dz, wide / 2], x - a, z - a, x + a, z + a);
  }
  const byStone = (x, z, half) => stones.near(x, z, 2).some((s) => distSqToSegment(x, z, s[0], s[1], s[2], s[3]) < (s[4] + half) ** 2);
  for (const [i, [x, z, dx, dz, len, wide]] of COURT_ROWS.entries()) {
    const pieces = Math.max(4, Math.ceil(len / 0.3)), at = (k) => (k / pieces - 0.5) * len, sides = wide ? [0] : [-0.45, 0, 0.45], room = wide ? 0.05 : 0.4;
    let best = [0, 0], aside = 0;
    for (const by of wide ? [0, 0.1, -0.1] : [0]) { // small shrubs a little to the side, if a path or a wall is too near
      for (let k = 0, from = 0; k <= pieces; k++) {
        const spot = (o) => [x + dx * at(k) - dz * o, z + dz * at(k) + dx * o];
        if (!sides.every((o) => bare(...spot(o + by), room)) || byStone(...spot(by), 0.38 * (wide ?? 1))) from = k + 1;
        else if (k - from > best[1] - best[0]) [best, aside] = [[from, k], by];
      }
    }
    const mid = (at(best[0]) + at(best[1])) / 2, long = at(best[1]) - at(best[0]);
    if (long <= 0.6) continue;
    const row = add(x + dx * mid - dz * aside, z + dz * mid + dx * aside, dx, dz, long, 'shrubs', 'bed', luck(x, z), 0.6 + 0.3 * (i % 3) / 2);
    if (wide) row.wide = row.small = wide; // small: also what one runs into, and how far they stand aside
  }
}
