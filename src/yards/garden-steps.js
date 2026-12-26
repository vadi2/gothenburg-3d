// Stairs in gardens and yards where the city has surveyed them (pipeline/garden_steps.py): where they are, how wide, how long and how far they climb.
// How many steps they have and what they are made of is a guess. plot-edges.js draws them, one instance for each step.
import { Grid } from '../core/spatial.js';

const RISER = 0.16, TREAD = 0.26; // m, of a step: about how high, at least how deep
const PROUD = 0.45;  // m that a stair may end over the game's ground, which is smoother than the real one: half of what is missing, as with the walls beside it
const OVER = 0.05;   // m that a step stands over the ground at least
const FALLS = 0.15;  // m: where the game's ground falls more than that the way a stair climbs, it is left out
const CLIMBS = 0.35, ANYWAY = new Set(['Överås', 'Änggården']); // where the game's ground climbs less than this part of a stair it would lie as slabs in a lawn, and is left out, but not in these districts
const TILT = 0.6;    // m: where the game's ground rises more than that across a stair, it is left out
const INSIDE = 0.25, CROSSES = 0.6; // m: a wall that far inside a stair for more than that does not go with it; one that ends at its side does
const LEAVES = 0.4;  // m: none this close to the middle of a hedge
const AT_DOOR = 1.3; // m
const STONE = [[0.4, 0.4, 0.39], [0.34, 0.335, 0.33], [0.46, 0.45, 0.43]]; // granite, older granite, concrete. Linear.
export const DEEP = 0.34, DOWN = 0.5; // m: the step that is scaled, and how far down it goes
const spot = (f, along, across = 0) => [f.x0 + f.dx * along - f.dz * across, f.z0 + f.dz * along + f.dx * across]; // m from the middle of the lower edge of a flight

/** Generator. edges: rows of the walls, fences and hedges there. post(x, z, r): is a lamp or a trunk there? Returns { rows, count }: rows as those of place.js, of the kind 'step', with `pieces` for plot-edges.js. */
export function* placeSteps(ctx, districts, { doors, occupy, onTrack, post, edges }) {
  const rows = [], count = { stairs: 0, steps: 0, left: 0 };
  const ground = (x, z) => ctx.heightAt(x, z) - (ctx.sunkAt?.(x, z) ?? 0), anyRoad = ctx.roadsNearby((s) => !s.bridge);
  const taken = (x, z) => {
    const way = anyRoad(x, z, 8);
    return ctx.blockedAt(x, z) || (way && way.dist < (way.seg.halfAt?.(x, z) ?? way.seg.width / 2)) || ctx.terraceAt?.(x, z) || ctx.baysAt?.(x, z) || onTrack(x, z) || post(x, z, 0.1) || doors.near(x, z, AT_DOOR).some((d) => Math.hypot(d[0] - x, d[1] - z) < AT_DOOR);
  };
  const stairs = Object.values(districts).flat(), anyway = new Set(Object.entries(districts).flatMap(([name, list]) => (ANYWAY.has(name) ? list : []))), at = (k) => stairs.map((s) => s[k] / 10), box = [Math.min(...at(0)) - 20, Math.max(...at(0)) + 20, -Math.max(...at(1)) - 20, 20 - Math.min(...at(1))];
  const walls = new Grid(8);
  for (const e of edges) if (e.x > box[0] && e.x < box[1] && e.z > box[2] && e.z < box[3]) { const a = e.len / 2; walls.insert(e, e.x - a, e.z - a, e.x + a, e.z + a); }
  let n = 0;
  for (const stair of stairs) {
    if (!(++n % 20)) yield;
    const flights = [];
    for (let i = 0; i < stair.length; i += 7) {
      const [x0, y0, x1, y1, width] = stair.slice(i, i + 5).map((v) => v / 10), L = Math.hypot(x1 - x0, y1 - y0) || 0.1;
      flights.push({ x0, z0: -y0, dx: (x1 - x0) / L, dz: (y0 - y1) / L, L, width, from: stair[i + 5] / 100, to: stair[i + 6] / 100 });
    }
    const upper = flights.reduce((a, f) => (f.to > a.to ? f : a)), lower = flights.reduce((a, f) => (f.from < a.from ? f : a));
    const foot = ground(lower.x0, lower.z0), slope = ground(...spot(upper, upper.L)) - foot;
    const spots = flights.flatMap((f) => [0.1, 0.5, 0.9].flatMap((u) => [-0.4, 0, 0.4].map((v) => spot(f, f.L * u, f.width * v))));
    const across = (f, m) => [-0.5, 0, 0.5].map((v) => ground(...spot(f, m, f.width * v))), tilted = (f) => [0.1, 0.5, 0.9].some((u) => { const g = across(f, f.L * u); return Math.max(...g) - Math.min(...g) > TILT; });
    const stoodOn = (f) => { // a bin or a swing between those spots: discs of 0.35 m that cover the flight
      const rows = (l) => { const n = Math.max(1, Math.ceil((l - 0.6) / 0.5)); return Array.from({ length: n + 1 }, (_, i) => (l < 0.6 ? l / 2 : 0.3 + ((l - 0.6) * i) / n)); };
      return rows(f.L).some((m) => rows(f.width).some((v) => post(...spot(f, m, v - f.width / 2), 0.35)));
    };
    const walled = (f) => walls.near(...spot(f, f.L / 2), Math.hypot(f.L, f.width) / 2 + LEAVES).some((e) => {
      const green = e.kind === 'hedge' || e.kind === 'shrubs', room = green ? -LEAVES : INSIDE;
      let m = 0;
      for (let a = -e.len / 2; a <= e.len / 2; a += 0.1) {
        const x = e.x + Math.sin(e.rot) * a - f.x0, z = e.z + Math.cos(e.rot) * a - f.z0, u = x * f.dx + z * f.dz;
        if (u > room && u < f.L - room && Math.abs(z * f.dx - x * f.dz) < f.width / 2 - room) m += 0.1;
      }
      return m > (green ? 0 : CROSSES);
    });
    if (slope < (anyway.has(stair) ? -FALLS : CLIMBS * upper.to) || spots.some(([x, z]) => taken(x, z)) || flights.some((f) => tilted(f) || walled(f) || stoodOn(f))) { count.left++; continue; }
    const real = upper.to, hill = Math.max(0, slope), climb = hill + Math.min(PROUD, Math.max(0, real - hill) / 2);
    for (const f of flights) {
      const { dx, dz, L, width } = f, rise = ((f.to - f.from) / real) * climb, many = Math.max(1, Math.min(Math.floor(L / TREAD), Math.round(rise / RISER))), deep = L / many;
      const [x, z] = spot(f, L / 2), tint = STONE[Math.floor(Math.abs(Math.sin(f.x0 * 12.9 + f.z0 * 78.2)) * 2.999)], pieces = [];
      let top = -Infinity, high = 0; // top: never lower than the step before. high: over the ground
      for (let k = 0; k < many; k++) {
        const m = (k + 0.5) * deep, [sx, sz] = spot(f, m);
        top = Math.max(top, foot + (f.from / real) * climb + (rise * (k + 1)) / many, Math.max(...across(f, m)) + OVER); // the hill may rise across the stair
        const low = Math.min(...across(f, m - deep / 2), ...across(f, m + deep / 2));
        // Along x it climbs, z is across, as the matrix of an instance: three columns and the place.
        high = Math.max(high, top - low);
        for (let y = top; y === top || y > low; y -= DOWN - 0.02) { // one on another until they reach the ground
          pieces.push({ x: sx, z: sz, d: 0, tint, place: Float32Array.of((dx * deep) / DEEP, 0, (dz * deep) / DEEP, 0, 0, 1, 0, 0, -dz * width, 0, dx * width, 0, sx, y, sz, 1) });
        }
      }
      rows.push({ x, z, rot: Math.atan2(dx, dz), len: L, wide: width, kind: 'step', high, pieces });
      for (let m = 0; m <= L; m += 0.8) for (let v = 0.4 - width / 2; v < width / 2; v += 0.8) occupy(...spot(f, m, v));
      count.steps += many;
    }
    count.stairs++;
  }
  return { rows, count };
}
