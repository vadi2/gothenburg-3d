// Street lamps and benches, placed from open data and turned towards the street or path they serve.
//
// Several kinds of lamp: tall and short ones with an arm over the carriageway, lanterns along
// paths and in parks, white globes on plain posts among the post-war blocks of the suburbs, posts with
// a flat dome in Chalmers, Guldheden and Högsbo, and high poles beside highways, with an arm to either
// side in the middle strip.
// Positions are worked out in slices after `ready`; meshes are built per tile when the camera
// first comes near, because neither lamps nor benches are visible from far away.
import { hash01 } from '../core/geo.js';
import { streetIndex, along, CARS, M_ALL, MAJOR, RAIL } from './street-index.js';
import { model, box, cyl } from './street-models.js';
import { lampFine, highLampFine, lanternFine, mastFine, globeFine, domeFine, benchFine, beamBench, gardenFine, shining } from './furniture-fine.js';
import { ARSENAL, inArsenalYard, inInnerCity, onTorget } from '../core/street-stone.js';
import { byPond } from '../yards/keillers-pond-ground.js';
import { inGarden, inSeminaryPark } from '../core/garden.js';
import { cadParts } from './cad-parts.js';
import { clearLens } from '../core/lens-fade.js';
import { overLamplight } from '../core/over-lamplight.js';
import { estates } from '../yards/estates.js';
import { behindKerb, elbowRoom, doorways, MAST } from './elbow-room.js';
import { quayBench } from '../landmarks/museum-quay.js';
import { OUT as RAIL_OUT } from './highway-rails.js';
import { inFloodWall, isQuayLamp, passageBench } from '../landmarks/flood-wall.js';
import { bedBench, onLongBench } from '../yards/brunnsparken.js';
import { squareBench } from '../yards/guldhedstorget.js';
import { gardenBench } from '../yards/masthuggstorget.js';
import { isWirePole } from './street-poles.js';
import { overStreet } from './sky-hung-lamps.js';
import { onBikeWay } from '../core/bike-ways.js';

const TILE = 250;                          // m
const BEYOND = [4.4, 5.2, 6, 6.8, 7.6]; // m behind the kerb: the city's cycle paths are up to 6.6 m wide, and a lamp stands beyond them, not on the kerb
const LAMP_VIEW = 420, BENCH_VIEW = 220;   // m; further away they are less than ~3 px
const FINE = 45;                           // m; closer than this they have their detailed models
const TALL = 0, SHORT = 1, LANTERN = 2, BENCH = 3, GLOBE = 4, DOME = 5, HIGH = 6, DOUBLE = 7, SQUARE = 8, FOUR = 9, GARDEN = 10, BEAMS = 11;
const POLE = [[0, 0, 0, 0, 0.1]], FOOT = [[0, 0, 0, 0, 0.36]], SEAT = [[-0.75, -0.05, 0.75, -0.05, 0.25]]; // footprints, see posts.js
const HEAD = [[1.5, 7.9], [1.0, 5.9], [0, 4.1], null, [0, 3.72], [0, 4.1], [1.7, 10.8], [1.7, 10.8], [0, 3.48], [0.95, 7.15], [0, 3.86]]; // arm length, height of the light
// Chalmers, Guldheden, Högsbo: [west, north, east, south] in metres.
const MODERN = [[400, 1540, 880, 2360], [355, 1925, 401, 2000], [-150, 2380, 900, 3350], [-3300, 3450, -1700, 4200]];
const SLUSSPLATSEN = [351.6, -2.3]; // four old lanterns stand round its fountain: docs/reference/slussplatsen.md
const LANTERN_QUAY = 'Stora Nygatan'; // the street along the moat with old lanterns by the water
const WOOD = ['#8f8776', '#6a3b30', '#7d7463', '#34402f']; // the city's: yellow-grey glaze (NCS S 3502-Y), English red (6030-Y80R), dark green (8010-G10Y)

export default {
  name: 'furniture',
  order: 40,
  async init(ctx) {
    const lampless = () => { ctx.lampHeads ??= new Float32Array(0); ctx.lampDirs ??= new Float32Array(0); }; // it broke: what waits for the lamps goes on without them
    const [{ points }, { segments }] = await Promise.all([ctx.load('furniture'), ctx.load('roads')]).catch((err) => { lampless(); throw err; });
    ctx.stats.lamps = (points.street_lamp?.length || 0) / 2;

    const group = new ctx.THREE.Group();
    group.name = 'furniture';
    ctx.scene.add(group);
    cadParts(ctx); // asks for its photos: too late once they have been loaded

    let tiles = null;
    const state = (ctx.furniture = { done: false }); // street-details.js waits for this
    let work = (function* () {
      const streets = yield* streetIndex(ctx, segments);
      const room = (state.room = elbowRoom(ctx, yield* doorways(ctx))), masts = points.catenary_mast || [];
      for (let i = 0; i < masts.length; i += 2) room.add({ x: masts[i] / 10, z: -masts[i + 1] / 10 }, MAST); // catenary.js may move a few
      const lamps = yield* placeLamps(ctx, points.street_lamp || [], streets, room);
      /** For the glow at night: x, y, z of every light, y being the height above sea level. */
      ctx.lampsNoPool = new Set([...(ctx.lampsNoPool ?? []), ...lamps.noPool]);
      state.onPoles = lamps.onPoles; state.hung = lamps.hung;
      ctx.lampHeads = lamps.heads; ctx.lampDirs = lamps.dirs;
      ctx.lampsRound = lamps.round; // the numbers of those that shine to all sides
      state.lamps = { items: lamps.items, parts: POLE }; // highway-rails.js goes round them
      const benches = yield* placeBenches(ctx, points.bench || [], streets, room);
      state.placed = room.count; // the masts of catenary.js keep clear of these
      tiles = yield* createTiles(ctx, group, [...lamps.items, ...benches]);
      ctx.posts.push({ kind: 'lamp', items: lamps.items.filter((it) => it.kind !== FOUR), parts: POLE }, { kind: 'lamp', items: lamps.items.filter((it) => it.kind === FOUR), parts: FOOT }, { kind: 'bench', items: benches, parts: SEAT });
      state.done = true;
    })();

    ctx.onUpdate(() => {
      if (work) {
        try {
          if (ctx.spare(() => work.next().done, 4)) work = null; // the rest of the street furniture waits for this
        } catch (err) {
          console.error('[feature furniture]', err);
          work = null; state.done = true; lampless(); state.placed ??= 0; state.lamps ??= { items: [], parts: POLE };
        }
      }
      tiles?.update(ctx.camera.position);
    });
  },
};

/** Foot of the perpendicular on piece p: position, unit vector from there towards x,z, and distance. */
function beside(p, x, z) {
  const t = along(p, x, z), cx = p.ax + p.ux * t, cz = p.az + p.uz * t;
  const side = (x - cx) * -p.uz + (z - cz) * p.ux >= 0 ? 1 : -1;
  return { cx, cz, nx: -p.uz * side, nz: p.ux * side };
}

function* placeLamps(ctx, flat, streets, room) {
  const n = flat.length / 2, heads = new Float32Array(n * 6 + 60), dirs = new Float32Array(n * 2 + 20), items = [];
  const among = yield* estates(ctx);
  const round = new Set(), noPool = new Set(), onPoles = [], hung = [];
  let k = 0;
  for (let i = 0; i < n; i++) {
    if (i % 25 === 24) yield;
    let x = flat[2 * i] / 10, z = -flat[2 * i + 1] / 10, rot = 0, kind = LANTERN;
    if (isWirePole(x, z)) { onPoles.push([x, z]); continue; } // street-poles.js hangs it on the wooden pole
    if (isQuayLamp(x, z)) continue; // flood-wall.js
    if (ctx.indoors?.(x, z)) continue; // the map has Nordstan's ceiling lamps too: nordstan-inside.js
    const wire = overStreet(ctx, x, z);
    if (wire && !inRow(flat, i, wire)) { hung.push(wire); continue; } // sky-hung-lamps.js draws it
    const p = streets.nearest(x, z, 14, CARS);
    if (p) {
      const { cx, cz, ...side } = beside(p, x, z), turned = p.cls === 'layby' && streets.covering(cx + side.nx * (p.hw + 0.5), cz + side.nz * (p.hw + 0.5), CARS) ? -1 : 1; // away from the street
      const nx = side.nx * turned, nz = side.nz * turned;
      // Mapped streets are wider than drawn here or the other way round: keep the pole off the asphalt.
      if (streets.covering(x, z, CARS)) {
        const o = [0.5, 1.1].find((d) => !streets.covering(cx + nx * (p.hw + d), cz + nz * (p.hw + d), M_ALL) && !ctx.blockedAt(cx + nx * (p.hw + d), cz + nz * (p.hw + d)));
        if (o !== undefined) { x = cx + nx * (p.hw + o); z = cz + nz * (p.hw + o); }
      }
      kind = p.kind === MAJOR && (p.street ?? p).hw >= 4 ? TALL : SHORT;
      rot = Math.atan2(-nx, -nz); // models point to +z
    } else { // the great bridges are not streets of the index: tall poles, not park lanterns
      const q = ctx.bridges?.deckAt(x, z)?.piece;
      if (q?.d.major) {
        const s = (x - q.a.x) * q.a.nx + (z - q.a.z) * q.a.nz > 0 ? 1 : -1;
        kind = TALL; rot = Math.atan2(-q.a.nx * s, -q.a.nz * s);
      }
    }
    const high = (p ? p.lanes || p.ramp : kind === LANTERN) ? highwayLamp(ctx, x, z) : null;
    if (high) ({ kind, rot } = high);
    if (p && (p.lanes || p.ramp)) { // behind the guard rail of a highway, not in it
      const { cx, cz, nx, nz } = beside(p, x, z), off = Math.hypot(x - cx, z - cz), behind = p.hw + RAIL_OUT + 0.4;
      if (Math.abs(off - p.hw - RAIL_OUT) < 0.4) {
        const bx = cx + nx * behind, bz = cz + nz * behind;
        if (!ctx.blockedAt(bx, bz) && !streets.covering(bx, bz, M_ALL)) { x = bx; z = bz; }
      }
    }
    if (kind !== TALL && inGarden(x, z)) { kind = GARDEN; rot = 0; }
    if (kind !== TALL && byPond(x, z)) { kind = GLOBE; rot = 0; }
    if (kind === LANTERN) kind = MODERN.some(([x0, z0, x1, z1]) => x > x0 && x < x1 && z > z0 && z < z1) ? DOME : among(x, z) ? GLOBE : inOldTown(x, z) ? LANTERN : DOME;
    if (onTorget(x, z) && Math.hypot(x - 1, z - 9) < 9) continue; // the four round the king: landmarks-city/gustaf.js
    if (onTorget(x, z)) kind = SQUARE; // Gustaf Adolfs torg: no street lamps, also along its edges
    if (kind === SHORT && ctx.nearestRoad(x, z, 9, isCarriageway)?.seg.name === LANTERN_QUAY) kind = SQUARE; // docs/reference/stora-nygatan-ostra-hamngatan.md
    if (Math.hypot(x - SLUSSPLATSEN[0], z - SLUSSPLATSEN[1]) < 9) kind = LANTERN;
    // Järntorget: tall masts with four lamps. Of two mapped side by side the second is one of the white globes (a guess).
    if (kind === LANTERN && Math.hypot(x + 818, z - 828) < 34) kind = items.some((it) => it.kind === FOUR && Math.hypot(it.x - x, it.z - z) < 8) ? GLOBE : FOUR;
    const verge = offPath(ctx, streets, x, z);
    if (verge) ({ x, z } = verge);
    if (misplaced(ctx, x, z) || onTrack(streets, x, z)) { // houses, streets and tracks are not always drawn exactly where the lamp was surveyed
      const spot = freeSpot(ctx, streets, x, z);
      if (!spot) continue;
      ({ x, z } = spot);
      const q = p && beside(p, x, z);
      if (q) rot = Math.atan2(-q.nx, -q.nz);
    }
    const open = (px, pz) => !ctx.blockedAt(px, pz) && !streets.covering(px, pz, M_ALL) && !onBikeWay(ctx, px, pz);
    const it = { x, z, rot, ...behindKerb(ctx, x, z, (px, pz) => open(px, pz) && !onTrack(streets, px, pz, 0.35), BEYOND) };
    room.settle(it, kind === FOUR ? FOOT : POLE, open, 6); // without room it stays: light matters more
    ({ x, z } = it);
    const [arm, h] = HEAD[kind], y = ctx.heightAt(x, z) - (ctx.sunkAt?.(x, z) ?? 0);
    heads[3 * k] = x + Math.sin(rot) * arm; heads[3 * k + 1] = y + h; heads[3 * k + 2] = z + Math.cos(rot) * arm;
    if (kind === GLOBE || kind === GARDEN) round.add(k);
    dirs[k++] = rot;
    const count = kind === DOUBLE ? 2 : kind === FOUR ? 4 : 1; // the others, evenly round the pole
    for (let j = 1; j < count; j++) {
      const a = rot + (j * 2 * Math.PI) / count;
      heads[3 * k] = x + Math.sin(a) * arm; heads[3 * k + 1] = y + h; heads[3 * k + 2] = z + Math.cos(a) * arm;
      if (kind === FOUR && j % 2) noPool.add(k); // four pools on top of each other would burn out the paving
      dirs[k++] = a;
    }
    items.push({ kind, x, y, z, rot });
  }
  ctx.stats.globeLamps = round.size;
  return { round, noPool, onPoles, hung, heads: heads.slice(0, 3 * k), dirs: dirs.slice(0, k), items };
}

/** Is the next mapped lamp along the street close to this one? Those on wires are some 25 m apart, those of a tram platform about 8 m. nx, nz: across the street. */
function inRow(flat, i, { nx, nz }) {
  for (let j = 0; j < flat.length; j += 2) {
    const dx = (flat[j] - flat[2 * i]) / 10, dz = -(flat[j + 1] - flat[2 * i + 1]) / 10, along = Math.abs(dx * nz - dz * nx);
    if (along > 3 && along < 13 && Math.abs(dx * nx + dz * nz) < 5) return true; // two beside each other both hang
  }
  return false;
}

/**
 * Where paths and squares have cast iron lanterns: the inner city, Kronhuset's yard and Trädgårdsföreningen. On the quays, on Hisingen
 * and further out stand plain grey lamps (docs/reference/street-furniture-and-lamps.md).
 */
const inOldTown = (x, z) => inInnerCity(x, z) || inArsenalYard(x, z) || Math.hypot(x - 620, z - 260) < 280;

const highway = (s) => s.cls === 'motorway' || s.cls === 'trunk';
/** The lamp for a place beside a highway, or null. A path nearer than the highway keeps a low lamp, but no old-town lantern. */
function highwayLamp(ctx, x, z) {
  const r = ctx.nearestRoad(x, z, 28, highway);
  if (!r || r.dist > r.seg.width / 2 + 16) return null;
  const path = ctx.nearestRoad(x, z, 6, (s) => s.cls !== 'steps' && !highway(s) && s.level === 0);
  if (path && path.dist - path.seg.width / 2 < r.dist - r.seg.width / 2) return { kind: SHORT, rot: Math.atan2(path.x - x, path.z - z) };
  const l = r.dist || 1, nx = (r.x - x) / l, nz = (r.z - z) / l, rot = Math.atan2(nx, nz);
  for (const d of [-2, 0, 2]) { // no high pole through a bridge
    const deck = ctx.bridges?.deckAt(x + nx * d, z + nz * d);
    if (deck && deck.y > ctx.groundAt(x, z) + 1) return { kind: SHORT, rot };
  }
  const other = ctx.nearestRoad(x - nx * 5, z - nz * 5, 14, (s) => highway(s) && !s.bridge && s !== r.seg);
  const across = other && (x - other.x) * nx + (z - other.z) * nz;
  return { kind: across > 0.7 * Math.hypot(other?.x - x, other?.z - z) && across - other.seg.width / 2 < 6 ? DOUBLE : HIGH, rot };
}

/** So close to a track that a tram would hit it? */
export const onTrack = (streets, x, z, r = 0.1) => !!streets.covering(x, z, 1 << RAIL, -r);
const CARRIAGEWAYS = new Set(['motorway', 'trunk', 'primary', 'secondary', 'tertiary', 'residential', 'unclassified', 'living_street']);
const isCarriageway = (s) => CARRIAGEWAYS.has(s.cls) && !s.bridge; // not by width: a one-way street may have 3.5 m, a cycle path 6
/** Inside a wall, or on the asphalt of a street? */
const misplaced = (ctx, x, z) => ctx.blockedAt(x, z)?.kind === 'building' || onAsphalt(ctx, x, z, 0.4);
/** More than `inset` m inside the edge of a street with cars? */
export function onAsphalt(ctx, x, z, inset = 0) {
  const q = ctx.nearestRoad(x, z, 8, isCarriageway);
  return !!q && q.dist < q.seg.width / 2 - inset;
}
/** The nearest place within 6 m that is free of walls, water, streets and paths, or null. `gap`: m to the nearest wall. */
export function freeSpot(ctx, streets, x, z, gap = 0.35) { // the same gap to a track
  const open = (px, pz) => !ctx.blockedAt(px, pz);
  for (let r = 0.5; r <= 6; r += 0.5) for (let a = 0, n = Math.ceil(r * 6); a < n; a++) {
    const px = x + Math.cos(a * 2 * Math.PI / n) * r, pz = z + Math.sin(a * 2 * Math.PI / n) * r;
    if (!open(px, pz) || !open(px + gap, pz) || !open(px - gap, pz) || !open(px, pz + gap) || !open(px, pz - gap)) continue;
    if (streets.covering(px, pz, M_ALL) || onTrack(streets, px, pz, gap + 0.1) || misplaced(ctx, px, pz)) continue;
    const path = ctx.nearestRoad(px, pz, 3, onFoot);
    if (!path || path.dist > path.seg.width / 2 + 0.15) return { x: px, z: pz };
  }
  return null;
}

const PATHS = new Set(['footway', 'path', 'cycleway']);
export const onFoot = (s) => s.level === 0 && s.cls !== 'steps' && (s.width < 6 || PATHS.has(s.cls));
/**
 * Something in the way on a footpath or cycleway: the nearest free place at its edge, on the same side if possible.
 * Where walls stand at both edges, as in front of a gateway, a few metres along the path.
 */
export function offPath(ctx, streets, x, z) {
  const r = ctx.nearestRoad(x, z, 3.7, onFoot);
  if (!r || r.dist > r.seg.width / 2 + 0.15) return null;
  const sin = Math.sin(r.dir), cos = Math.cos(r.dir);
  const side = (x - r.x) * cos - (z - r.z) * sin < 0 ? -1 : 1, edge = r.seg.width / 2 + 0.3;
  for (const a of [0, 1.5, -1.5, 3, -3, 4.5, -4.5]) for (const o of [edge * side, -edge * side]) {
    const ex = r.x + cos * o + sin * a, ez = r.z - sin * o + cos * a;
    if (ctx.blockedAt(ex, ez) || streets.covering(ex, ez, M_ALL)) continue;
    const other = ctx.nearestRoad(ex, ez, 3, onFoot); // where paths meet, not into the next one
    if (!other || other.dist > other.seg.width / 2 + 0.15) return { x: ex, z: ez };
  }
  return null;
}

/** Is a bike at x, z clear of footpaths, walls and streets? */
export function hoopFits(ctx, streets, x, z, rot) {
  for (const v of [-0.9, 0, 0.9]) {
    const px = x + Math.sin(rot) * v, pz = z + Math.cos(rot) * v;
    if (ctx.blockedAt(px, pz) || streets.covering(px, pz, M_ALL) || onTrack(streets, px, pz, 0.35)) return false;
    const r = ctx.nearestRoad(px, pz, 3, onFoot);
    if (r && r.dist < r.seg.width / 2) return false;
  }
  return true;
}

/**
 * Bike racks (rows of 3 m) that stand across a footpath or cycleway move beside it, front towards the path.
 * A rack for which there is no room there is left out: the path matters more.
 */
export function* racksOffPaths(ctx, streets, racks) {
  const kept = [], waiting = [];
  const fits = (x, z, rot, wall) => {
    for (const u of [-1.6, -0.8, 0, 0.8, 1.6]) for (const v of [-0.75, 0, 0.75]) {
      const px = x + Math.cos(rot) * u + Math.sin(rot) * v, pz = z - Math.sin(rot) * u + Math.cos(rot) * v;
      if ((wall && (ctx.blockedAt(px, pz) || streets.covering(px, pz, M_ALL))) || onTrack(streets, px, pz, 0.35)) return false;
      const r = ctx.nearestRoad(px, pz, 3, onFoot);
      if (r && r.dist < r.seg.width / 2) return false;
    }
    return true;
  };
  for (let i = 0; i < racks.length; i++) {
    if (i % 20 === 19) yield;
    const r = racks[i];
    (fits(r.x, r.z, r.rot, false) ? kept : waiting).push(r);
  }
  const near = new Map(), key = (x, z) => `${Math.floor(x / 8)},${Math.floor(z / 8)}`;
  const note = (r) => { const k = key(r.x, r.z); if (near.has(k)) near.get(k).push(r); else near.set(k, [r]); };
  const taken = (x, z) => [-8, 0, 8].some((i) => [-8, 0, 8].some((j) => near.get(key(x + i, z + j))?.some((r) => Math.hypot(r.x - x, r.z - z) < 3.4)));
  kept.forEach(note);
  const onRails = ({ x, z, rot }) => [-1.6, 0, 1.6].some((u) => onTrack(streets, x + Math.cos(rot) * u, z - Math.sin(rot) * u, 1.1));
  /** Within reach of a tram: a few metres over, turned the same way. */
  const aside = (it) => {
    for (let d = 0.5; d <= 5; d += 0.5) for (let a = 0; a < 8; a++) {
      const x = it.x + Math.sin(a * Math.PI / 4) * d, z = it.z + Math.cos(a * Math.PI / 4) * d;
      if (taken(x, z) || !fits(x, z, it.rot, true)) continue;
      const moved = { ...it, x, z };
      kept.push(moved); note(moved);
      return true;
    }
    return false;
  };
  for (let i = 0; i < waiting.length; i++) {
    if (i % 5 === 4) yield;
    const it = waiting[i], r = ctx.nearestRoad(it.x, it.z, 5, onFoot);
    if (onRails(it) && aside(it)) continue;
    if (!r) continue;
    const sin = Math.sin(r.dir), cos = Math.cos(r.dir), side = (it.x - r.x) * cos - (it.z - r.z) * sin < 0 ? -1 : 1;
    const o = r.seg.width / 2 + 0.95;
    search: for (const a of [0, 1.8, -1.8, 3.6, -3.6, 5.4, -5.4, 7.2, -7.2]) for (const s of [side, -side]) {
      const x = r.x + cos * o * s + sin * a, z = r.z - sin * o * s + cos * a, rot = Math.atan2(-cos * s, sin * s);
      if (taken(x, z) || !fits(x, z, rot, true)) continue;
      const moved = { ...it, x, z, rot };
      kept.push(moved); note(moved);
      break search;
    }
  }
  return kept;
}

function* placeBenches(ctx, flat, streets, room) {
  const items = [], row = [], paint = (c) => new ctx.THREE.Color(c), PAINTS = WOOD.map(paint), OILED = paint('#5d4b38'), GREEN = paint('#4d6a5c'); // the last two: in Seminarieparken and Kronhuset's yard
  const free = (x, z) => !ctx.blockedAt(x, z) && !streets.covering(x, z, M_ALL);
  for (let i = 0; i < flat.length; i += 2) {
    if (i % 40 === 38) yield;
    let x = flat[i] / 10, z = -flat[i + 1] / 10;
    if (inFloodWall(x, z) || onLongBench(x, z)) continue; // flood-wall.js, brunnsparken-beds.js
    const quay = quayBench(x, z, row);
    if (quay) { // the timber ones by the museum ships
      room.add(quay, SEAT);
      items.push({ kind: BEAMS, ...quay, roll: 0, y: ctx.heightAt(quay.x, quay.z) - (ctx.sunkAt?.(quay.x, quay.z) ?? 0) });
      continue;
    }
    const fixed = passageBench(x, z) ?? gardenBench(x, z) ?? bedBench(x, z) ?? squareBench(x, z);
    let rot = hash01(i) * Math.PI * 2;
    const street = streets.covering(x, z, M_ALL);
    const r = street ? null : ctx.nearestRoad(x, z, 12, (s) => s.cls !== 'steps');
    if (street) {
      // On the carriageway or the track: move to the pavement beside it.
      const { cx, cz, nx, nz } = beside(street, x, z);
      const o = [1.1, 1.7, 2.5].find((d) => free(cx + nx * (street.hw + d), cz + nz * (street.hw + d)));
      if (o === undefined) continue;
      x = cx + nx * (street.hw + o); z = cz + nz * (street.hw + o);
      rot = Math.atan2(-nx, -nz);
    } else if (r && r.dist > 0.05) {
      const nx = (x - r.x) / r.dist, nz = (z - r.z) / r.dist, edge = r.seg.width / 2 + 0.35;
      rot = Math.atan2(-nx, -nz);
      // In the middle of a path: step back to its edge.
      if (r.dist < edge && (r.seg.width < 4 || PATHS.has(r.seg.cls))) {
        const ex = r.x + nx * edge, ez = r.z + nz * edge;
        if (free(ex, ez)) { x = ex; z = ez; }
      }
    }
    const yard = inArsenalYard(x, z);
    if (yard) rot = Math.atan2(-ARSENAL.uz, ARSENAL.ux); // with their backs to Kronhuset's wall
    if (misplaced(ctx, x, z) || onTrack(streets, x, z, 0.9) || ctx.blockedAt(x, z)?.kind === 'water') {
      const spot = freeSpot(ctx, streets, x, z, 0.8);
      if (!spot) continue;
      ({ x, z } = spot);
    }
    if (inGarden(x, z)) ({ x, z } = offPath(ctx, streets, x, z) ?? { x, z }); // its paths are wide and meet often
    const it = fixed ?? { x, z, rot };
    if (!room.settle(it, SEAT, (px, pz) => free(px, pz) && !onTrack(streets, px, pz, 0.9) && !misplaced(ctx, px, pz))) continue;
    ({ x, z, rot } = it);
    if (inGarden(x, z)) { // no room beside the paths
      const path = ctx.nearestRoad(x, z, 3, onFoot);
      if (path && path.dist < path.seg.width / 2) continue;
    }
    const ax = Math.cos(rot) * 0.85, az = -Math.sin(rot) * 0.85, rise = ctx.heightAt(x + ax, z + az) - ctx.heightAt(x - ax, z - az); // from one end to the other
    if (Math.abs(rise) > 0.3) continue; // one end would be in the ground
    const roll = Math.max(-0.095, Math.min(0.095, Math.atan(rise / 1.7)));
    const color = yard ? GREEN : inSeminaryPark(x, z) ? OILED : PAINTS[Math.floor(hash01(`b${i}`) * PAINTS.length)];
    items.push({ kind: BENCH, roll, x, y: ctx.heightAt(x, z) - (ctx.sunkAt?.(x, z) ?? 0), z, rot, color });
  }
  return items;
}

function* createTiles(ctx, group, items) {
  const { THREE } = ctx;
  // One for what has a colour per instance, one for the rest: sharing it, three.js would look up the shader again at every change.
  const [tinted, plain] = [0, 1].map(() => clearLens(new THREE.MeshLambertMaterial({ vertexColors: true })));
  const geos = [lampGeo(THREE, ...HEAD[TALL]), lampGeo(THREE, ...HEAD[SHORT]), lanternGeo(THREE), benchGeo(THREE), globeGeo(THREE), domeGeo(THREE), highGeo(THREE, ...HEAD[HIGH], [1]), highGeo(THREE, ...HEAD[DOUBLE], [1, -1]),
    lanternGeo(THREE, SQUARE_LAMP), mastGeo(THREE, ...HEAD[FOUR]), gardenGeo(THREE), beamBench(THREE)];
  yield;
  const near = yield* createNear(ctx, group, items);
  yield;
  const tiles = new Map();
  for (const it of items) {
    const ix = Math.floor(it.x / TILE), iz = Math.floor(it.z / TILE), k = `${ix},${iz}`;
    let t = tiles.get(k);
    if (!t) tiles.set(k, (t = { x: (ix + 0.5) * TILE, y: it.y, z: (iz + 0.5) * TILE, kinds: geos.map(() => []), meshes: null }));
    t.kinds[it.kind].push(it);
  }
  const list = [...tiles.values()], o = new THREE.Object3D();

  /** Once the tram platforms are there, the benches on them stand on top. */
  let raised = false;
  function raise() {
    raised = true;
    for (const t of list) {
      const m = t.meshes?.[BENCH];
      t.kinds[BENCH].forEach((it, i) => {
        const up = ctx.platformAt(it.x, it.z);
        if (!up) return;
        it.y = ctx.heightAt(it.x, it.z) + up; it.roll = 0;
        if (m && !it.near) show(it, true);
      });
    }
  }

  /** From the start, a few per frame: a bench where a path or street covers the ground stands on that, not in it. */
  let settled = 0;
  const seats = list.flatMap((t) => [...t.kinds[BENCH], ...t.kinds[BEAMS]]);
  function lift(it) {
    const h = ctx.heightAt(it.x, it.z), up = h + ctx.floor.above(it.x, it.z, h) - it.y;
    if (up < 0.03 || up > 0.5) return;
    it.y += up;
    if (it.near) near.reset(); else show(it, true);
  }
  function settle() {
    for (const end = Math.min(seats.length, settled + 25); settled < end; settled++) lift(seats[settled]);
    // The slabs of a pavement are laid as the rider comes near: once more, when they are there.
    const it = near.items().find((q) => (q.kind === BENCH || q.kind === BEAMS) && !q.firm && ctx.floor.knows(q.x, q.z));
    if (it) { it.firm = true; lift(it); }
  }

  /** The simple model of an item: hidden (of no size) while the detailed one stands in its place. */
  function show(it, on) {
    if (!it.mesh) return;
    o.position.set(it.x, it.y, it.z); o.rotation.set(0, it.rot, it.roll || 0); o.scale.setScalar(on ? 1 : 0);
    o.updateMatrix();
    it.mesh.setMatrixAt(it.index, o.matrix);
    it.mesh.instanceMatrix.needsUpdate = true;
  }

  function build(t) {
    t.meshes = t.kinds.map((its, kind) => {
      if (!its.length) return null;
      const m = overLamplight(new THREE.InstancedMesh(geos[kind], its.some((it) => it.color) ? tinted : plain, its.length));
      its.forEach((it, i) => {
        it.mesh = m; it.index = i;
        show(it, true);
        if (it.color) m.setColorAt(i, it.color);
      });
      m.castShadow = true;
      m.computeBoundingSphere();
      for (const it of its) if (it.near) show(it, false);
      group.add(m);
      return m;
    });
  }

  let lx = Infinity, ly = 0, lz = 0;
  return {
    update({ x, y, z }) {
      if (!raised && ctx.platformAt) { raise(); near.reset(); }
      if (ctx.floor) settle();
      near.update(x, y, z, show);
      if ((x - lx) ** 2 + (y - ly) ** 2 + (z - lz) ** 2 < 25) return;
      let built = 0;
      for (const t of list) {
        const d = Math.hypot(Math.max(0, Math.abs(t.x - x) - TILE / 2), y - t.y, Math.max(0, Math.abs(t.z - z) - TILE / 2));
        if (!t.meshes) {
          if (d > LAMP_VIEW || built++) continue; // one new tile per frame
          build(t);
        }
        t.meshes.forEach((m, kind) => { if (m) m.visible = d < (kind === BENCH || kind === BEAMS ? BENCH_VIEW : LAMP_VIEW); });
      }
      if (built < 2) { lx = x; ly = y; lz = z; } // otherwise go on with the rest next frame
    },
  };
}

/** Detailed models for what stands within FINE of the camera: one mesh per kind, filled again after every 12 m. */
function* createNear(ctx, group, items) {
  const { THREE } = ctx, cells = new Map(), key = (x, z) => `${Math.floor(x / FINE)},${Math.floor(z / FINE)}`;
  // In Cinematic the paint shines and shows the sky.
  const cinematic = ctx.quality === 'cinematic';
  const mat = shining(clearLens(cinematic ? new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0.2 }) : new THREE.MeshLambertMaterial({ vertexColors: true })), ctx.sky?.uniforms?.lamps ?? { value: 0 });
  if (cinematic) ctx.sky?.reflect?.(mat);
  for (const it of items) { const k = key(it.x, it.z); if (cells.has(k)) cells.get(k).push(it); else cells.set(k, [it]); }
  yield;
  const o = new THREE.Object3D(), MOST = 256, WHITE = new THREE.Color(1, 1, 1);
  const shapes = [];
  for (const make of [() => lampFine(THREE, ...HEAD[TALL]), () => lampFine(THREE, ...HEAD[SHORT]), () => lanternFine(THREE), () => benchFine(THREE), () => globeFine(THREE), () => domeFine(THREE), () => highLampFine(THREE, ...HEAD[HIGH], [1]), () => highLampFine(THREE, ...HEAD[DOUBLE], [1, -1]),
    () => lanternFine(THREE, SQUARE_LAMP), () => mastFine(THREE, ...HEAD[FOUR]), () => gardenFine(THREE), () => beamBench(THREE)]) { shapes.push(make()); yield; }
  const meshes = shapes.map((geo) => {
    const m = overLamplight(new THREE.InstancedMesh(geo, mat, MOST));
    m.setColorAt(0, WHITE);
    m.castShadow = true;
    m.frustumCulled = false; // always around the camera
    m.count = 0;
    group.add(m);
    ctx.prepare(m);
    return m;
  });
  let lx = Infinity, ly = 0, lz = 0, now = [];
  // The bench designed in CAD takes over once it is there.
  const cad = cadParts(ctx), wood = cad.cover(clearLens(cinematic ? new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0.1 }) : new THREE.MeshLambertMaterial({ vertexColors: true })));
  if (cinematic) ctx.sky?.reflect?.(wood);
  ctx.later('bench', async ({ model, add }) => {
    const m = overLamplight(new THREE.InstancedMesh(cad.read(await model('models/bench.glb'), cinematic ? 0 : 1).solid, wood, MOST)), old = meshes[BENCH];
    m.setColorAt(0, WHITE);
    m.castShadow = true;
    m.receiveShadow = old.receiveShadow;
    m.frustumCulled = false;
    m.count = 0;
    await add(m, group);
    meshes[BENCH] = m;
    group.remove(old); old.geometry.dispose(); old.dispose();
    lx = Infinity; // draw them now
  }, { standard: true });
  return {
    reset() { lx = Infinity; },
    items: () => now,
    update(x, y, z, show) {
      if ((x - lx) ** 2 + (y - ly) ** 2 + (z - lz) ** 2 < 144) return;
      lx = x; ly = y; lz = z;
      const was = now;
      now = [];
      for (const it of was) it.near = false;
      for (const m of meshes) m.count = 0;
      for (const dx of [-FINE, 0, FINE]) for (const dz of [-FINE, 0, FINE]) for (const it of cells.get(key(x + dx, z + dz)) || []) {
        const m = meshes[it.kind];
        if (m.count === MOST || (it.x - x) ** 2 + (it.y - y) ** 2 + (it.z - z) ** 2 > FINE * FINE) continue;
        o.position.set(it.x, it.y, it.z); o.rotation.set(0, it.rot, it.roll || 0);
        o.updateMatrix();
        m.setMatrixAt(m.count, o.matrix);
        m.setColorAt(m.count++, it.color || WHITE);
        it.near = true;
        now.push(it);
        if (!it.hidden) { it.hidden = true; show(it, false); }
      }
      for (const it of was) if (!it.near) { it.hidden = false; show(it, true); }
      for (const m of meshes) { m.visible = m.count > 0; m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true; }
    },
  };
}

// ---------- Models. Fronts face +z, origin on the ground.
const STEEL = '#7b8287', HIGH_STEEL = '#8f969a', IRON = '#2c3431', LENS = '#f3ead2', GLASS = '#efeee8', WINE = '#4a1c1c', LEAF = '#2f4a33';
// Gustaf Adolfs torg: lanterns 3.9 m tall under a green copper hood, those round the statue green from top to toe.
const SQUARE_LAMP = { hood: '#6f9c86', size: 0.85 };
const tube = (T, r0, r1, h, n, y) => new T.CylinderGeometry(r0, r1, h, n, 1, true).translate(0, y, 0);

function lampGeo(T, arm, h) {
  return model(T, [
    [tube(T, 0.06, 0.1, h, 5, h / 2), STEEL],
    [box(T, 0.05, 0.05, arm, 0, h + 0.02, arm / 2), STEEL],
    [box(T, 0.26, 0.1, 0.62, 0, h + 0.06, arm), '#565d62'],
    [new T.PlaneGeometry(0.2, 0.5).rotateX(Math.PI / 2).translate(0, h, arm), LENS],
  ]);
}

/** sides: which way the arms point, 1 to the front and -1 to the back. */
function highGeo(T, arm, h, sides) {
  const parts = [[tube(T, 0.06, 0.12, h, 5, h / 2), HIGH_STEEL]];
  for (const s of sides) parts.push(
    [box(T, 0.06, 0.06, arm, 0, h + 0.16, s * arm / 2), HIGH_STEEL],
    [tube(T, 0.07, 0.24, 0.3, 6, h + 0.15).translate(0, 0, s * arm), '#8b9296'],
    [new T.CircleGeometry(0.23, 6).rotateX(Math.PI / 2).translate(0, h, s * arm), LENS],
  );
  return model(T, parts);
}

function lanternGeo(T, { iron = IRON, hood = iron, size = 1 } = {}) {
  return model(T, [
    [tube(T, 0.05, 0.08, 3.85, 5, 1.925), iron],
    [tube(T, 0.2, 0.12, 0.42, 6, 4.06), LENS],
    [new T.ConeGeometry(0.3, 0.18, 6, 1, true).translate(0, 4.36, 0), hood],
    [new T.CircleGeometry(0.3, 6).rotateX(Math.PI / 2).translate(0, 4.27, 0), iron],
  ]).scale(size, size, size);
}

function mastGeo(T, arm, h) {
  const parts = [[tube(T, 0.4, 0.42, 0.3, 6, 0.15), IRON], [tube(T, 0.05, 0.13, h + 1.2, 6, (h + 1.2) / 2 + 0.2), IRON]];
  for (let i = 0; i < 4; i++) for (const [g, hex] of [
    [box(T, 0.05, 0.05, arm, 0, h + 0.62, arm / 2), IRON],
    [new T.ConeGeometry(0.24, 0.42, 6, 1, true).translate(0, h + 0.24, arm), IRON],
    [new T.CircleGeometry(0.22, 6).rotateX(Math.PI / 2).translate(0, h + 0.03, arm), LENS],
  ]) parts.push([g.rotateY((i * Math.PI) / 2), hex]);
  return model(T, parts);
}

function globeGeo(T) {
  return model(T, [
    [tube(T, 0.045, 0.045, 3.5, 5, 1.75), STEEL],
    [new T.SphereGeometry(0.225, 8, 6).translate(0, 3.72, 0), GLASS],
  ]);
}

function gardenGeo(T) {
  return model(T, [
    [tube(T, 0.07, 0.13, 0.62, 6, 0.31), WINE],
    [tube(T, 0.032, 0.058, 2.96, 5, 2.06), WINE],
    [tube(T, 0.17, 0.05, 0.16, 6, 3.6), LEAF],
    [new T.SphereGeometry(0.22, 8, 6).translate(0, 3.86, 0), GLASS],
  ]);
}

function domeGeo(T) {
  return model(T, [
    [tube(T, 0.04, 0.06, 3.95, 5, 1.975), STEEL],
    [tube(T, 0.12, 0.1, 0.24, 6, 4.07), LENS],
    [new T.ConeGeometry(0.33, 0.13, 8, 1, true).translate(0, 4.24, 0), STEEL],
    [new T.CircleGeometry(0.33, 8).rotateX(Math.PI / 2).translate(0, 4.175, 0), '#dfe0da'],
  ]);
}

function benchGeo(T) {
  const parts = [];
  // White slats take the instance colour, the iron frame stays dark.
  for (const z of [-0.15, 0.02, 0.19]) parts.push([box(T, 1.8, 0.045, 0.14, 0, 0.45, z), '#ffffff']);
  for (const [y, z] of [[0.64, -0.265], [0.82, -0.31]]) parts.push([new T.BoxGeometry(1.8, 0.13, 0.04).rotateX(-0.2).translate(0, y, z), '#ffffff']);
  for (const x of [-0.72, 0.72]) {
    parts.push([box(T, 0.05, 0.43, 0.05, x, 0.215, 0.2), IRON]);
    parts.push([new T.BoxGeometry(0.05, 0.92, 0.05).rotateX(-0.2).translate(x, 0.45, -0.255), IRON]);
    parts.push([box(T, 0.05, 0.04, 0.46, x, 0.41, -0.01), IRON]);
  }
  return model(T, parts);
}

export function mergeGeos(THREE, geos) {
  const pos = [], nor = [];
  for (const g of geos) {
    const ng = g.index ? g.toNonIndexed() : g;
    pos.push(...ng.attributes.position.array);
    nor.push(...ng.attributes.normal.array);
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  return out;
}
