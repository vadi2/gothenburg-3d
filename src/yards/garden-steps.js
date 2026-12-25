// Stairs in gardens and yards where the city has surveyed them (pipeline/garden_steps.py): where they are, how wide, how long and how far they climb.
// How many steps they have and what they are made of is a guess. plot-edges.js draws them, one instance for each step.
const RISER = 0.16, TREAD = 0.26; // m, of a step: about how high, at least how deep
const PROUD = 0.45;  // m that a stair may end over the game's ground, which is smoother than the real one: half of what is missing, as with the walls beside it
const OVER = 0.05;   // m that a step stands over the ground at least
const FALLS = 0.15;  // m: where the game's ground falls more than that the way a stair climbs, it is left out
const AT_DOOR = 1.3; // m
const STONE = [[0.4, 0.4, 0.39], [0.34, 0.335, 0.33], [0.46, 0.45, 0.43]]; // granite, older granite, concrete. Linear.
export const DEEP = 0.34, DOWN = 0.5; // m: the step that is scaled, and how far down it goes

/** Generator. Returns { rows, count }: rows as those of place.js, of the kind 'step', with `pieces` for plot-edges.js. */
export function* placeSteps(ctx, districts, { doors, occupy, onTrack }) {
  const rows = [], count = { stairs: 0, steps: 0, left: 0 };
  const ground = (x, z) => ctx.heightAt(x, z) - (ctx.sunkAt?.(x, z) ?? 0), anyRoad = ctx.roadsNearby((s) => !s.bridge);
  const taken = (x, z) => {
    const way = anyRoad(x, z, 8);
    return ctx.blockedAt(x, z) || (way && way.dist < (way.seg.halfAt?.(x, z) ?? way.seg.width / 2)) || ctx.terraceAt?.(x, z) || ctx.baysAt?.(x, z) || onTrack(x, z) || doors.near(x, z, AT_DOOR).some((d) => Math.hypot(d[0] - x, d[1] - z) < AT_DOOR);
  };
  let n = 0;
  for (const stair of Object.values(districts).flat()) {
    if (!(++n % 20)) yield;
    const flights = [];
    for (let i = 0; i < stair.length; i += 7) {
      const [x0, y0, x1, y1, width] = stair.slice(i, i + 5).map((v) => v / 10), L = Math.hypot(x1 - x0, y1 - y0) || 0.1;
      flights.push({ x0, z0: -y0, dx: (x1 - x0) / L, dz: (y0 - y1) / L, L, width, from: stair[i + 5] / 100, to: stair[i + 6] / 100 });
    }
    const upper = flights.reduce((a, f) => (f.to > a.to ? f : a)), lower = flights.reduce((a, f) => (f.from < a.from ? f : a));
    const foot = ground(lower.x0, lower.z0), slope = ground(upper.x0 + upper.dx * upper.L, upper.z0 + upper.dz * upper.L) - foot;
    const spots = flights.flatMap((f) => [0.1, 0.5, 0.9].flatMap((u) => [-0.4, 0, 0.4].map((v) => [f.x0 + f.dx * f.L * u - f.dz * f.width * v, f.z0 + f.dz * f.L * u + f.dx * f.width * v])));
    if (slope < -FALLS || spots.some(([x, z]) => taken(x, z))) { count.left++; continue; }
    const real = upper.to, climb = Math.max(0, slope) + Math.min(PROUD, Math.max(0, real - Math.max(0, slope)) / 2);
    for (const f of flights) {
      const { dx, dz, L, width } = f, rise = ((f.to - f.from) / real) * climb, many = Math.max(1, Math.min(Math.floor(L / TREAD), Math.round(rise / RISER))), deep = L / many;
      const x = f.x0 + (dx * L) / 2, z = f.z0 + (dz * L) / 2, tint = STONE[Math.floor(Math.abs(Math.sin(f.x0 * 12.9 + f.z0 * 78.2)) * 2.999)], pieces = [];
      let top = -Infinity; // never lower than the step before
      for (let k = 0; k < many; k++) {
        const m = (k + 0.5) * deep, sx = f.x0 + dx * m, sz = f.z0 + dz * m;
        const under = Math.max(...[-0.5, 0, 0.5].map((v) => ground(sx - dz * width * v, sz + dx * width * v))); // the hill may rise across the stair
        top = Math.max(top, foot + (f.from / real) * climb + (rise * (k + 1)) / many, under + OVER);
        // Along x it climbs, z is across, as the matrix of an instance: three columns and the place.
        pieces.push({ x: sx, z: sz, d: 0, tint, place: Float32Array.of((dx * deep) / DEEP, 0, (dz * deep) / DEEP, 0, 0, 1, 0, 0, -dz * width, 0, dx * width, 0, sx, top, sz, 1) });
      }
      rows.push({ x, z, rot: Math.atan2(dx, dz), len: L, wide: width, kind: 'step', luck: 0, pieces });
      for (let m = 0; m <= L; m += 0.8) for (let v = 0.4 - width / 2; v < width / 2; v += 0.8) occupy(f.x0 + dx * m - dz * v, f.z0 + dz * m + dx * v);
      count.steps += many;
    }
    count.stairs++;
  }
  return { rows, count };
}
