// The walls, fences and hedges round the plots where the city has surveyed them (pipeline/plot_edges.py): there no edges of villa plots are invented.
// What a fence looks like, how high a fence or a hedge is, the stone of the walls, and their height where it is not measured, still are.
import { MAZE_BOX } from './masthugget-play.js';
import { RIM } from './keillers-pond-ground.js';
import { SILL_WALLS } from '../bridges/park-brook-plan.js';
import { BRICKWORK } from './ramberg-yard-ground.js';
import { byRails } from './karralund-paddocks.js';
import { ontoWall } from './on-wall.js';
import { flatToXZArray, ringBounds, ringTester } from '../core/geo.js';
import { byPlanks } from '../bridges/plank-shore.js';
import { plankPaint } from './linked-fences.js';
import { onSlipway } from '../bridges/slipway.js';
import { Grid } from '../core/spatial.js';
import { onSharp } from '../core/height-field.js';
import { KERBED } from '../core/road-width.js';
import { nearKerb, pavementWidth } from '../core/near-kerb.js';
import { wideStop } from '../features/trams/wide-stops.js';

const MEET = 6; // m between two lines of one kind that belong to the same garden, a drive between them at most: one paint, one height
const STEP = 0.8, SHORTEST = 0.7, LONGEST = 9; // m
const BACK = 0.15, KERB = { hedge: 0.65 }, AT_KERB = 0.3, INTO = 0.6, ALONG = 2; // m: a line from the back of the pavement; the middle of a hedge, and of a wall or fence, from the asphalt where there is none; how far into the carriageway a line may lie and still be meant to stand beside it, and how far if it runs along the street
const WAYS = [(s) => !s.bridge && s.cls !== 'layby', (s) => !s.bridge && s.cls !== 'layby' && (s.width > 6 || KERBED.has(s.cls) || s.cls === 'living_street'), (s) => s.cls === 'layby']; // a path may be nearer than the edge of a wide street
const EGNAHEM = [190, 2150, 570, 2480]; // Landala Egnahem, [x0, z0, x1, z1]: all fences tarred, walls of rough stones however high they are
const INNER = new Set(['Haga', 'Linnéstaden', 'Annedal', 'Vasastaden', 'Masthugget', 'Stigberget', 'Majorna', 'Olskroken', 'Redbergslid']); // as in plot_edges.py: here a wall or fence that a path runs along steps aside for it, and a wall for what stands in its way, as fences do everywhere, instead of ending
const PATH_SIDE = 0.35; // m from the edge of that path to the middle of the wall or fence
const OUT = 1.4; // m from a door to where one stands before it, at the foot of the steps if there are any
const FORENING = [[-47, 1345, -14, 1352], [-17, 1370, -14, 1378]]; // Föreningsgatan 23: the wall to the street is of rough stones (docs/reference/foreningsgatan-karl-gustavsgatan.md), and so, assumed, is the one it turns into
const NORDHEM = [-1058, 1370, -960, 1502]; // round Nordhemsskolan: high walls are of blasted rock
const RAMBERG = [-1645, -1045, -1500, -958]; // round Rambergsskolan: of rough granite
const OF_BRICK = [[-3428, 2270, -3363, 2337], [-3383, 2337, -3305, 2385]]; // round Spanjoletten and in Sannaparken's yard: docs/reference/fixfabriken.md
export const ONTO_ROCK = 2; // m to the west: only there is the game's rock as high as the foot of that wall
const RIBBED = [-2008, 294, -1994, 423]; // the rock over Kunskapsgatan: a wall of ribbed concrete on top (docs/reference/stigbergstorget.md)
const AT_ROCK = [-2013, 283, -1994, 423]; // the other walls there: low ones at its foot and on its north end, which hold nothing back
const LINKED = [-5000, 6400, -4775, 6645]; // the linked homes of southern Tynnered: the high walls between the gardens are plank fences
const STAIR = 5; // m: shorter railings belong to stairs
const ALONE = 2.4; // m: a fence of which a part is missing goes if what stands is shorter than this,
const JOINT = 0.6, BEFORE = 2.6; // joins no other fence, hedge or wall within so many metres, and has a door within so many
const DROP = 2.5; // m
const OLD_TOWN = new Set(['Inom Vallgraven', 'Otterhällan', 'Kvarnberget']); // only the walls that hold a terrace back (HELD in pipeline/plot_edges.py): of granite blocks
const CONCRETE = new Set(['Heden', 'Stampen']); // the same walls: smooth, also the low ones where the ground steps
const LONE = 3, GAP = 1, AT_HOUSE = 0.6; // m: a railing shorter than this goes without a door too, if nothing stands within GAP of its ends and no house within AT_HOUSE: what is left beyond a path that the game leads through it. Pickets may stand between a gate and a drive
const TO_GATE = 3.5, STUB = 0.6; // m from where it was thought to be to the surveyed line; of a row beside a gate, at least
const ROUND = Array.from({ length: 8 }, (_, k) => [0.9 * Math.cos((k * Math.PI) / 4), 0.9 * Math.sin((k * Math.PI) / 4)]); // m; further than ASIDE
const ORDER = { wall: ['wall', 'blocks'], hedge: ['hedge'], fence: ['fence', 'steel', 'railing'] }, ASIDE = [0, 0.35, -0.35, 0.65, -0.65], ON_WALL = 0.45; // what stands there first counts; m

/** Does this point lie in the box [x0, z0, x1, z1]? */
const inBox = (b, x, z) => x > b[0] && z > b[1] && x < b[2] && z < b[3];

const hash = (a, b, k) => { const v = Math.sin(a * 127.1 + b * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };

/** (x, z) => true where the survey is in use. */
export function surveyedGround(districts) {
  const outlines = Object.values(districts).filter((d) => d.area).map((d) => { const ring = flatToXZArray(d.area); return { ...ringBounds(ring), has: ringTester(ring) }; });
  return (x, z) => outlines.some((o) => x >= o.minx && x <= o.maxx && o.has(x, z));
}

const halfOf = (way, x, z) => way.seg.halfAt?.(x, z) ?? way.seg.width / 2; // m, of the carriageway there

/** The points of a line, more of them along long pieces, moved off the pavements: the game's streets are not everywhere as wide as the real ones. */
function beside(ctx, p, kind, paths) {
  const out = [];
  let ox = 0, oz = 0; // where the last point was before
  /** Does the piece that ends at point a run along this street? */
  const runs = (a, way) => { const dx = p[a] - p[a - 2], dz = p[a + 1] - p[a - 1]; return Math.abs(dx * Math.sin(way.dir) + dz * Math.cos(way.dir)) > 0.85 * Math.hypot(dx, dz); };
  for (let i = 0; i < p.length; i += 2) {
    const L = i ? Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]) : 0, many = i ? Math.max(1, Math.ceil(L / 6)) : 1;
    for (let k = 1; k <= many; k++) {
      const bx = i ? p[i - 2] + ((p[i] - p[i - 2]) * k) / many : p[0], bz = i ? p[i - 1] + ((p[i + 1] - p[i - 1]) * k) / many : p[1];
      let x = bx, z = bz;
      const street = nearKerb(ctx, x, z, 8, (s) => !s.bridge && KERBED.has(s.cls)), way = street ?? ctx.farLane?.(x, z), half = way ? halfOf(way, x, z) : 0, paved = street ? pavementWidth(street, x, z) : 0; // beyond the map: a lane of outskirts.js, without a pavement
      const along = way && ((i > 0 && runs(i, way)) || (i + 3 < p.length && (i === 0 || k === many) && runs(i + 2, way)));
      if (way && way.dist > Math.max(0.5, half - (along ? ALONG : INTO))) { const by = Math.max(1, (half + (paved ? paved + BACK : KERB[kind] ?? AT_KERB)) / way.dist); x = way.x + (x - way.x) * by; z = way.z + (z - way.z) * by; }
      // Not one that a street has moved already, nor onto a pavement: there the path wins.
      const path = paths && x === bx && z === bz ? nearKerb(ctx, x, z, 4, (s) => !s.bridge && !KERBED.has(s.cls) && s.cls !== 'layby') : null, room = path ? halfOf(path, x, z) + PATH_SIDE : 0;
      if (path && path.dist > 0.3 && path.dist < room && ((i > 0 && runs(i, path)) || (i + 3 < p.length && (i === 0 || k === many) && runs(i + 2, path)))) {
        const px = path.x + ((x - path.x) * room) / path.dist, pz = path.z + ((z - path.z) * room) / path.dist, street = nearKerb(ctx, px, pz, 8, (s) => !s.bridge && KERBED.has(s.cls));
        if (!street || street.dist > halfOf(street, px, pz) + pavementWidth(street, px, pz)) { x = px; z = pz; }
      }
      // Two points moved by different streets, or round a corner, may change places: the second is one too many.
      if (out.length && (x - out.at(-2)) * (bx - ox) + (z - out.at(-1)) * (bz - oz) <= 0) continue;
      out.push(x, z); ox = bx; oz = bz;
    }
  }
  return out;
}

/**
 * Generator: pauses often. add: see placePlots(); doors: a Grid of [x, z]; post(x, z, r): does a lamp, a trunk or a parked car stand there? onTrack(x, z): is it within 2 m of the middle of a track? byShop(x, z): right before a shop window?
 * `look` of a district: { tall, luck } of its rows, { h } of its hedges, where they are known (traced-fences.js).
 * Leaves out what a street, a path, a house or a thing of the game stands in the way of. Returns (x, z) => true where the survey is in use.
 */
export function* placeSurveyed(ctx, districts, { add, doors, post, onTrack, byShop }) {
  const edges = Object.entries(districts).filter(([, d]) => d.area).map(([name, d]) => ({ ...d, inner: INNER.has(name), made: OLD_TOWN.has(name) ? 'terrace' : CONCRETE.has(name) ? 'plain' : null })); // the others are not surveyed yet
  const green = new Grid(4), stone = new Grid(4); // where hedges and walls stand by now
  const within = (grid, x, z, r) => grid.near(x, z, r).some((q) => Math.hypot(q[0] - x, q[1] - z) < r);
  const outside = new Map();
  /** Where one stands before a door: OUT away from the walls round it. */
  const inFront = (door) => {
    if (!outside.has(door)) {
      let dx = 0, dz = 0;
      for (const [a, b] of ROUND) if (!ctx.blockedAt(door[0] + a, door[1] + b)) { dx += a; dz += b; }
      const d = Math.hypot(dx, dz), out = d > 0.1 ? OUT / d : 0; // no wall near: a spot along a path
      outside.set(door, [door[0] + dx * out, door[1] + dz * out]);
    }
    return outside.get(door);
  };
  /** Does the ground drop by more than DROP here, along a wall? No way leads through that to a door. */
  const atDrop = (x, z) => {
    if (!ctx.terrain || !onSharp(ctx.terrain, x, z)) return false;
    const y = ROUND.map(([a, b]) => ctx.terrain.heightAt(x + 1.5 * a, z + 1.5 * b));
    return Math.max(...y) - Math.min(...y) > DROP;
  };
  const atDoor = (x, z, half) => doors.near(x, z, 3).some((d) => {
    if (Math.hypot(d[0] - x, d[1] - z) < 1.35 + half) return true;
    const [fx, fz] = inFront(d);
    return Math.hypot(fx - x, fz - z) < 1 + half;
  }) && !atDrop(x, z);
  const onDeck = (x, z) => byPlanks(x, z, 1) || onSlipway(x, z) || (ctx.terraceAt && ROUND.some(([dx, dz]) => ctx.terraceAt(x + dx, z + dz))); // a landmark with a floor of its own draws its own railings; the planks at Lindholmen's dock are newer than the survey
  const ways = WAYS.map((which) => ctx.roadsNearby(which));
  /** m from the kerb of the nearest street, less than 0 on the carriageway. */
  const fromKerb = (x, z) => { const way = ways[1](x, z, 8); return way ? way.dist - halfOf(way, x, z) : 8; };
  const onPavement = (x, z) => { const way = ways[1](x, z, 8), paved = way && KERBED.has(way.seg.cls) ? pavementWidth(way, x, z) : 0; return paved > 0 && way.dist < halfOf(way, x, z) + paved - 0.2; };
  /** Over the way into a street's tunnel: what stands there is its own front (tunnel-mouths.js). */
  const atMouth = (x, z) => { const q = ctx.trenches?.at(x, z, true, null, 0.5); return !!q?.run.street && q.d > -4; };
  const onFarLane = (x, z, half) => { const lane = ctx.farLane?.(x, z); return !!lane && lane.dist < lane.seg.width / 2 + half; };
  /** May a piece stand here? Asked every 0.4 m (STEP / 2), so whatever is thinner has to be found from a quarter of a metre away: the glass of a shelter. */
  const open = (x, z, kind) => {
    const half = kind === 'hedge' ? 0.4 : kind === 'wall' ? 0.18 : 0.05;
    return !ctx.blockedAt(x, z) && !onDeck(x, z) && !onTrack(x, z) && !byRails(x, z) && !ways.some((nearest) => { const way = nearest(x, z, 8); return way && way.dist < halfOf(way, x, z) + 0.15; }) && !onFarLane(x, z, half) && !atDoor(x, z, half) && !(kind !== 'wall' && byShop(x, z)) && !post(x, z, Math.max(half + 0.1, 0.25))
      && !(kind === 'hedge' && within(stone, x, z, 0.6)) && !(kind === 'fence' && within(green, x, z, 0.5)) && !atMouth(x, z);
  };
  for (const [kind, looks] of Object.entries(ORDER)) {
    const corners = new Grid(4);
    for (const [look, row, given, inner, made] of edges.flatMap((d) => looks.flatMap((name) => d[name].map((line) => [name, line, d.look, d.inner, d.made])))) {
      const h = kind === 'wall' ? row[0] / 10 : 0, at = flatToXZArray(h ? row.slice(1) : row), onRock = h > 1 && inBox(RIBBED, at[0], at[1]);
      if (onRock) for (let i = 0; i < at.length; i += 2) at[i] -= ONTO_ROCK;
      const free = beside(ctx, at, kind, inner && kind !== 'hedge'), p = look === 'railing' ? ontoWall(free, stone) : free, mine = []; // m, how high a wall stands
      if (kind === 'wall' && at.every((v, i) => i % 2 || inBox(RIM, v, at[i + 1]))) continue; // features/keillers-pond.js builds it
      if (kind === 'wall' && at.every((v, i) => i % 2 || inBox(SILL_WALLS, v, at[i + 1]))) continue; // features/park-brook.js builds them
      if (kind === 'wall' && at.every((v, i) => i % 2 || wideStop(v, at[i + 1], 1, 0))) continue; // the kerb of a broad platform: features/tram-platforms.js builds it
      if ((look === 'railing' || kind === 'wall') && at.every((v, i) => i % 2 || inBox(MAZE_BOX, v, at[i + 1]))) continue; // hedges there
      if (kind === 'wall' && BRICKWORK.some((b) => at.every((v, i) => i % 2 || inBox(b, v, at[i + 1])))) continue;
      let luck = hash(at[0], at[1], 41);
      for (let i = 0; i < at.length; i += 2) luck = corners.near(at[i], at[i + 1], MEET).find((c) => Math.hypot(c.x - at[i], c.z - at[i + 1]) < MEET)?.luck ?? luck;
      for (let i = 0; i < at.length; i += 2) corners.insert({ x: at[i], z: at[i + 1], luck }, at[i], at[i + 1], at[i], at[i + 1]);
      let long = 0;
      for (let i = 2; i < at.length; i += 2) long += Math.hypot(at[i] - at[i - 2], at[i + 1] - at[i - 1]);
      const line = look === 'fence' || look === 'steel' || (look === 'railing' && long > STAIR) ? { cut: 0 } : null; // m of it that are not there, for dropStubs(); the short railings are of stairs
      const hill = inBox(EGNAHEM, at[0], at[1]), rough = hill || FORENING.some((b) => inBox(b, at[0], at[1])) ? 'stretched' : [NORDHEM, RAMBERG].some((b) => inBox(b, at[0], at[1])) ? 'terrace' : OF_BRICK.some((b) => inBox(b, at[0], at[1])) ? 'brick' : onRock ? 'ribbed' : inBox(AT_ROCK, at[0], at[1]) ? 'foot' : made; // what a high wall is made of, instead of render
      if (kind === 'fence' && hill) luck = 0.86 + 0.13 * luck;
      const high = kind === 'hedge' ? 0.95 + 0.7 * hash(luck, 1, 42) : 1;
      for (let i = 0; i + 3 < p.length; i += 2) {
        const L = Math.hypot(p[i + 2] - p[i], p[i + 3] - p[i + 1]), dx = (p[i + 2] - p[i]) / L, dz = (p[i + 3] - p[i + 1]) / L, many = Math.max(1, Math.round(L / STEP)), step = L / many;
        if (!(L > 0.2)) continue;
        if (line) line.cut += L;
        // Where something is in the way the whole piece may stand a little to the side.
        let ok = [], most = -1, ax = 0, az = 0;
        // A line that ends on the carriageway, at a corner the game's street is too wide for, or crosses it, stops behind the pavement instead of at the kerb. One that runs along the street doesn't.
        const off = [0, L / 2, L].map((m) => fromKerb(p[i] + dx * m, p[i + 1] + dz * m)), crosses = Math.min(...off) < 0.15 && Math.max(...off) - Math.min(...off) > 0.4 * L;
        const clear = (x, z) => !crosses || !onPavement(x, z);
        const gap = Array.from({ length: 2 * many + 1 }, (_, n) => atDoor(p[i] + (dx * n * step) / 2, p[i + 1] + (dz * n * step) / 2, 0)); // but not to pass a door
        for (const aside of kind === 'wall' && !inner ? [0] : ASIDE) {
          const x = p[i] - dz * aside, z = p[i + 1] + dx * aside, spot = (n) => !gap[n] && clear(x + (dx * n * step) / 2, z + (dz * n * step) / 2) && open(x + (dx * n * step) / 2, z + (dz * n * step) / 2, kind), now = [];
          let free = 0, before = spot(0);
          for (let n = 0; n < many && free + many - n > most; n++) { // until it cannot beat the best so far any more
            const after = spot(2 * n + 2), stands = before && after && spot(2 * n + 1);
            now.push(stands);
            if (stands) free++;
            before = after;
          }
          if (free > most) { ok = now; most = free; ax = x; az = z; }
          if (free === many) break;
        }
        // A fence stands on the wall that runs under it.
        const base = (n) => (kind === 'fence' ? stone.near(ax + dx * n * step, az + dz * n * step, ON_WALL).reduce((top, q) => (Math.hypot(q[0] - ax - dx * n * step, q[1] - az - dz * n * step) < ON_WALL && Math.abs(q[3] * dx + q[4] * dz) > 0.8 ? Math.max(top, q[2]) : top), 0) : 0);
        let from = null, up = 0;
        for (let n = 0; n <= many; n++) {
          const on = n < many && ok[n], under = on ? base(n + 0.5) : 0;
          if (from !== null && (!on || under !== up || (n - from + 1) * step > LONGEST)) {
            const m = ((from + n) / 2) * step, len = (n - from) * step;
            if (len >= Math.min(SHORTEST, L)) {
              Object.assign(add(ax + dx * m, az + dz * m, dx, dz, len, look, 'survey', luck, high), h ? { tall: h, rough, planks: h > 1.4 && inBox(LINKED, at[0], at[1]) && plankPaint(at[0], at[1]) } : { up }, line && { line }, given);
              if (line) line.cut -= len;
              for (let a = from; a <= n; a += 0.25) mine.push([ax + dx * a * step, az + dz * a * step, h, dx, dz]);
            }
            from = null;
          }
          if (on && from === null) { from = n; up = under; }
        }
      }
      const grid = kind === 'hedge' ? green : kind === 'wall' ? stone : null;
      if (grid) for (const q of mine) grid.insert(q, q[0], q[1], q[0], q[1]);
      yield;
    }
  }
  return surveyedGround(districts);
}

/**
 * Generator, for villas inside the survey: moves each gate of placePlots() onto the surveyed line that the way to the door crosses, cuts the rows open there, and drops a gate
 * that would stand in none; then takes away short leftovers of fences before doors. doors: a Grid of [x, z]. rows: of placeRows(), cut in place. taken: its Table of spots; those in a gate are moved out of the way, so the path fits through. spot(x, z, kind) adds one. solid(x, z): a house there?
 */
export function* openGates(villas, rows, taken, doors, spot, solid) {
  const near = new Grid(12);
  for (const r of rows) near.insert(r, r.x, r.z, r.x, r.z);
  yield;
  for (const v of new Set([...villas.map.values()].flat())) {
    if (v.kind !== 'surveyed') continue;
    v.gates = v.gates.filter((g) => {
      const m = (g.from + g.to) / 2, x = g.ax + g.dx * m, z = g.az + g.dz * m;
      const half = Math.min(1.25, Math.max(0.62, (g.to - g.from) / 2 + 0.42)); // m to each side of its middle: see the gates in gardens.js
      let best = Infinity;
      for (const r of near.near(x, z, TO_GATE + LONGEST)) {
        const dx = Math.sin(r.rot), dz = Math.cos(r.rot), turn = g.nx * dz - g.nz * dx;
        if (Math.abs(turn) < 0.8) continue;
        const rx = r.x - x, rz = r.z - z, off = (rx * dz - rz * dx) / turn, u = (rx * g.nz - rz * g.nx) / turn;
        if (Math.abs(u) < r.len / 2 + 1 && Math.abs(off) < Math.min(TO_GATE, Math.abs(best))) best = off;
      }
      if (best === Infinity) return false;
      g.ax += g.nx * best; g.az += g.nz * best;
      const gx = x + g.nx * best, gz = z + g.nz * best;
      const ends = [];
      for (const r of near.near(gx, gz, LONGEST)) {
        const dx = Math.sin(r.rot), dz = Math.cos(r.rot), u = (gx - r.x) * dx + (gz - r.z) * dz, end = r.len / 2;
        if (Math.abs((gx - r.x) * dz - (gz - r.z) * dx) > 0.7 || Math.abs(u) > end + half) continue;
        const parts = [[-end, u - half, u - half], [u + half, end, u + half]].filter(([a, b]) => b - a >= STUB), { x: x0, z: z0 } = r;
        if (r.line) r.line.cut += r.len;
        r.len = 0; // nothing left of it, or the first of what is
        parts.forEach(([a, b, cut], i) => {
          const piece = i ? { ...r } : r;
          ends.push([x0 + dx * cut, z0 + dz * cut, r.kind]);
          if (r.line) r.line.cut -= b - a;
          Object.assign(piece, { x: x0 + (dx * (a + b)) / 2, z: z0 + (dz * (a + b)) / 2, len: b - a });
          if (i) { rows.push(piece); near.insert(piece, piece.x, piece.z, piece.x, piece.z); }
        });
      }
      // Free are only spots on what was cut out: another hedge or fence close by keeps its own, and each new end gets one.
      const left = near.near(gx, gz, LONGEST).filter((r) => r.len), on = (x, z) => left.some((r) => spotOf(x, z, r));
      const { data } = taken;
      for (const o of taken.near(gx, gz, half)) if (Math.hypot(data[o] - gx, data[o + 1] - gz) < half && !on(data[o], data[o + 1])) data[o] = Infinity;
      for (const q of ends) spot(...q);
      return true;
    });
    yield;
  }
  dropStubs(rows, near, doors, taken, solid);
  for (let i = rows.length; i--;) if (!rows[i].len) rows.splice(i, 1);
}

/** Is this one of the spots of a row? */
function spotOf(x, z, r) {
  const dx = Math.sin(r.rot), dz = Math.cos(r.rot);
  return Math.abs((x - r.x) * dx + (z - r.z) * dz) <= r.len / 2 + 0.01 && Math.abs((x - r.x) * dz - (z - r.z) * dx) < 0.1;
}

/** Does an end of one row lie on the other, or within `reach` of it? */
function joined(r, q, reach = JOINT) {
  const ends = (a, b) => [-1, 1].some((e) => {
    const x = a.x + Math.sin(a.rot) * e * a.len / 2 - b.x, z = a.z + Math.cos(a.rot) * e * a.len / 2 - b.z, dx = Math.sin(b.rot), dz = Math.cos(b.rot);
    return Math.hypot(Math.max(0, Math.abs(x * dx + z * dz) - b.len / 2), x * dz - z * dx) < reach;
  });
  return ends(r, q) || ends(q, r);
}

/** Takes away (len 0) what stands of a fence that is not whole if it is short, joins nothing and has a door close by: a metre of pickets alone before the steps. Of railings, all that is short and stands alone. near: a Grid of rows. solid(x, z): a house there? */
function dropStubs(rows, near, doors, taken, solid) {
  const byDoor = (r) => doors.near(r.x, r.z, BEFORE).some((d) => Math.hypot(d[0] - r.x, d[1] - r.z) < BEFORE);
  const atHouse = (r) => [-1, 1].some((s) => { const m = s * (r.len / 2 + AT_HOUSE); return solid(r.x + Math.sin(r.rot) * m, r.z + Math.cos(r.rot) * m); });
  const alone = (run) => run.every((r) => r.kind === 'railing' && !atHouse(r) && !near.near(r.x, r.z, LONGEST).some((q) => q.len && !run.includes(q) && joined(r, q, GAP)));
  for (const row of rows) {
    if (!row.len || !(row.line?.cut > 0.5)) continue;
    const run = [row];
    let long = row.len;
    for (let i = 0; i < run.length && long < LONE; i++) for (const q of near.near(run[i].x, run[i].z, LONGEST)) {
      if (!q.len || run.includes(q) || !joined(run[i], q)) continue;
      run.push(q);
      long += q.line ? q.len : Infinity; // anything but a surveyed fence holds it
    }
    if (long >= LONE || ((long >= ALONE || !run.some(byDoor)) && !alone(run))) continue;
    for (const r of run) {
      const { data, kinds } = taken;
      for (const o of taken.near(r.x, r.z, r.len / 2 + 0.1)) if (kinds[data[o + 2]] === r.kind && spotOf(data[o], data[o + 1], r)) data[o] = Infinity; // a gate stands only between two spots that are taken: see gardens.js
      r.len = 0;
    }
  }
}
