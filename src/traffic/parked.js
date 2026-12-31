// Parked cars, in car parks and along residential streets.
// Car parks: the map has the aisles, not the bays. Rows of bays, 2.5 x 5 m, are laid along both sides
// of every aisle where nothing is in the way, painted, and partly filled. Planned once in slices when the game runs;
// after that a frame only copies the cars in view up to 250 m away; parked-far.js has those beyond. Solid for the bike through ctx.posts.
import { flatToXZArray, distSqToSegment, pointInRing, ringBounds, rng, triangulateRings } from '../core/geo.js';
import { Grid } from '../core/spatial.js';
import { lightClass } from '../core/light-rows.js';
import { drape } from '../core/drape.js';
import { cutHoles } from '../core/trenches.js';
import { SERVICE, streetIndex } from '../features/street-index.js';
import { inYard } from '../features/shops/yard-cafes.js';
import { CAR_PARK_GROUND } from '../yards/karralund-lots.js';
import { CHAPMAN_YARD, HEDEN_GARDEN } from '../yards/seen-yards.js';
import { SQUARE_CARS } from '../yards/vasagatan-square.js';
import { WORKS as LAST_WORKS } from '../yards/slatta-damm-last-yards.js';
import { SCHOOL } from '../yards/krokslatt-courts.js';
import { WORKS as TUVE_WORKS } from '../yards/tuve-works-yard.js';
import { WORKS as RINGON_YARD_WORKS } from '../yards/ringon-yards.js';
import { WORKS as OLD_IRON_WORKS } from '../yards/steel-yards.js';
import { WORKS as RINGON_QUAY_WORKS } from '../yards/ringon-quays.js';
import { WORKS as GULLBERG_WORKS } from '../yards/gullberg-concrete.js';
import { WORKS as TUVEVAGEN_WORKS } from '../yards/tuvevagen-works-yard.js';
import { barsOf, doorways } from '../features/elbow-room.js';
import { PART } from './models.js';
import { besideQuay } from './quay-row.js';
import { alongKungstorget, onKungstorget } from './kungstorget.js';
import { onSkanstorget } from './skanstorget.js';
import { kerbParking } from './kerb-parking.js';
import { carParks, CHINK_LIFT, GROUND_LIFT, HARD_LIFT } from './car-park-ground.js';
import { carParkFill, fillKey } from './car-park-fill.js';
import { forgetLines, surveyLines } from './survey-lines.js';
import { boxes, coach, crate, createParkedFar, farReach, HAND_OVER, plainShape } from './parked-far.js';
import { groundY } from '../core/street-height.js';

const BAY = 2.5, DEEP = 5, FRONT = 3;   // m: a bay, and from the middle of the aisle to where it begins
const KERB = 3.2, GAP = 0.7;            // m kept free beside streets with a pavement, and beside other ones
const LIFT = 0.08, TILE = 400;           // m: asphalt of the bays above the ground (the aisles lie a little higher); drawn in tiles
const PAINT_REACH = 130;                // m from the camera
const ROOM = 260, ROOM_NEAR = 16, ROOM_PAINT = 1400; // at a time: cars of a type, those with an interior, painted lines
const NEAR = { standard: 10, cinematic: 45 }, PLAIN = { standard: 45, cinematic: 120 };
const TINY = { standard: 110, cinematic: 230 }, ROOM_TINY = 1500, ROOM_CRATES = 200, ROOM_COACHES = 150; // from here on all are drawn with one of three plain shapes, without a shadow, and from HAND_OVER on by parked-far.js
const PEOPLE = new Set([PART.SKIN, PART.HAIR, PART.SHIRT]);
const PITCH = 5.9, STRIP = 2.05;        // m along the kerb per car, and of the street's width that they take
const ONE_WAY = 2.6;                    // m: half the width of the narrowest street with parked cars, one-way with one lane
const BESIDE = 2.35;                    // m: from the middle of the outermost of several lanes to the kerb, at least, for parked cars there
const CLEAR = 1.8;                       // m: a lay-by so deep keeps its cars out of the way of the others
const SLIM = 1.905;                      // m: the widest car where both kerbs are full, so that others get through between them
const ROAD_Y = 0.14, LANE = 1.05;       // m: top of the asphalt, see roads.js; from the middle of what is left of the street to the middle of a lane
const LAWNS = new Set(['grass', 'playground', 'gravel', 'pitch', 'garden', 'flowerbed', 'pedestrian', 'dog_park', 'track']); // of the landuse layer: no cars
const STRIP_MOST = 5;                    // m: no wider than this, what lies between two rows back to back is paved as well
// Car parks that are asphalt from edge to edge, where the map has lawn between the lanes. World metres.
const OPEN = [[[1334, 720], [1352, 716], [1353, 700], [1378, 703], [1440, 694.5], [1453, 693], [1456, 711], [1477, 708], [1479, 742], [1457, 745], [1455, 757], [1354, 772], [1320, 768], [1320, 760], [1334, 748]]]; // Valhallagatan, south of Valhalla IP
const PATHS = new Set(['footway', 'path', 'pedestrian', 'steps', 'bridleway', 'track', 'unknown']), PATH_HALF = 1.3;

const TRACED = [...RINGON_YARD_WORKS, ...OLD_IRON_WORKS, ...RINGON_QUAY_WORKS, ...GULLBERG_WORKS, ...TUVE_WORKS, ...TUVEVAGEN_WORKS, ...LAST_WORKS, CAR_PARK_GROUND, SCHOOL.flat(), HEDEN_GARDEN, CHAPMAN_YARD, SQUARE_CARS]; // yards where slatta-damm-yard.js, karralund-cars.js and bays.json set out the cars that a photo shows, that of a school, and a restaurant's garden

/** What chance starts from in the street or aisle xz: its place and which way it sets off, not its number, or one more anywhere would change the cars in all that come after it. */
const placeSeed = (h, xz) => (Math.imul(h, 31) + Math.round(xz[0]) * 8191 + Math.round(xz[1]) + Math.round(xz[2]) * 131 + Math.round(xz[3]) * 524287) >>> 0;

/** Generator: finds the bays. filled(key): the share of them with a car, see car-park-fill.js. Returns { cars: [{ x, y, z, rot, pitch, type, paint, looks }], lines: [{ x, y, z, rot, pitch }], rows: [four corners, with key and bays], strips: [four corners, no cars] }. */
function* plan(ctx, segments, landuse, pick, filled, onTrack, survey) {
  const streets = yield* streetIndex(ctx, segments);
  const mapped = segments.filter((s) => s.sc === 'parking_aisle' && !s.tu && !s.br && !s.lv), aisles = mapped.map((s) => flatToXZArray(s.p));
  const cells = new Grid(20), paths = new Grid(20), taken = new Grid(20), trees = new Grid(20), lawns = new Grid(20);
  for (const xz of aisles) for (let i = 0; i + 3 < xz.length; i += 2) {
    cells.insert(1, Math.min(xz[i], xz[i + 2]) - 12, Math.min(xz[i + 1], xz[i + 3]) - 12, Math.max(xz[i], xz[i + 2]) + 12, Math.max(xz[i + 1], xz[i + 3]) + 12);
  }
  yield;
  let n = 0;
  for (const s of segments) { // footpaths, where there are car parks
    if (++n % 3000 === 0) yield;
    if (s.t !== 'road' || s.tu || !(PATHS.has(s.c) || s.c === 'cycleway')) continue;
    for (let i = 0; i + 3 < s.p.length; i += 2) {
      const [ax, az, bx, bz] = [s.p[i] / 10, -s.p[i + 1] / 10, s.p[i + 2] / 10, -s.p[i + 3] / 10];
      if (cells.at(ax, az).length || cells.at(bx, bz).length || cells.at((ax + bx) / 2, (az + bz) / 2).length) {
        paths.insert([ax, az, bx, bz], Math.min(ax, bx) - 2, Math.min(az, bz) - 2, Math.max(ax, bx) + 2, Math.max(az, bz) + 2);
      }
    }
  }
  yield;
  for (const t of ctx.trees?.list || []) {
    if (++n % 5000 === 0) yield;
    if (cells.at(t.x, t.z).length) trees.insert(t, t.x - 1, t.z - 1, t.x + 1, t.z + 1);
  }
  yield;

  for (const { c, r } of landuse) {
    if (++n % 500 === 0) yield;
    if (!LAWNS.has(c)) continue;
    const ring = flatToXZArray(r[0]), b = ringBounds(ring);
    for (let x = b.minx; x < b.maxx + 20; x += 20) for (let z = b.minz; z < b.maxz + 20; z += 20) if (cells.at(x, z).length) lawns.insert(ring, x, z, x, z);
  }
  yield;

  const ground = ctx.groundAt ?? ctx.heightAt, solid = (x, z) => ctx.postAt?.(x, z, 0.5);
  const docks = new Grid(20); // bike-share.js
  for (const s of ctx.bikeShare?.stations || []) docks.insert(s, s.x - 9, s.z - 9, s.x + 9, s.z + 9);
  /** Does the asphalt of that bay (from under the aisle to just behind it) stay clear of the bike-share stations? */
  function clearOfDocks(x, z, nx, nz) {
    const long = 3.3, wide = BAY / 2 + 0.15, room = 0.4, bx = x + nx * 1.8, bz = z + nz * 1.8;
    return !docks.at(bx, bz).some((s) => {
      const ux = Math.sin(s.heading), uz = Math.cos(s.heading), dx = s.x - bx, dz = s.z - bz, c = Math.abs(ux * nx + uz * nz), k = Math.abs(ux * nz - uz * nx);
      return Math.abs(dx * nx + dz * nz) < long + s.halfLen * c + s.halfDepth * k + room && Math.abs(dx * nz - dz * nx) < wide + s.halfLen * k + s.halfDepth * c + room
        && Math.abs(dx * ux + dz * uz) < s.halfLen + long * c + wide * k + room && Math.abs(dx * uz - dz * ux) < s.halfDepth + long * k + wide * c + room;
    });
  }
  /** Is a bay free whose front edge has its middle at x,z and which goes back along (nx, nz)? by: so many m nearer to its aisle than others. */
  function free(x, z, nx, nz, by) {
    const cx = x + nx * DEEP / 2, cz = z + nz * DEEP / 2;
    for (const o of taken.at(cx, cz)) { // boxes apart along one of their own axes?
      const dx = o.x - cx, dz = o.z - cz, c = Math.abs(o.nx * nx + o.nz * nz), s = Math.abs(o.nx * nz - o.nz * nx);
      const long = DEEP / 2 - 0.1, wide = BAY / 2 - 0.1, reach = [long + long * c + wide * s, wide + long * s + wide * c];
      if (Math.abs(dx * nx + dz * nz) < reach[0] && Math.abs(dx * nz - dz * nx) < reach[1]
        && Math.abs(dx * o.nx + dz * o.nz) < reach[0] && Math.abs(dx * o.nz - dz * o.nx) < reach[1]) return false;
    }
    if (inYard(cx, cz) || onSkanstorget(cx, cz) || onKungstorget(cx, cz) || !clearOfDocks(x, z, nx, nz) || ctx.farPaved?.(cx, cz) || onTrack(cx, cz) || TRACED.some((r) => pointInRing(cx, cz, r))) return false; // people sit there; far-yards.js brings the bays of its own yards, traced by hand
    const beside = new Set([-6, 6].flatMap((e) => [-6, 6].flatMap((f) => streets.around(cx + e, cz + f))));
    for (const u of [0.05, DEEP / 2, DEEP - 0.1]) for (const w of [-1, 0, 1]) {
      const px = x + nx * u - nz * w * BAY / 2, pz = z + nz * u + nx * w * BAY / 2;
      for (const p of beside) {
        const r = p.hw + (p.kind === 0 ? KERB : GAP) - (p.kind === SERVICE && Math.abs(p.ux * nx + p.uz * nz) < 0.2 ? by : 0);
        if (distSqToSegment(px, pz, p.ax, p.az, p.bx, p.bz) < r * r) return false;
      }
      for (const [ax, az, bx, bz] of paths.at(px, pz)) if (distSqToSegment(px, pz, ax, az, bx, bz) < PATH_HALF ** 2) return false;
      if (ctx.blockedAt(px, pz)) return false;
    }
    for (const u of [DEEP / 4, DEEP * 3 / 4]) for (const w of [-1, 1]) if (ctx.blockedAt(x + nx * u - nz * w * BAY / 2, z + nz * u + nx * w * BAY / 2)) return false; // a railing slips between the corners
    for (const ring of lawns.at(cx, cz)) if (pointInRing(cx, cz, ring)) return false;
    for (const t of trees.at(cx, cz)) if (Math.abs((t.x - cx) * nx + (t.z - cz) * nz) < DEEP / 2 + 0.4 && Math.abs((t.x - cx) * nz - (t.z - cz) * nx) < BAY / 2 + 0.4) return false;
    for (const u of [0.6, 1.35, 2.1, 2.85, 3.6, 4.35]) for (const w of [-0.7, 0, 0.7]) if (solid(x + nx * u - nz * w, z + nz * u + nx * w)) return false;
    return Math.abs(ground(x, z) - ground(x + nx * DEEP, z + nz * DEEP)) < 0.5 && Math.abs(ground(cx - nz, cz + nx) - ground(cx + nz, cz - nx)) < 0.25;
  }

  const cars = [], lines = [], rows = [];
  for (let k = 0; k < aisles.length; k++) {
    const xz = aisles[k], random = rng(placeSeed(9001, xz)), key = fillKey(mapped[k].p);
    const busy = filled(key) ?? 0.35 + 0.5 * random(); // some car parks are nearly full
    for (let i = 0; i + 3 < xz.length; i += 2) {
      const len = Math.hypot(xz[i + 2] - xz[i], xz[i + 3] - xz[i + 1]), bays = Math.floor(len / BAY);
      if (!bays) continue;
      const ux = (xz[i + 2] - xz[i]) / len, uz = (xz[i + 3] - xz[i + 1]) / len, rest = (len - bays * BAY) / 2;
      for (const side of [-1, 1]) {
        const nx = -uz * side, nz = ux * side;
        const spot = (b, by) => { const at = rest + (b + 0.5) * BAY; return [xz[i] + ux * at + nx * (FRONT - by), xz[i + 1] + uz * at + nz * (FRONT - by)]; };
        // A wall, fence or hedge right behind them: the row lies nearer to the middle of the aisle, all of it alike. One that runs further in: no bay there.
        const by = Array.from({ length: bays }, (_, b) => survey.pushed(...spot(b, 0), nx, nz, DEEP, BAY));
        for (let b = 0, from = 0; b <= bays; b++) if (b === bays || by[b] === Infinity) { by.fill(Math.max(0, ...by.slice(from, b)), from, b); from = b + 1; }
        let row = [];
        for (let b = 0; b <= bays; b++) {
          const at = b < bays && by[b] < Infinity ? spot(b, by[b]) : null;
          if (at && !survey.pushed(...at, nx, nz, DEEP, BAY) && free(...at, nx, nz, by[b])) { row.push(at); continue; }
          if (row.length > 1) fill(row, nx, nz, ux, uz, busy, random, key); // a lone bay is a gap between things, not a car park
          row = [];
        }
        yield;
      }
    }
  }
  return { cars, lines, rows, strips: yield* between() };

  /** What is left between the back of a row and the next row or lane, where nothing grows: four corners each. */
  function* between() {
    const strips = [], bays = new Grid(20), lanes = new Grid(20), reach = STRIP_MOST + 1;
    for (const q of rows) { const xs = [q[0], q[2], q[4], q[6]], zs = [q[1], q[3], q[5], q[7]]; bays.insert(q, Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)); }
    for (const xz of aisles) for (let i = 0; i + 3 < xz.length; i += 2) lanes.insert([xz[i], xz[i + 1], xz[i + 2], xz[i + 3]], Math.min(xz[i], xz[i + 2]) - 2, Math.min(xz[i + 1], xz[i + 3]) - 2, Math.max(xz[i], xz[i + 2]) + 2, Math.max(xz[i + 1], xz[i + 3]) + 2);
    const paved = (x, z) => bays.at(x, z).some((q) => pointInRing(x, z, q)) || lanes.at(x, z).some(([ax, az, bx, bz]) => distSqToSegment(x, z, ax, az, bx, bz) < 2.2);
    for (const q of rows) {
      const [ax, az, bx, bz, cx, cz, dx, dz] = q, len = Math.hypot(bx - ax, bz - az), deep = Math.hypot(dx - ax, dz - az), nx = (dx - ax) / deep, nz = (dz - az) / deep;
      const n = Math.max(1, Math.round(len / BAY));
      let from = -1, most = 0;
      for (let k = 0; k <= n; k++) {
        let gap = 0; // m to the asphalt behind this bay
        if (k < n) {
          const t = (k + 0.5) / n, x = dx + (cx - dx) * t, z = dz + (cz - dz) * t;
          for (let d = 0.2; d < reach && !gap; d += 0.4) {
            const px = x + nx * d, pz = z + nz * d;
            if (paved(px, pz)) gap = d + 0.3;
            else if (ctx.blockedAt(px, pz) || trees.at(px, pz).length || paths.at(px, pz).some((p) => distSqToSegment(px, pz, ...p) < PATH_HALF ** 2)) break;
          }
        }
        if (gap > 0.6) { if (from < 0) from = k; most = Math.max(most, gap); continue; } // up to 0.6 m: they touch already
        if (from >= 0) {
          const at = (i, d) => [dx + ((cx - dx) * i) / n + nx * d, dz + ((cz - dz) * i) / n + nz * d];
          strips.push([...at(from, -0.1), ...at(k, -0.1), ...at(k, most), ...at(from, most)]);
        }
        from = -1; most = 0;
      }
      yield;
    }
    return strips;
  }

  function fill(row, nx, nz, ux, uz, busy, random, key) {
    const out = Math.atan2(nx, nz);
    const line = (x, z) => {
      const y0 = ground(x, z), y1 = ground(x + nx * DEEP, z + nz * DEEP);
      lines.push({ x: x + nx * DEEP / 2, y: (y0 + y1) / 2, z: z + nz * DEEP / 2, rot: out, pitch: Math.atan2(y0 - y1, DEEP) });
    };
    line(row[0][0] - ux * BAY / 2, row[0][1] - uz * BAY / 2);
    const end = BAY / 2 + 0.15, near = 1.5 - FRONT, far = DEEP + 0.15, [a, b] = [row[0], row[row.length - 1]]; // from under the aisle to just behind the bays
    const quad = [[a, -end, near], [b, end, near], [b, end, far], [a, -end, far]].flatMap(([[x, z], along, deep]) => [x + ux * along + nx * deep, z + uz * along + nz * deep]);
    rows.push(Object.assign(quad, { key, bays: row.length })); // for pipeline/car_park_bays.mjs
    for (const [x, z] of row) {
      line(x + ux * BAY / 2, z + uz * BAY / 2);
      const bay = { x: x + nx * DEEP / 2, z: z + nz * DEEP / 2, nx, nz };
      taken.insert(bay, bay.x - 5.6, bay.z - 5.6, bay.x + 5.6, bay.z + 5.6);
      if (random() > busy) continue;
      const { type, paint } = pick(random), aside = (random() - 0.5) * 0.3, nose = random() < 0.72;
      const deep = Math.min(DEEP / 2 + (random() - 0.5) * 0.5, DEEP - 0.1 - type.length / 2); // long ones stick out into the aisle
      const rot = out + (nose ? 0 : Math.PI) + (random() - 0.5) * 0.05, cx = x + nx * deep + ux * aside, cz = z + nz * deep + uz * aside;
      const s = Math.sin(rot), c = Math.cos(rot), half = type.wheelbase / 2, front = ground(cx + s * half, cz + c * half), back = ground(cx - s * half, cz - c * half);
      const left = ground(cx + c * 0.8, cz - s * 0.8), right = ground(cx - c * 0.8, cz + s * 0.8);
      const looks = random(), w = type.width / 2;
      let wall = false; // the corners of the bay are free, but a thin wall may run between them, along the car
      for (let e = -w; !wall && e <= w; e += 0.24) wall = !!ctx.blockedAt(cx + e * c, cz - e * s);
      for (const e of [-w, w]) for (const u of [-type.length / 2, type.length / 2]) wall ||= !!ctx.blockedAt(cx + s * u + c * e, cz + c * u - s * e); // the glass of a shelter
      if (wall) continue;
      cars.push({ x: cx, z: cz, y: (front + back) / 2, rot, pitch: -Math.atan2(front - back, half * 2), roll: Math.atan2(left - right, 1.6), type, paint, looks });
    }
  }
}

/** What is recorded about the left and the right kerb of a lane, [left, right] as in kerb-parking.js; 1 if there are cars anywhere along it. */
function sidesOf({ xz, cum, length }, recorded) {
  const most = [-1, -1];
  for (let s = 14, i = 0; recorded && s < length - 13; s += 10) {
    while (i < cum.length - 2 && cum[i + 1] < s) i++;
    const l = cum[i + 1] - cum[i] || 1, ux = (xz[2 * i + 2] - xz[2 * i]) / l, uz = (xz[2 * i + 3] - xz[2 * i + 1]) / l;
    const here = recorded(xz[2 * i] + ux * (s - cum[i]), xz[2 * i + 1] + uz * (s - cum[i]), ux, uz);
    if (here) for (const k of [0, 1]) most[k] = Math.max(most[k], here[k]);
  }
  return most;
}

/** How far the kerb steps back for a lay-by (pipeline/lay_bys.py) beside the point mx,mz of a street: 0 without one, NaN where a car would stand across the end of it. */
function layBy(streets, mx, mz, ux, uz, nx, nz, half) {
  const deep = [-2.7, 0, 2.7].map((e) => {
    const x = mx + ux * e, z = mz + uz * e, p = streets.around(x + nx * (half + 0.3), z + nz * (half + 0.3)).find((o) => o.cls === 'layby' && distSqToSegment(x + nx * (half + 0.3), z + nz * (half + 0.3), o.ax, o.az, o.bx, o.bz) < o.hw * o.hw);
    return p ? Math.sqrt(distSqToSegment(x, z, p.ax, p.az, p.bx, p.bz)) + p.hw - half : 0;
  });
  return Math.max(...deep) - Math.min(...deep) > 0.2 ? NaN : Math.min(...deep);
}

/** Is there a lay-by beside a lane, at its right kerb or, where it is the only one, at either? */
function hasLayBy(streets, { xz, reverse, half }) {
  for (let i = 0; i + 3 < xz.length; i += 2) {
    const dx = xz[i + 2] - xz[i], dz = xz[i + 3] - xz[i + 1], l = Math.hypot(dx, dz) || 1, ux = dx / l, uz = dz / l;
    for (let s = 0; s < l; s += 5) for (const side of reverse ? [1] : [1, -1]) if (layBy(streets, xz[i] + ux * s, xz[i + 1] + uz * s, ux, uz, -uz * side, ux * side, half) >= CLEAR) return true;
  }
  return false;
}

/**
 * Generator: cars along the streets, facing the way the traffic goes, at the kerbs where the map records them (`recorded`: kerb-parking.js).
 * Residential streets that it says nothing about have them at one kerb, the right one where the street is one-way,
 * or at both where it is one-way between rows of houses, as beside Avenyn (docs/reference/cars-and-traffic.md). `lanes`: of the traffic's network.
 * Narrower ones, under 6.4 m, only have them where the map says so and the street is one-way.
 * Returns { cars, moved: [[lane, offset, rows]] }: how far from the middle of the street the lanes run beside those rows, to leave room.
 */
function* kerbs(ctx, segments, lanes, pick, recorded) {
  const streets = yield* streetIndex(ctx, segments), ground = ctx.groundAt ?? ctx.heightAt;
  const cars = [], moved = [], solid = (x, z) => ctx.postAt?.(x, z, 0.4);
  const isPath = (s) => PATHS.has(s.cls);
  let n = 0, passed = 0;
  for (const lane of lanes) {
    const { xz, cum, length, half, seg } = lane;
    if (seg.no || half < ONE_WAY || lane.bridge || lane.highway || lane.internal || seg.lv || length < 32) continue;
    const homes = seg.c === 'residential', sides = sidesOf(lane, recorded), cars1 = sides[1] === 1, cars0 = !lane.reverse && sides[0] === 1; // at its right and at its left kerb
    let bare = half - lane.laneGap < BESIDE || (half < 3.2 && (lane.reverse || cars1 === cars0)) // so narrow only where the map records them, at one kerb
      || (!cars1 && !cars0 && (!homes || sides[1] === 0 || lane.stops.length || lane.reverse?.stops.length)); // cars in its lay-bys only
    if (bare && !hasLayBy(streets, lane)) {
      if (++passed % 100 === 0) yield;
      continue;
    }
    const over = ctx.bays && besideQuay(lane); // the row along the canal: nobody at the kerbs
    if (over && !bare) moved.push([lane, over, [[14, length - 12]]]);
    if (typeof over === 'number') continue;
    // The same side along a whole street: by its name and the way it runs, whichever way it was drawn.
    const ex = xz[xz.length - 2] - xz[0], ez = xz[xz.length - 1] - xz[1], east = ex + 0.3 * ez > 0;
    let h = 7;
    for (const c of seg.n || `${Math.round(Math.abs(ex))}`) h = (Math.imul(h, 31) + c.charCodeAt(0)) | 0;
    if (!bare && lane.reverse && (cars1 && sides[0] !== 1 ? false : sides[0] === 1 && !cars1 || ((h >> 3) & 1) !== (east ? 1 : 0))) { // its other lane has the cars
      if (!hasLayBy(streets, lane)) continue;
      bare = true;
    }
    if (!bare) n++;
    const random = rng(placeSeed(h, xz)), mood = 0.75 + 0.35 * random(), from = 12, to = length - 13; // the lanes need the ends to move over, see offsetAt in traffic.js
    const way = (i) => Math.atan2(xz[2 * i + 2] - xz[2 * i], xz[2 * i + 3] - xz[2 * i + 1]);
    const apart = homes ? LANE : Math.max(LANE, (2 * half - STRIP) / 4); // m from the middle of what is left of the street to that of a lane
    const rows = [];                               // from, to: where they stand along this lane
    const houses = (mx, mz, nx, nz) => [3.5, 5, 8, 11].find((d) => ctx.blockedAt(mx + nx * (half + d), mz + nz * (half + d)));
    let i = 0, seen = 0, lined = 0;
    if (!bare && !lane.reverse && !cars1 && !cars0) for (let s = from; s < to; s += 8) {
      while (i < cum.length - 2 && cum[i + 1] < s) i++;
      const a = way(i), mx = xz[2 * i] + Math.sin(a) * (s - cum[i]), mz = xz[2 * i + 1] + Math.cos(a) * (s - cum[i]);
      seen++;
      if (houses(mx, mz, -Math.cos(a), Math.sin(a)) <= 8 && houses(mx, mz, Math.cos(a), -Math.sin(a)) <= 8) lined++;
    }
    const both = !bare && (lined > seen * 0.5 || (cars1 && cars0)), slim = both && half < 3.6;
    for (const side of both || (bare && !lane.reverse) ? [1, -1] : cars0 && !bare ? [-1] : [1]) for (let s = (i = 0, from)  + PITCH / 2 + random() * 2; s < to - PITCH / 2; s += PITCH) {
      if (lane.zebras.some((z) => s > z - 13 && s < z + 7)) continue; // ten metres before a zebra must be free
      if (lane.stops.some((b) => s > b - 24 && s < b + 14) || lane.reverse?.stops.some((b) => length - s > b - 24 && length - s < b + 14)) continue; // buses
      while (i < cum.length - 2 && cum[i + 1] < s) i++;
      let j = i, k = i; // in a bend only if it is slight: those who drive past swing out
      while (j > 0 && cum[j] > s - 10) j--;
      while (k < cum.length - 2 && cum[k + 1] < s + 10) k++;
      const l = cum[i + 1] - cum[i], ux = (xz[2 * i + 2] - xz[2 * i]) / l, uz = (xz[2 * i + 3] - xz[2 * i + 1]) / l, nx = -uz * side, nz = ux * side; // n: to the kerb, on the right for side 1
      const mx = xz[2 * i] + ux * (s - cum[i]), mz = xz[2 * i + 1] + uz * (s - cum[i]), bay = layBy(streets, mx, mz, ux, uz, nx, nz, half);
      if (Number.isNaN(bay) || (bare && bay < CLEAR)) continue;
      if (Math.cos(way(j) - way(k)) < (bay >= CLEAR ? 0.94 : 0.985)) continue;
      let car = pick(random);
      for (let t = 0; slim && car.type.width > SLIM && t < 20; t++) car = pick(random);
      if (slim && car.type.width > SLIM) continue;
      const { type, paint } = car, out = half + bay - (both ? 0.03 : 0.09) - type.width / 2 - random() * (both ? 0.02 : 0.09), x = mx + nx * out, z = mz + nz * out;
      const known = recorded?.(mx, mz, ux, uz)?.[side === 1 ? 1 : 0] ?? -1;
      if (known === 0 || (known < 0 && !homes && bay < CLEAR)) continue;
      if ([-3, 0, 3].some((e) => ctx.bays?.mouth(mx + ux * e + nx * (half + 0.3), mz + uz * e + nz * (half + 0.3)))) continue; // bays there
      const wall = houses(mx, mz, nx, nz);
      if (random() > (known === 1 ? 0.92 : bay >= CLEAR ? 0.7 : mood * (both && wall <= 8 ? 1 : wall <= 5 ? 0.9 : wall ? 0.4 : 0.12))) continue; // full where the houses stand at the pavement, few among villas
      let clear = !ctx.roofAt?.(x, z) && !streets.inBikeLane(x, z) && !ctx.nearestRoad(x, z, 2.6, isPath);
      const wide = type.width / 2, long = type.length / 2; // its sides and corners: some houses stand right at the kerb
      // Those who drive past move over to the other side: no parking where a house stands in their way there, see walls.js.
      const past = (lane.reverse ? apart : 0) + STRIP / 2 + 1.25;
      if (!both && bay < CLEAR) for (let e = -14; clear && e <= 14; e += 2) for (const d of [past, past - 0.8]) clear &&= ctx.blockedAt(mx + ux * e - nx * d, mz + uz * e - nz * d)?.kind !== 'building';
      for (const w of [wide, -wide]) for (const e of [-long, 0, long]) clear &&= !ctx.blockedAt(x + ux * e + nx * w, z + uz * e + nz * w);
      for (const e of [-2.4, 0, 2.4]) {
        const px = x + ux * e, pz = z + uz * e;
        if (!clear) break;
        if (ctx.blockedAt(px, pz) || solid(px, pz)) { clear = false; break; }
        for (const p of streets.around(px, pz)) {
          const d = Math.sqrt(distSqToSegment(px, pz, p.ax, p.az, p.bx, p.bz));
          if (Math.abs(p.ux * ux + p.uz * uz) > 0.95 && p.cls === seg.c && Math.abs(d - out) < 0.5) continue; // this very street
          if (bay && p.cls === 'layby') continue;
          const beside = bay >= CLEAR && p.cls === 'cycleway' && Math.abs(p.ux * ux + p.uz * uz) > 0.95; // a path along the bay begins at its kerb, or as a painted lane at its other edge
          if (d < p.hw + (beside ? wide + 0.05 : 1.4)) { clear = false; break; }
        }
      }
      if (!clear) continue;
      const rot = Math.atan2(ux, uz) + (random() - 0.5) * 0.03, f = type.wheelbase / 2, front = ground(x + ux * f, z + uz * f), back = ground(x - ux * f, z - uz * f);
      const left = ground(x + uz * 0.8, z - ux * 0.8), right = ground(x - uz * 0.8, z + ux * 0.8);
      cars.push({ x, z, y: (front + back) / 2 + ROAD_Y - LIFT, rot, pitch: -Math.atan2(front - back, 2 * f), roll: Math.atan2(left - right, 1.6), type, paint, looks: random(), kerb: true });
      if (bay >= CLEAR) { // nobody has to move over for those, but whoever gives way to somebody else must not hit them
        (lane.bays ??= []).push({ s, side, room: out - wide }); // m from the middle of the street
        continue;
      }
      const last = rows[rows.length - 1];
      if (last && s - 4.5 - last[1] < 10) last[1] = s + 4.5; else rows.push([s - 4.5, s + 4.5]);
    }
    if (rows.length && !lane.reverse) moved.push([lane, both ? 0 : cars0 ? STRIP / 2 : -STRIP / 2, rows]); // one-way: the middle of what is left
    else if (rows.length) moved.push([lane, apart - STRIP / 2, rows], [lane.reverse, apart + STRIP / 2, rows.map(([a, b]) => [length - b, length - a])]);
    if (n % 4 === 0) yield;
  }
  return { cars, moved };
}

/** Float32Arrays end to end. */
function joined(arrays) {
  if (arrays.length === 1) return arrays[0];
  const all = new Float32Array(arrays.reduce((n, a) => n + a.length, 0));
  let at = 0;
  for (const a of arrays) { all.set(a, at); at += a.length; }
  return all;
}

/**
 * `models(type)`: { near: [body, glass], far: [mesh], plain: [mesh] } of the moving cars, whose shapes and materials are shared.
 * `pick(random)`: a type and its paint. Returns { planning, step(): one bit of the planning, for ctx.spare(),
 * draw(): once per frame, moved: see kerbs }.
 */
export function createParked(ctx, segments, landuse, lanes, models, pick) {
  const { THREE } = ctx, grid = new Grid(60), sets = new Map();
  const near2 = NEAR[ctx.quality] ?? NEAR.standard, plain = PLAIN[ctx.quality] ?? PLAIN.standard, tiny = TINY[ctx.quality] ?? TINY.standard;
  let blocks = [], recorded, outlined, filled, onTrack;
  kerbParking().then((at) => { recorded = at; }, (e) => { recorded = null; console.warn(e.message); });
  carParks(landuse).then((at) => { outlined = at; }, (e) => { outlined = null; console.warn('car-parks.json:', e.message); });
  carParkFill().then((of) => { filled = of; }, (e) => { filled = () => undefined; console.warn(e.message); });
  Promise.resolve(ctx.farTracks).then((at) => { onTrack = at ?? (() => false); }, () => { onTrack = () => false; }); // beyond-rails.js; without its lines there are no tracks to keep clear
  const paved = [], moved = [];
  let work = build(), far = [], lines = null, paintGrid = null, around = [], last = new THREE.Vector3(Infinity, 0, 0), seen = '', clear = 0;
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), R = new THREE.Euler(0, 0, 0, 'YXZ'), P = new THREE.Vector3(), S = new THREE.Vector3();
  const looking = new THREE.Vector3();

  /** Where each car and each line stands, 16 numbers from its `at` on: one long list, for an array each is far more memory than the numbers. */
  let matrices;
  const place = (o, y, i) => { o.at = i * 16; M.compose(P.set(o.x, o.y + y, o.z), Q.setFromEuler(R.set(o.pitch, o.rot, o.roll || 0)), S.set(1, 1, o.long ?? 1)).toArray(matrices, o.at); };

  /** The same shape as a moving car, with nobody in it. */
  function empty(mesh, room) {
    const from = mesh.geometry, geo = new THREE.BufferGeometry(), { part, position } = from.attributes;
    for (const [name, a] of Object.entries(from.attributes)) if (!a.isInstancedBufferAttribute) geo.setAttribute(name, a);
    const index = from.index?.array, count = index ? index.length : position.count, kept = [];
    for (let i = 0; i < count; i += 3) {
      const a = index ? index[i] : i;
      if (!PEOPLE.has(part.getX(a))) kept.push(a, index ? index[i + 1] : i + 1, index ? index[i + 2] : i + 2);
    }
    geo.setIndex(kept);
    const motion = new Float32Array(room * 4);
    for (let i = 0; i < room; i++) motion[i * 4] = -1; // lamps off, see vehicleShader
    geo.setAttribute('motion', new THREE.InstancedBufferAttribute(motion, 4));
    geo.setAttribute('looks', new THREE.InstancedBufferAttribute(new Float32Array(room), 1).setUsage(THREE.DynamicDrawUsage));
    const m = new THREE.InstancedMesh(geo, mesh.material, room);
    m.name = mesh.name.replace('traffic-', 'parked-');
    m.setColorAt(0, new THREE.Color(1, 1, 1));
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.instanceColor.setUsage(THREE.DynamicDrawUsage);
    m.count = 0; m.visible = false; m.frustumCulled = false; // instances surround the camera
    m.castShadow = mesh.castShadow; m.receiveShadow = true; m.renderOrder = mesh.renderOrder ?? 0;
    ctx.scene.add(m);
    return m;
  }

  /** Cuts the ways down to tunnels out of it, as terrain-trenches.js does with the ground. */
  function open(geo) {
    const { center: c, radius } = geo.boundingSphere, holes = (ctx.trenches?.holes ?? []).filter((h) => Math.hypot(h[0] - c.x, h[1] - c.z) < radius + 40);
    const names = ['position', 'normal', 'color'], made = holes.length && cutHoles(holes, names.map((n) => ({ array: geo.attributes[n].array, size: 3 })), [Uint32Array.from({ length: geo.attributes.position.count }, (_, i) => i)]);
    if (!made) return;
    names.forEach((n, i) => geo.setAttribute(n, new THREE.BufferAttribute(made.attrs[i], 3)));
    geo.setIndex(new THREE.BufferAttribute(made.lists[0], 1));
  }

  /** The asphalt under the bays, and of whole car parks (`areas`: rings of each) and other hard ground (`hard`), and the small holes of junctions (`chinks`), but not across the way down to a tunnel: what the map shows as lawn or yard is paved. Of the streets' own material, and named like them: that keeps the grass away. */
  function* lay(rows, areas, hard, chinks) {
    const streets = ctx.scene.getObjectByName('roads'), material = streets?.material ?? streets?.children[0]?.material;
    if (!material || !ctx.terrain) return;
    const tiles = new Map(), { r, g, b } = new THREE.Color('#4b4e53');
    for (const q of rows) {
      const key = `${Math.floor(q[0] / TILE)},${Math.floor(q[1] / TILE)}`;
      if (!tiles.has(key)) tiles.set(key, []);
      const flip = (q[2] - q[0]) * (q[5] - q[1]) - (q[3] - q[1]) * (q[4] - q[0]) > 0; // seen from above, always the same way round
      for (const i of flip ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3]) tiles.get(key).push(q[2 * i], 0, q[2 * i + 1]);
    }
    for (const ring of OPEN) tiles.set(ring, triangulateRings([ring.flatMap(([x, z]) => [x * 10, -z * 10])], 0));
    // The car parks themselves, below the bays.
    const parks = new Map(), lowest = new Map(), between = new Map();
    let n = 0;
    for (const [list, low] of [[areas, parks], [hard, lowest], [chinks, between]]) for (const rings of list) {
      const key = `${Math.floor(rings[0][0] / 10 / TILE)},${Math.floor(-rings[0][1] / 10 / TILE)}`;
      if (!low.has(key)) low.set(key, []);
      for (const v of triangulateRings(rings, 0)) low.get(key).push(v);
      if (++n % 20 === 0) yield;
    }
    for (const key of new Set([...lowest.keys(), ...parks.keys(), ...between.keys(), ...tiles.keys()])) { // one mesh per tile
      const parts = [];
      for (const [flat, lift, tol = lift / 2] of [[lowest.get(key), HARD_LIFT, 0.025], [parks.get(key), GROUND_LIFT], [between.get(key), CHINK_LIFT, 0.02], [tiles.get(key), LIFT]]) {
        if (!flat) continue;
        parts.push(drape({ position: flat, color: null, lift, tol }, ctx.terrain));
        yield;
      }
      const made = { position: joined(parts.map((p) => p.position)), normal: joined(parts.map((p) => p.normal)) }, geo = new THREE.BufferGeometry();
      const color = new Float32Array(made.position.length);
      for (let i = 0; i < color.length; i += 3) { color[i] = r; color[i + 1] = g; color[i + 2] = b; }
      for (const [name, a] of [['position', made.position], ['normal', made.normal], ['color', color]]) geo.setAttribute(name, new THREE.BufferAttribute(a, 3));
      geo.computeBoundingSphere();
      open(geo);
      const m = new THREE.Mesh(geo, material);
      m.name = 'roads'; m.receiveShadow = true;
      ctx.scene.add(m);
      paved.push(m);
      yield;
    }
  }

  /** The footprint of a car, as ctx.posts wants it. */
  const barOf = ({ solidFrom, type: { length, width, spec } }) => [[0, solidFrom ?? spec.solidFrom ?? 0.75 * width - length / 2, 0, length / 2 - 0.75 * width, width / 2 - 0.08]];

  function* build() {
    while (ctx.baysComing || recorded === undefined || outlined === undefined || !filled || !onTrack) yield 'wait'; // parking-bays.js
    const survey = yield* surveyLines(ctx), found = yield* plan(ctx, segments, landuse, pick, filled, onTrack, survey), along = yield* kerbs(ctx, segments, lanes, pick, recorded), me = ctx.player.position;
    found.filled = filled;
    ctx.stats.parkedAtKerb = along.cars.length;
    for (const c of along.cars) if (Math.hypot(c.x - me.x, c.z - me.z) > 6) found.cars.push(c); // not on top of the rider
    for (const more of ctx.parking) yield* more(found.cars, pick, found); // see car-meets.js and parking-bays.js
    const inDoorway = yield* doorways(ctx); // nobody parks in front of a door
    found.cars = found.cars.filter((c) => !barsOf(c, barOf(c)).some(inDoorway) && (c.kerb || !survey.under(c))); // a line at a kerb is drawn behind the pavement of the game
    forgetLines();
    const stand = new Grid(8);
    let n = 0;
    matrices = new Float32Array(16 * (found.cars.length + found.lines.length));
    for (const c of found.cars) {
      place(c, LIFT, n);
      grid.insert(c, c.x, c.z, c.x, c.z);
      const half = Math.hypot(c.type.width, c.type.length) / 2; // whichever way it stands
      stand.insert(c, c.x - half, c.z - half, c.x + half, c.z + half);
      if (++n % 200 === 0) yield;
    }
    /** The parked car at (x, z) and about height y, or less than `grow` m beside there; or null. For landings: to the riding bike they are ctx.posts, and ctx.blockedAt does not know them. */
    ctx.parkedAt = (x, z, y, grow = 0) => stand.near(x, z, grow).find((c) => {
      const dx = x - c.x, dz = z - c.z, s = Math.sin(c.rot), k = Math.cos(c.rot);
      return Math.abs(y - c.y) < 2.5 && Math.abs(dx * s + dz * k) < c.type.length / 2 + grow && Math.abs(dz * s - dx * k) < c.type.width / 2 + grow;
    }) ?? null;
    paintGrid = new Grid(60);
    for (const l of found.lines) {
      place(l, LIFT + 0.03, n);
      paintGrid.insert(l, l.x, l.z, l.x, l.z);
      if (++n % 200 === 0) yield;
    }
    yield* shapes(new Set(found.cars.map((c) => c.type)));
    far = yield* createParkedFar(ctx, found.cars, matrices, (type) => sets.get(type).size);
    const asphalt = [...found.rows, ...found.strips];
    yield* lay(asphalt, outlined?.areas ?? [], outlined?.hard ?? [], outlined?.chinks ?? []);
    const bays = new Grid(20);
    for (const q of asphalt) bays.insert(q, Math.min(q[0], q[2], q[4], q[6]), Math.min(q[1], q[3], q[5], q[7]), Math.max(q[0], q[2], q[4], q[6]), Math.max(q[1], q[3], q[5], q[7]));
    /** How far the asphalt under the bays, or of the car park round them, lies above ctx.heightAt; 0: none here. */
    ctx.baysAt = (x, z) => {
      if (bays.at(x, z).some((q) => pointInRing(x, z, q))) return LIFT;
      return outlined?.on(x, z) ?? 0;
    };
    ctx.bayRows = found.rows; // four corners each, the last two at the back: yards/place.js plants hedges there
    lines = paintedLines(ctx, ROOM_PAINT);
    ctx.scene.add(lines);
    const Shade = lightClass('x', 'z', 'top', 'w', 'l', 'turn', 'dark'), shade = found.cars.map((c) => new Shade(c.x, c.z, c.y + LIFT, c.type.width / 2 - 0.12, c.type.length / 2 - 0.1, c.rot, 0.88)); // for sky-contact.js
    Shade.trim();
    ctx.posts.push({ kind: 'vehicle', foot: groundY, shade, items: found.cars.filter((c) => !c.onRoof), parts: barOf });
    const above = found.cars.filter((c) => c.onRoof); // roof-cars.js: the bike passes under them
    if (above.length) ctx.posts.push({ kind: 'vehicle', shade: [], items: above, parts: barOf, onDeck: true });
    ctx.stats.parked = found.cars.length;
    ctx.mark('parked');
    last.x = Infinity;
    moved.push(...along.moved, ...lanes.filter((l) => alongKungstorget(l) && !along.moved.some(([lane]) => lane === l)).map((l) => [l, l.offset])); // there they stay where they are, but nobody pulls over
  }

  /** Generator: the shapes, one at a time. */
  function* shapes(types) {
    for (const type of types) {
      const from = models(type), s = { far: [empty(from.far[0], ROOM)], plain: [empty(from.plain[0], ROOM)], near: [] };
      sets.set(type, s);
      yield;
      while (!from.near) yield 'wait'; // its shaders are being compiled
      s.near = from.near.map((m) => empty(m, ROOM_NEAR));
      const { min, max } = (from.plain[0].geometry.boundingBox || (from.plain[0].geometry.computeBoundingBox(), from.plain[0].geometry.boundingBox));
      s.size = [type.width / 1.8, (max.y - min.y) / 1.5, type.length / 4.6];
      yield;
    }
    const { material, renderOrder } = models([...types][0]).plain[0], plainest = (name, made, room) => empty({ name, geometry: block(THREE, made), material, castShadow: false, renderOrder }, room);
    blocks = [plainest('traffic-blocks', car(), ROOM_TINY), plainest('traffic-crates', crate(), ROOM_CRATES), plainest('traffic-coaches', coach(), ROOM_COACHES)]; // the second of what is as high as a lorry, the third of buses
  }

  return {
    moved,
    /** Still planning? */
    get planning() { return !!work; },
    step() {
      const { done, value } = work.next();
      if (done) work = null;
      return done || value === 'wait';
    },
    draw() {
      if (work) return;
      const eye = ctx.camera.position;
      ctx.camera.getWorldDirection(looking);
      const fog = Math.ceil((ctx.scene.fog?.far ?? 1e4) / 100) * 100; // m: rain comes and goes while the camera stands still
      const key = [fog, eye.x, eye.y, eye.z].map((v) => Math.round(v * 2)).join() + [looking.x, looking.z].map((v) => Math.round(v * 40)).join();
      if (key === seen) return;
      seen = key;
      if (fog !== clear || last.distanceToSquared(eye) > 100) {
        clear = fog; last.copy(eye);
        const reach = Math.min(farReach(eye.y - ctx.heightAt(eye.x, eye.z)), fog);
        for (const m of [...paved, ...far]) { const { center, radius } = m.boundingSphere ?? m.geometry.boundingSphere; m.visible = Math.hypot(center.x - eye.x, center.z - eye.z) < radius + reach; } // an InstancedMesh has a sphere of its own, round all its cars
        around = grid.near(eye.x, eye.z, HAND_OVER + 12);
        lines.fill(paintGrid.near(eye.x, eye.z, PAINT_REACH + 12), matrices, eye, PAINT_REACH + 12);
      }
      for (const s of sets.values()) for (const level of [s.near, s.far, s.plain]) for (const m of level) m.count = 0;
      for (const m of blocks) m.count = 0;
      const flat = Math.hypot(looking.x, looking.z) || 1, lx = looking.x / flat, lz = looking.z / flat, up = Math.tan(ctx.camera.fov * Math.PI / 360), side = up * ctx.camera.aspect;
      const corner = flat - up * Math.abs(looking.y), half = corner > 0 ? corner / Math.hypot(1, up, side) - 0.1 : -2; // the cosine at the corners of the picture, and a little for shadows; looking down: all around
      for (const c of around) {
        const dx = c.x - eye.x, dz = c.z - eye.z, away = Math.hypot(dx, dz, c.y - eye.y);
        if (away >= HAND_OVER || (away > 45 && dx * lx + dz * lz < half * away)) continue; // behind the camera only shadows matter
        const s = sets.get(c.type);
        if (away > tiny) {
          const m = blocks[plainShape(c.type.spec)];
          if (m.count === m.instanceMatrix.count) continue; // full
          const i = m.count++, to = m.instanceMatrix.array;
          for (let k = 0; k < 16; k++) to[i * 16 + k] = matrices[c.at + k] * (k < 12 ? s.size[k >> 2] : 1);
          m.setColorAt(i, c.farPaint ?? c.paint);
          m.geometry.attributes.looks.setX(i, c.looks);
          continue;
        }
        const level = away < near2 && dx * lx + dz * lz > -2 && s.near[0].count < ROOM_NEAR ? s.near : away > plain ? s.plain : s.far;
        for (const m of level) {
          if (m.count >= ROOM) continue;
          const i = m.count++;
          copyMatrix(m, i, matrices, c.at);
          m.setColorAt(i, c.paint);
          m.geometry.attributes.looks.setX(i, c.looks);
        }
      }
      let drawn = 0;
      for (const m of [...blocks, ...[...sets.values()].flatMap((s) => [...s.near, ...s.far, ...s.plain])]) {
        if (!(m.visible = m.count > 0)) continue;
        drawn += m.count;
        for (const a of [m.instanceMatrix, m.instanceColor, m.geometry.attributes.looks]) { a.clearUpdateRanges(); a.addUpdateRange(0, m.count * a.itemSize); a.needsUpdate = true; }
      }
      ctx.stats.parkedDrawn = drawn;
    },
  };
}

/** A car of 4.6 x 1.8 x 1.5 m seen from afar: body, dark windows all around, roof, wheels. */
function car() {
  const made = boxes(), { box } = made;
  for (const z of [-1.35, 1.38]) box([0.9, z - 0.32, z + 0.32, 0], [0.905, z - 0.3, z + 0.3, 0.6], 0.012, PART.FIXED, false);
  box([0.84, -2.2, 2.2, 0.2], [0.89, -2.3, 2.28, 0.55], 1, PART.PAINTED, false);
  box([0.89, -2.3, 2.28, 0.55], [0.84, -2.22, 2.1, 0.92], 1, PART.PAINTED);
  box([0.8, -2.15, 1.05, 0.92], [0.64, -1.85, 0.3, 1.42], 0.01, PART.GLOSSY, false);
  box([0.64, -1.85, 0.3, 1.42], [0.56, -1.75, 0.15, 1.5], 1, PART.PAINTED);
  return made;
}

function block(THREE, { position, normal, color, part }) {
  const geo = new THREE.BufferGeometry();
  for (const [name, a, size] of [['position', position, 3], ['normal', normal, 3], ['color', color, 3], ['part', part, 1], ['hub', new Float32Array(position.length), 3]]) geo.setAttribute(name, new THREE.Float32BufferAttribute(a, size));
  return geo;
}

/** Copies the matrix that begins at `at` in `from` to place i of an InstancedMesh. By hand: subarray() would make an object each time. */
function copyMatrix(mesh, i, from, at) {
  const to = mesh.instanceMatrix.array;
  for (let k = 0; k < 16; k++) to[i * 16 + k] = from[at + k];
}

/** The white lines between the bays: thin, worn, one draw call. */
function paintedLines(ctx, room) {
  const { THREE } = ctx, geo = new THREE.PlaneGeometry(0.1, DEEP, 1, 1).rotateX(-Math.PI / 2);
  const mat = new THREE.MeshLambertMaterial({ name: 'bay-lines', color: '#b9b7ae', transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -6 });
  mat.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvAt = vec3((modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xz, -mvPosition.z);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vAt;
      float spot(vec2 c) { return fract(sin(dot(c, vec2(127.1, 311.7))) * 43758.5453); }
      float worn(vec2 p) { vec2 i = floor(p), f = fract(p); f *= f * (3.0 - 2.0 * f); return mix(mix(spot(i), spot(i + vec2(1, 0)), f.x), mix(spot(i + vec2(0, 1)), spot(i + 1.0), f.x), f.y); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      float wear = 0.5 * worn(vAt.xy * 1.3) + 0.3 * worn(vAt.xy * 9.0) + 0.2 * worn(vAt.xy * 37.0);
      diffuseColor.a *= 0.75 * smoothstep(0.3, 0.55, wear) * (1.0 - smoothstep(${(PAINT_REACH * 0.5).toFixed(1)}, ${PAINT_REACH.toFixed(1)}, vAt.z));`);
  };
  const mesh = new THREE.InstancedMesh(geo, mat, room);
  mesh.name = 'parked-lines';
  mesh.count = 0; mesh.frustumCulled = false; mesh.receiveShadow = true;
  mesh.fill = (items, matrices, eye, reach) => {
    let n = 0;
    for (const l of items) if (n < room && Math.hypot(l.x - eye.x, l.z - eye.z) < reach) copyMatrix(mesh, n++, matrices, l.at);
    mesh.count = n; mesh.visible = n > 0; mesh.instanceMatrix.needsUpdate = true;
  };
  return mesh;
}
