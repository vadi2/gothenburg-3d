// Where the graves of the cemeteries are. The clipped hedges are the surveyed ones (pipeline/cemetery_hedges.py): the graves stand in a row
// on each side with their backs to them, and in a double row halfway to the next hedge where there is room. Elsewhere they are
// invented, always in the same places: rows along every path and following its bends, back to back in pairs.
// Which quarters have frames of granite round the graves is read off the aerial photo (pipeline/grave_quarters.py); each frame is invented.
// There the rows spread from those along the paths over all the ground between them.
// Where the map has every grave (mapped-graves.js: most of Västra kyrkogården, half of Mariebergs) none is invented, only the stones.
// Beyond the city's streets (far-cemeteries.js) the rows themselves are read off the aerial photo, and only the stones on them are invented.
import { doorways } from '../features/elbow-room.js';
import { Grid } from '../core/spatial.js';
import { barsOf, between } from '../features/elbow-room.js';
import { STONES } from './grave-models.js';
import { distSqToSegment, flatToXZArray } from '../core/geo.js';
import { layersOf, waiting } from '../core/spare-time.js';
import { area, farCemeteries } from './far-cemeteries.js';
import { mappedGraves } from './mapped-graves.js';

const LAND = new Set(['cemetery', 'grave_yard']);
const PAIRS = 5, PERIOD = 6.2;   // pairs of rows beside a path; m from one pair to the next, with the aisle between them
const BACK = 1.15;               // m between the two stones of a pair, back to back
const APART = 2.35;              // m from grave to grave: with NEXT and BEHIND it gives about as many as there are, 17,700 in Östra and 28,500 in Västra kyrkogården
const HEDGE = 0.8;               // m from the middle of a hedge to the stones on each side
const OWN = 3.4;                 // m from a hedge where only its own graves stand
const GAP = [7.8, 13];           // m between two hedges with a double row halfway
const FRAMED = { first: 0.9, period: 0.7, gap: 12 }; // m more to the first row and from pair to pair where frames lie between them; m between hedges with a double row
const FRAMES = [[2.3, 2.15], [2.3, 1.3], [1.6, 1.3]]; // m, long and wide: the first that has room
const DENSE = { apart: 1.95, room: [2.3, 1.3], frames: [[2.8, 1.8], [2.3, 1.8], [2.3, 1.3], [1.6, 1.3]] }; // where frame lies against frame; room: what each keeps clear before it
const SHARE = { f: 0.75, g: 0.93, d: 0.85 };           // of the graves get one if it has room: in a lawn, on gravel, frame against frame
const NEXT = 2.6, BEHIND = 3.4;                         // m between framed graves side by side, and from row to row, where no path or hedge gives the rows
const STRIP = 0.4;               // m from the edge of a path to the stones, where two paths have room for a single row between them
const CUTS = [0, 0.25, 0.5, 0.75, 1].flatMap((sum) => [0, 0.25, 0.5, 0.75, 1].filter((head) => head <= sum).map((head) => [head, sum - head])); // m off the head and the foot of a mapped frame, the least first
const EDGE = 1.2;                // m from the fence of the cemetery
const WALL = 1;                  // m from a stone to the wall of a chapel or a shed
export const KINDS = ['low', 'arch', 'slab', 'rough', 'tall', 'cross'];
// How common each kind is, one after the other, in an old quarter, a newer one, and one with small stones only.
const QUARTERS = [[0.45, 0.8, 0.84, 0.92, 0.965, 1], [0.8, 0.88, 0.93, 1, 1, 1], [0.35, 0.35, 0.8, 1, 1, 1]];

/** Footprints of a stone and of a stretch of hedge, for barsOf(). */
export const stoneParts = ({ kind, big }) => { const [w, , d] = STONES[kind].size, r = Math.min(0.12, d / 2), a = Math.max(0, (w * big) / 2 - r); return [[-a, 0, a, 0, r]]; };
export const hedgeParts = ({ len }) => [[0, 0.2 - len / 2, 0, len / 2 - 0.2, 0.2]];

const hash = (a, b, k) => { const v = Math.sin(a * 127.1 + b * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };
const kindOf = (mix, x, z) => { const pick = hash(x, z, 93); return KINDS[mix.findIndex((v) => pick < v)] ?? 'low'; };

/** The squares of cemetery-quarters.json: (x, z) => "s" stones in a lawn, "f" frames in a lawn, "d" the same, frame against frame, "g" frames on gravel, "-" no graves, "." elsewhere. */
export const quarterAt = ({ cell, yards }) => {
  const squares = new Map(), key = (i, j) => i * 1e5 + j; // the corners of all yards lie on the same lattice
  for (const { x, y, rows } of yards) rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) { const k = key(x / cell + i, j - y / cell); if (row[i] !== '.' && !squares.has(k)) squares.set(k, row[i]); } });
  return (x, z) => squares.get(key(Math.floor(x / cell), Math.floor(z / cell))) ?? '.';
};

/** Generator: pauses often. Visitors get what it returns from a file (../core/baked.js): plain data only, and nothing done to ctx on the way. Returns { graves: [{ x, z, rot, kind, luck, big, frame: [long, wide] or missing, share: only beyond the streets, the chance of a frame }], hedges: [{ x, z, rot, len }] }; rot: the way the stone faces. */
export function* placeGraves(ctx) {
  const data = yield* layersOf(ctx, ['landuse', 'roads'], { 'cemetery-hedges': { hedges: [] }, 'cemetery-quarters': { cell: 1, yards: [] }, 'graves-seen': { graves: [] } });
  const graves = [], hedges = [], taken = new Grid(4), trees = new Grid(8), yards = [], drives = []; // drives: the wide ones round a chapel
  for (const l of data.landuse.landuse) {
    if (l.c === 'gravel') drives.push(area(l.r.map(flatToXZArray)));
    if (!LAND.has(l.c)) continue;
    yards.push(area(l.r.map(flatToXZArray)));
  }
  let places = null; // the cemeteries beyond the streets
  farCemeteries(ctx).then((list) => { places = list; });
  while (!places) { waiting(); yield; }
  if (!ctx.terrain.drawnAt) places = []; // outskirts.js did not come, so there is no ground out there
  for (const { land, paved } of places) for (const { box, has } of land) yards.push({ box, has: (x, z) => has(x, z) && !paved.some((path) => path.has(x, z)) });
  const quarterOf = quarterAt(data['cemetery-quarters']), framed = (x, z) => quarterOf(x, z) in SHARE;
  const yardAt = (x, z) => yards.find(({ has }) => has(x, z));
  let n = 0;
  for (const t of ctx.trees.list) { if (!(++n % 2000)) yield; if (yards.some(({ box: b }) => t.x > b[0] && t.x < b[2] && t.z > b[1] && t.z < b[3])) trees.insert(t, t.x - 1, t.z - 1, t.x + 1, t.z + 1); }
  yield;

  const forecourts = drives.filter(({ box: a }) => yards.some(({ box: b }) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1]));
  const lines = data['cemetery-hedges'].hedges.map(flatToXZArray), green = new Grid(8);
  [...lines, ...places.flatMap((place) => place.hedges)].forEach((p, line) => {
    for (let i = 0; i + 3 < p.length; i += 2) { const [ax, az, bx, bz] = p.slice(i, i + 4); green.insert([ax, az, bx, bz, line], Math.min(ax, bx), Math.min(az, bz), Math.max(ax, bx), Math.max(az, bz)); }
  });
  /** The number of a hedge within r metres, or undefined. not: one to leave out. */
  const hedgeWithin = (x, z, r, not) => { for (const h of green.near(x, z, r)) if (h[4] !== not && distSqToSegment(x, z, h[0], h[1], h[2], h[3]) < r * r) return h[4]; return undefined; };
  yield;

  const inDoorway = yield* doorways(ctx); // the way out of a chapel
  const onDrive = (x, z) => forecourts.some((drive) => drive.has(x, z));
  const byWall = (x, z) => [0, 1, 2, 3, 4, 5, 6, 7].some((i) => ctx.blockedAt(x + WALL * Math.cos(i * Math.PI / 4), z + WALL * Math.sin(i * Math.PI / 4)));
  const within = ({ x: gx, z: gz, rot }, [long, wide], back, x, z, more) => {
    const dx = x - gx, dz = z - gz, s = Math.sin(rot), c = Math.cos(rot), v = dx * s + dz * c + back;
    return Math.abs(dx * c - dz * s) < wide / 2 + more && v > -more && v < long + more;
  };
  const laid = new Grid(4), lyingOver = (x, z, more = 0.06) => laid.near(x, z, 2 + more).some((o) => within(o, o.frame, o.back, x, z, more));
  const mapped = yield* mappedGraves(data.landuse.landuse, data['graves-seen'], yardAt, (x, z, r) => hedgeWithin(x, z, r) !== undefined, (x, z, r) => { const path = ctx.nearestRoad(x, z, r + 3); return path && path.dist < path.seg.width / 2 + r; });
  const surveyed = (x, z) => mapped.full.some((lawn) => lawn.has(x, z));
  const last = { x: 0, z: 0, dist: Infinity }; // the path nearest to the spot asked about before
  const free = (x, z, off, yard, room = 0.7) => {
    if (off && last.dist + Math.hypot(x - last.x, z - last.z) < off - 0.26) return false; // it is still too near
    if (!yard.has(x + EDGE, z) || !yard.has(x - EDGE, z) || !yard.has(x, z + EDGE) || !yard.has(x, z - EDGE)) return false;
    if (taken.near(x, z, 1.1).some((q) => Math.hypot(q.x - x, q.z - z) < 1.1) || trees.at(x, z).some((t) => Math.hypot(t.x - x, t.z - z) < 1)) return false;
    if (!off) { const path = ctx.nearestRoad(x, z, 4); if (path && path.dist < path.seg.width / 2 + room) return false; } // a row along a hedge
    const road = off && ctx.nearestRoad(x, z, off + 1);
    if (off) { last.x = x; last.z = z; last.dist = road ? road.dist : Infinity; }
    if (road && (road.dist < off - 0.25 || road.dist < road.seg.width / 2 + 0.9)) return false; // here another path is nearer: its own rows
    return !surveyed(x, z) && !lyingOver(x, z, 0.5) && !onDrive(x, z) && quarterOf(x, z) !== '-' && !ctx.blockedAt(x, z) && !ctx.terraceAt?.(x, z) && !byWall(x, z) && !inDoorway([x, z, x, z, 0.4]) && !ctx.terrain.rockAt?.(x, z) && !(ctx.terrain.woodAt?.(x, z) > 0.5) && !ctx.postAt?.(x, z, 0.5);
  };

  /** Where frame lies against frame: would this grave stand on the ground before another one, or that one before it? Between two close paths there is one row. */
  const facing = (x, z, rot) => taken.near(x, z, 3).some((o) => within({ x, z, rot }, DENSE.room, 0, o.x, o.z, 0.45) || within(o, DENSE.room, 0, x, z, 0.45));

  const put = (x, z, rot, mix) => {
    const g = { x, z, rot, kind: kindOf(mix, x, z), luck: hash(x, z, 95), big: 0.85 + 0.35 * hash(x, z, 96) };
    graves.push(g);
    taken.insert(g, x, z, x, z);
  };

  /** Generator: a row of graves `off` metres beside the line p; off may be a function of the place and the way across. 0 for no grave there.
   *  beside: the line is a path. room: m to keep from the edge of any path, for a row that may stand near a second one; without it a grave gives way where another path is nearer. */
  function* row(p, side, off, face, mix, beside, room) {
    // The way across the line at each corner, so that rows go round the bends without a step.
    const across = [];
    for (let i = 0; i < p.length; i += 2) {
      const a = Math.max(0, i - 2), b = Math.min(p.length - 2, i + 2), dx = p[b] - p[a], dz = p[b + 1] - p[a + 1], L = Math.hypot(dx, dz) || 1;
      across.push(-dz / L, dx / L);
    }
    let lastX = Infinity, lastZ = 0;
    for (let i = 0; i + 3 < p.length; i += 2) {
      yield;
      const L = Math.hypot(p[i + 2] - p[i], p[i + 3] - p[i + 1]);
      for (let m = 0; m < L; m += 0.3) {
        const t = m / L, nx = (across[i] + (across[i + 2] - across[i]) * t) * side, nz = (across[i + 1] + (across[i + 3] - across[i + 1]) * t) * side;
        const px = p[i] + (p[i + 2] - p[i]) * t, pz = p[i + 1] + (p[i + 3] - p[i + 1]) * t, o = typeof off === 'number' ? off : off(px, pz, nx, nz);
        if (!o) continue;
        const x = px + nx * o, z = pz + nz * o;
        const dense = quarterOf(x, z) === 'd';
        if ((x - lastX) ** 2 + (z - lastZ) ** 2 < (dense ? DENSE.apart : APART) ** 2) continue;
        const yard = yardAt(x, z);
        lastX = x; lastZ = z;
        // Glades that were never used, but not where the photo shows frames, and single places left open.
        const empty = beside && !framed(x, z) && Math.sin(x * 0.043 + 2 * Math.sin(z * 0.021)) + Math.sin(z * 0.051 + x * 0.013) > 1.15;
        if (!yard || empty || hash(x, z, 92) < (dense ? 0.06 : beside ? 0.2 : 0.12) || hedgeWithin(x, z, beside ? OWN : 0.65) !== undefined || !free(x, z, beside && !room ? o : 0, yard, room)) continue;
        const rot = Math.atan2(nx * face, nz * face) + 0.05 * (hash(z, x, 94) - 0.5);
        if (dense && facing(x, z, rot)) continue;
        put(x, z, rot, mix);
      }
    }
  }
  const quarter = (x, z) => { const taste = hash(x, z, 90); return QUARTERS[taste < 0.45 ? 0 : taste < 0.85 ? 1 : 2]; };

  const plant = (p, luck) => {
    for (let i = 0; i + 3 < p.length; i += 2) {
      const dx = p[i + 2] - p[i], dz = p[i + 3] - p[i + 1], L = Math.hypot(dx, dz), many = Math.max(1, Math.round(L / 2.4));
      for (let k = 0; k < many && L > 0.3; k++) hedges.push({ x: p[i] + dx * (k + 0.5) / many, z: p[i + 1] + dz * (k + 0.5) / many, rot: Math.atan2(dx, dz), len: L / many + 0.1, luck });
    }
  };

  /** The points of a frame, `back` metres of it behind the stone g, or null where it would lie on a trunk, a hedge, a path, the gravel round a chapel, a house, a lamp or outside. */
  const roadAt = ctx.roadsNearby(); // the graves of a row are close together
  const clearFrame = (g, long, wide, back) => {
    const s = Math.sin(g.rot), c = Math.cos(g.rot), yard = yardAt(g.x, g.z), mx = g.x + s * (long / 2 - back), mz = g.z + c * (long / 2 - back);
    const spot = (a, b) => { const u = a * wide, v = b * long - back; return [g.x + c * u + s * v, g.z - s * u + c * v]; }; // a: across, -0.5 to 0.5; b: along, 0 to 1
    const points = [-0.5, 0, 0.5].flatMap((a) => [0, 1 / 3, 2 / 3, 1].map((b) => spot(a, b)));
    if (trees.near(mx, mz, 2).some((t) => within(g, [long, wide], back, t.x, t.z, 0.35))) return null;
    if (points.some(([x, z]) => hedgeWithin(x, z, 0.45) !== undefined || !yard?.has(x, z) || onDrive(x, z) || ctx.blockedAt(x, z) || ctx.terraceAt?.(x, z) || ctx.postAt?.(x, z, 0.2))) return null;
    if ([-0.25, 0.25].some((a) => [1 / 6, 1 / 2, 5 / 6].some((b) => { const [x, z] = spot(a, b); return ctx.postAt?.(x, z, 0.45) || hedgeWithin(x, z, 0.45) !== undefined; }))) return null; // a lamp or the end of a hedge between those points
    if (roadAt(mx, mz, 5) && points.some(([x, z]) => { const at = roadAt(x, z, 4); return at && at.dist < at.seg.width / 2 + 0.15; })) return null;
    return points;
  };

  // First those that the map knows. Paths are drawn a little wider than they are and hedges are read off a photo: there the frame ends a little earlier.
  for (const f of mapped.frames) {
    if (!(++n % 40)) yield;
    const g = { x: 0, z: 0, rot: f.rot, kind: kindOf(quarter(Math.floor(f.x / 60), Math.floor(f.z / 60)), f.x, f.z), luck: hash(f.x, f.z, 95), big: 0.85 + 0.35 * hash(f.x, f.z, 96) };
    const back = STONES[g.kind].size[2] / 2 + 0.12, s = Math.sin(f.rot), c = Math.cos(f.rot);
    for (const [head, foot] of CUTS) {
      const from = back + head - f.long / 2, long = f.long - head - foot;
      g.x = f.x + s * from; g.z = f.z + c * from;
      if (long < 1.5 || !clearFrame(g, long, f.wide, back)) continue;
      Object.assign(g, { frame: [long, f.wide], back, mapped: true });
      graves.push(g); taken.insert(g, g.x, g.z, g.x, g.z); laid.insert(g, f.x, f.z, f.x, f.z);
      break;
    }
  }

  // Then those along the hedges, all of one block of the same mix.
  for (const [line, p] of lines.entries()) {
    const mix = quarter(Math.floor(p[0] / 60), Math.floor(p[1] / 60));
    plant(p, hash(p[1], p[0], 90));
    for (const side of [-1, 1]) {
      yield* row(p, side, HEDGE, 1, mix);
      // Halfway to the next hedge; the one with the lower number does it for both.
      const half = (by) => (x, z, nx, nz) => {
        for (let d = 2; d < GAP[1]; d += 0.6) {
          const other = hedgeWithin(x + nx * d, z + nz * d, 0.4, line);
          if (other !== undefined) return d > (framed(x, z) ? FRAMED.gap : GAP[0]) && other > line && d / 2 + by;
        }
        return 0;
      };
      yield* row(p, side, half(-BACK / 2), -1, mix);
      yield* row(p, side, half(BACK / 2), 1, mix);
    }
  }
  n = 0;
  const narrow = [];
  for (const s of data.roads.segments) {
    if (!(++n % 1500)) yield;
    if (s.t === 'rail' || s.br || s.tu) continue;
    const p = flatToXZArray(s.p), k = p.length >> 2 << 1;
    if (!yardAt(p[0], p[1]) && !yardAt(p[k], p[k + 1])) continue;
    const width = ctx.nearestRoad((p[0] + p[2]) / 2, (p[1] + p[3]) / 2, 1)?.seg.width ?? 2.5, mix = quarter(p[0], p[1]);
    narrow.push({ p, width, mix });
    for (const side of [-1, 1]) for (let i = 0; i < 2 * PAIRS; i++) {
      const pair = i >> 1, off = width / 2 + 1.7 + pair * PERIOD + (i & 1) * BACK;
      yield* row(p, side, (x, z, nx, nz) => (framed(x + nx * off, z + nz * off) ? off + FRAMED.first + pair * FRAMED.period : off), i & 1 ? 1 : -1, mix, true);
    }
  }
  // Two paths so close that each refuses the rows of the other: one row between them, facing the path p with its backs close to the edge of the other, so that a frame has room.
  for (const { p, width, mix } of narrow) for (const side of [-1, 1]) {
    const first = width / 2 + 1.7;
    yield* row(p, side, (x, z, nx, nz) => {
      const reach = first + (framed(x + nx * first, z + nz * first) ? FRAMED.first : 0), ax = x + nx * reach, az = z + nz * reach, other = ctx.nearestRoad(ax, az, reach);
      if (!other || other.dist > reach - 0.25) return 0;
      const { dist, seg } = other, back = ctx.nearestRoad(ax - nx * 0.2, az - nz * 0.2, reach);
      if (!(back?.dist > dist + 0.17)) return 0; // 0.2 m back it is farther by as much only if it runs beside p, not if it crosses or bends round
      const off = reach + dist - seg.width / 2 - STRIP;
      return off > first - 0.9 && !taken.near(x + nx * off, z + nz * off, 2).some((q) => Math.hypot(q.x - x - nx * off, q.z - z - nz * off) < 2) && off;
    }, -1, mix, true, STRIP - 0.1);
  }
  // Quarters with frames have little empty ground: from every grave there more of them to both sides, in front and behind, facing the same way.
  n = 0;
  for (const g of graves) { // it grows meanwhile
    if (!(++n % 60)) yield;
    if (!framed(g.x, g.z)) continue;
    const s = Math.sin(g.rot), c = Math.cos(g.rot);
    for (const [a, b] of [[NEXT, 0], [-NEXT, 0], [0, BEHIND], [0, -BEHIND]]) {
      const x = g.x + c * a + s * b, z = g.z - s * a + c * b, yard = framed(x, z) && yardAt(x, z);
      if (!yard || hash(x, z, 97) < 0.15 || hedgeWithin(x, z, 0.65) !== undefined || taken.near(x, z, NEXT - 0.1).some((o) => Math.hypot(o.x - x, o.z - z) < NEXT - 0.1) || !free(x, z, 0, yard)) continue;
      put(x, z, g.rot, QUARTERS[0]);
    }
  }
  // Beyond the streets every row is known, and how many of its graves have a frame.
  for (const place of places) {
    for (const p of place.hedges) plant(p, hash(p[1], p[0], 90));
    for (const { line, share } of place.rows) {
      const first = graves.length;
      yield* row(line, 1, 0.01, 1, quarter(Math.floor(line[0] / 60), Math.floor(line[1] / 60))); // on the line itself; 0 would mean no grave
      for (const g of graves.slice(first)) g.share = share;
    }
  }
  // The frames, once all stones stand: not over another grave, a hedge, a path, the gravel round a chapel, a trunk, a lamp or out of the yard.
  const lying = new Grid(4); // points of the frames that lie already
  n = 0;
  for (const g of graves) {
    if (!(++n % 100)) yield;
    const kind = quarterOf(g.x, g.z), s = Math.sin(g.rot), c = Math.cos(g.rot), first = (g.luck * 17) % 1 < 0.65 ? 0 : 1;
    if (g.frame || (g.luck * 41) % 1 >= (g.share ?? SHARE[kind] ?? 0)) continue;
    const back = STONES[g.kind].size[2] / 2 + 0.12;
    for (const [long, wide] of (kind === 'd' ? DENSE.frames : FRAMES).slice(first)) {
      const points = clearFrame(g, long, wide, back);
      const here = (x, z, more) => within(g, [long, wide], back, x, z, more);
      const [mx, mz] = [g.x + s * (long / 2 - back), g.z + c * (long / 2 - back)];
      if (!points || taken.near(mx, mz, 2).some((o) => o !== g && here(o.x, o.z, 0.45)) || lying.near(mx, mz, 2).some((o) => here(o[0], o[1], 0.06))) continue;
      if (points.some(([x, z]) => lyingOver(x, z))) continue;
      g.frame = [long, wide];
      g.back = back;
      for (const q of points) lying.insert(q, q[0], q[1], q[0], q[1]);
      laid.insert(g, mx, mz, mx, mz);
      break;
    }
  }
  // No hedge across a path, through the stones of another row, through a trunk, a lamp or a bench, into a chapel or across its door.
  const clear = [];
  n = 0;
  for (const h of hedges) {
    if (!(++n % 200)) yield;
    const [bar] = barsOf(h, hedgeParts), at = (t) => [bar[0] + (bar[2] - bar[0]) * t, bar[1] + (bar[3] - bar[1]) * t];
    if (taken.near(h.x, h.z, 2).some((g) => between(bar, barsOf(g, stoneParts)[0]) < 0)) continue;
    if (trees.near(h.x, h.z, 2).some((t) => between(bar, [t.x, t.z, t.x, t.z, 0.4]) < 0)) continue;
    if (inDoorway(bar) || [0, 0.5, 1].some((t) => { const [x, z] = at(t), path = ctx.nearestRoad(x, z, 3); return path && path.dist < path.seg.width / 2 + 0.1; })) continue;
    if ([0, 0.25, 0.5, 0.75, 1].some((t) => { const [x, z] = at(t); return ctx.blockedAt(x, z) || ctx.postAt?.(x, z, 0.35); })) continue;
    clear.push(h);
  }
  return { graves, hedges: clear };
}
