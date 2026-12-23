// Buildings: extruded footprints with procedural facades and pitched roofs, one mesh per 400 m tile.
//
// A worker makes the geometry while the next features build (core/worker-buildings.js runs `extruder` below).
// All facade detail (windows, doors, brick, wood panel, roof tiles) is drawn in the fragment shader, so a
// wall is still just one quad. Two extra vertex attributes drive it:
//   aWall = (u metres along the wall, v metres above the pavement, wall length, eaves height); a negative length
//           marks an outside corner where the wall starts, a negative height one where it ends
//           on roofs: (metres along the eaves, metres up the slope, 0, 0)
//   aFac  = (style + 16 * floors without windows, counted from the ground, random seed 0..255, number of floors, flags)
import { flatToXZArray, hash01 } from '../core/geo.js';
import { Grid } from '../core/spatial.js';
import { heightField } from '../core/height-field.js';
import { loadPassages, wallOpenings, passageHeight } from './passages.js';

const TILE = 400;
const FLOOR = 3.1;

// Styles understood by the shader.
const PLAIN = 0, LANDSHOVDING = 1, STONE = 2, LAMELLA = 3, WOOD = 4, MODERN = 5, INDUSTRY = 6, CHURCH = 7;
const ROOF_TILE = 10, ROOF_METAL = 11, ROOF_FLAT = 12, ROOF_GLASS = 13, SEATS = 14;
const F_BRICK = 1, F_RAISED = 2, DOOR_SHIFT = 2; // the six bits above the flags hold the door's bay + 1, 0 = no door
// Width of a window bay in metres (offices choose their own in the shader and have no drawn doors).
const BAY = { [LANDSHOVDING]: 2.5, [STONE]: 2.6, [LAMELLA]: 3.3, [WOOD]: 2.9, [INDUSTRY]: 5 };

const PALETTE = {
  [LANDSHOVDING]: ['#e6e2d6', '#d6d5cc', '#e4d8b8', '#dac591', '#c8ccbe', '#bcc2c0', '#dfd3bf', '#e9e6de', '#cdb99c', '#9c5b4c'],
  [STONE]: ['#e6e2d7', '#dbd8ce', '#cdcfcb', '#e6dcc4', '#d6cab0', '#c6bca7', '#dbc391', '#d0ab92', '#c1c5b6', '#e2dccd'],
  [LAMELLA]: ['#e2d8bd', '#d9c79c', '#d0cbbf', '#c9bba4', '#dedad0', '#e6e4dd', '#c8cbc7'],
  [WOOD]: ['#8a4437', '#7f3f34', '#e8e4da', '#dcc68f', '#e8dcbd', '#b2babb', '#bfc5b3', '#ece9e1', '#d8d8d2'],
  [MODERN]: ['#b8bdbf', '#d3d0c8', '#9aa1a5', '#bfae98', '#8e6b5c', '#dcd9d2'],
  [INDUSTRY]: ['#a3a7a6', '#b9b3a4', '#8c989c', '#9c6a55', '#c4c0b4'],
  [CHURCH]: ['#d9cdb2', '#9a5642', '#cbbfa6'],
  [PLAIN]: ['#8f3a2d', '#8d8375', '#a49a88', '#6f7468', '#b5ab97'],
};
const BRICK = ['#9c6a57', '#8c5b4b', '#ab7a60', '#b59c74', '#bea986', '#a98f6c']; // red and Gothenburg-yellow brick
// What the photos in docs/reference show: Haga's wooden houses are white to pale grey, Avenyn is white and cream.
const HAGA_WALLS = ['#e9e7df', '#dcdad2', '#cfd0cb', '#c3c8bd', '#e5dfce', '#e6e4dc', '#d6ccb6'];
const HAGA_NYGATA = [-812, -920, -340, -995];
const AVENYN = [191, -385, 751, -1093], AVENYN_WIDTH = 110; // its middle line, metres east/north
const AVENYN_WALLS = ['#dad8d0', '#d1cdbf', '#c3c7c8', '#d9d1bb', '#cdc2a9', '#cfcfc9', '#cdb78e'];
// Houses set by hand after a photo: a point inside, then what stands there.
const SEEN = [
  { at: [405, -563], style: 2, wall: '#c9cccc', roof: '#8d9496' },   // Parkgatan's east corner: grey-white palace, pale sheet roof
  { at: [333, -621], style: 2, wall: '#dbd4c2', roof: '#6a3a38' },   // its west corner: cream, wine-red mansard
  { at: [450, -600], style: 3, wall: '#d6d7d3', roof: '#8fa38c' },
  { at: [460, -642], style: 3, wall: '#d2d4d1' },
  { at: [353, -663], style: 2, wall: '#d9ceb3', roof: '#a1553f' },
];
const ENTRANCES = 5; // a post-war block has a stairwell every so many bays, see the shader
const BALCONY = ['#d8d4c8', '#c9b98e', '#8fa3a0', '#b7a48c', '#7f8f9c', '#a8553f'];
const TILE_ROOF = ['#97523c', '#84452f', '#7c4534', '#6b3828', '#5a352c', '#403c3a'];
const METAL_ROOF = ['#4a4d50', '#45443f', '#8b9294', '#7a463c', '#8b9e86', '#824e44', '#a0a7a8'];

// How far the roof reaches out over the walls, in metres.
const EAVES = { [LANDSHOVDING]: 0.5, [STONE]: 0.35, [LAMELLA]: 0.45, [WOOD]: 0.4, [CHURCH]: 0.35 };
const SOFFIT = '#d9d4c6', STEP = { r: 0.3, g: 0.29, b: 0.27 }; // granite, linear
// Flat roofs of real buildings (not sheds) lie behind a parapet with a sheet-metal coping; the big ones carry plant.
const PARAPET = 0.7, COPING = 0.35, PLANT_AREA = 500;
const FELT = ['#5e6266', '#575a5c', '#6d6c68', '#7c7d7a', '#8f918e', '#666f6c']; // old felt, gravel, pale membrane
const PLANT = ['#a9adad', '#8f9596', '#bcbab2', '#7d8486'];

// Nordstan is one outline on the map but eight blocks around indoor streets in real life. Its glazed street
// roofs run between the notches that the street doors leave in the outline: [x0, y0, x1, y1] in metres.
const ARCADES = { Nordstan: [[92, 47, 214, 87], [95, 228, 136, 240], [153, 72, 115, 230]] };
// The map gives these churches one height for the whole outline. Metres east/north; `naves` are the ridged roofs as
// [centre x, y, axis in degrees, half length, half width], `tower` is [x, y, half width, wall top, spire top].
// Tower heights are from the parishes' own pages, except Tyska kyrkan's (an estimate: old sources only say it is
// taller than Haga's). Positions are read off the outlines; wall heights and most colours are by eye.
const STEEPLES = {
  'Oscar Fredriks kyrka': { eaves: 15, wall: '#7b564b', brick: 1, roof: '#4b5056', cap: '#7f9f92', top: 'spire', turrets: 9,
    tower: [-1189.7, -1184.9, 4.6, 40, 71], naves: [[-1168.5, -1180.8, 11, 26, 9.5], [-1150.5, -1177.3, 101, 18, 5.5]] },
  Hagakyrkan: { eaves: 11, wall: '#a99873', brick: 1, roof: '#4b5056', cap: '#a89a80', top: 'spire', turrets: 6,
    tower: [-293.7, -907.7, 3.6, 28, 49], naves: [[-274.5, -909.4, 176, 17.5, 7.5], [-270.5, -910.5, 86, 14, 4.5]] },
  'Örgryte nya kyrka': { eaves: 12, wall: '#85604f', brick: 1, roof: '#4b5056', cap: '#7f9f92', top: 'spire', turrets: 5,
    tower: [2291.3, -493.7, 4.4, 36, 59], naves: [[2296.8, -482, 67, 17, 8], [2299.5, -476.5, 155, 14, 5]] },
  'Sankt Pauli kyrka': { eaves: 12, roof: '#4b5056', cap: '#5c6064', top: 'spire', turrets: 0,
    tower: [2168, 793.9, 3.9, 30, 46], naves: [[2183.5, 797, 8, 16.5, 11.5]] },
  'Tyska kyrkan': { eaves: 11, roof: '#4b5056', cap: '#7f9f92', top: 'lantern', turrets: 0,
    tower: [-133, -60.4, 4.4, 33, 52], naves: [[-117, -55.8, 16, 20, 9.2]] },
};
const LOWER_TIER = 8; // m, top of the lower stands at Ullevi
const GLASS = '#9fb4ba';
const SEAT = ['#667f94', '#7c8894', '#8f6054'];

const HOUSES = new Set(['detached', 'house', 'semidetached_house', 'terrace', 'allotment_house', 'cabin', 'bungalow', 'farm']);
const ROWS = new Set(['terrace', 'semidetached_house', 'house']);
const SHEDS = new Set(['garage', 'garages', 'shed', 'shelter', 'carport', 'hut', 'roof', 'kiosk', 'service', 'toilets', 'boathouse', 'greenhouse']);
// Outbuildings whose height nobody measured: the data guesses 4 to 5 m, real ones are little taller than a door.
const LOW = new Set(['garage', 'garages', 'shed', 'hut', 'allotment_house', undefined, null]);
// Cottages: under 60 m2 the data's guess of two full storeys makes a tower. Row houses are narrow and really that tall.
const COTTAGES = new Set(['detached', 'house', 'allotment_house', 'cabin', undefined, null]);
// Haga between Södra Allégatan, Linnégatan, Skansberget and the church (metres, x east / y north): two and three storeys,
// where the data guesses six for lack of a height.
const HAGA = [-830, -935, -785, -850, -357, -785, -357, -985, -430, -1110, -620, -1110, -720, -1060, -820, -1010];
const SHED_WALLS = ['#7f3f34', '#8a4437', '#8d8375', '#6f7468', '#d9d5c8'];
// Small unclassified buildings with no house nearby (b.hut): substations, bin sheds, bike sheds, technical huts and kiosks.
const HUT_WALLS = ['#565b56', '#6d716c', '#8b8a83', '#5c574f', '#6b5747', '#a7a59c', '#55625b', '#7a6a58']; // sheet metal, concrete, stained boards
const HUT_AREA = 60, GARDEN = 40; // m2; m from a house, where it is a garden shed or a cottage
const GARAGE_DOORS = 2, SHED_DOOR = 3; // sent to the shader as the "floors" of a plain wall
const INDUSTRIAL = new Set(['industrial', 'warehouse', 'parking', 'transportation', 'hangar', 'manufacture', 'sports_centre', 'sports_hall', 'stadium', 'grandstand']);
const ARENAS = new Set(['sports_centre', 'sports_hall', 'stadium', 'grandstand']); // one tall room, whatever the height
const CHURCHES = new Set(['church', 'cathedral', 'chapel']);
const OFFICES = new Set(['office', 'commercial', 'hospital', 'hotel', 'retail', 'supermarket']);
const FLATS = new Set([undefined, null, 'apartments', 'residential', 'dormitory']);

function classify(b, h, area, dist) {
  const c = b.c;
  if (CHURCHES.has(c)) return CHURCH;
  if (SHEDS.has(c) || b.hut || area < 28) return PLAIN;
  if (HOUSES.has(c)) return WOOD;
  if (INDUSTRIAL.has(c)) return INDUSTRY;
  if (h > 27 || (OFFICES.has(c) && (area > 4000 || dist > 1500))) return MODERN;
  if (FLATS.has(c)) {
    if (h < 8.5) return area < 260 ? WOOD : LAMELLA;
    if (h < 12.6 && area < 2500) return LANDSHOVDING;
  }
  return dist < 1700 ? STONE : LAMELLA;
}

export default {
  name: 'buildings',
  order: 10,
  async init(ctx) {
    const { THREE } = ctx;
    const { buildings } = await ctx.load('buildings');
    const passages = await loadPassages(ctx);
    ctx.progress('Raising buildings', 0.5);
    settleHeights(ctx, buildings);
    // Colliders (outer ring only; passages.js opens the courtyards and gateways).
    for (const b of buildings) if (!b.open) ctx.addCollider(flatToXZArray(b.r[0]), 'building', b);

    // The sky as physically based materials mirror it, borrowed for the window glass (one texture, kept up to date by sky-env.js).
    const mirror = new THREE.MeshStandardMaterial();
    ctx.sky?.reflect?.(mirror);
    const mat = facadeMaterial(THREE, ctx.sky?.uniforms?.night ?? { value: 0 }, mirror.envMap, ctx.quality === 'cinematic', ctx.materials.use(WALL_PHOTOS));
    const group = new THREE.Group();
    group.name = 'buildings';
    const add = (arrays) => {
      const m = new THREE.Mesh(toGeometry(THREE, arrays), mat);
      m.castShadow = true; m.receiveShadow = true;
      group.add(m);
    };
    add(new TileBuffer(1).arrays()); // empty, but it lets the shader compile while the worker builds
    // Don't draw the city behind the opaque loading screen: updates only start once loading is over.
    group.visible = false;
    let shown = false;
    ctx.onUpdate(() => { if (!shown) shown = group.visible = true; });
    ctx.scene.add(group);

    const { cols, rows, cell, x0, z0, h } = ctx.terrain ?? {}, grid = h ? { cols, rows, cell, x0, z0, h } : null;
    const runs = new Map(); // building index -> the streets through it
    buildings.forEach((b, i) => { const e = passages.byBuilding.get(b); if (e?.runs.length) runs.set(i, e.runs); });
    const ready = extrudeInWorker({ buildings, grid, runs }).catch((err) => {
      console.warn(`buildings worker: ${err.message || 'did not start'}; building on the main thread`);
      return extruder.build({ THREE, heightAt: grid ? heightField(grid).heightAt : () => 0 }, buildings, runs);
    }).then(({ tiles, stacks, doorsteps, canopies, stats }) => {
      group.clear();
      tiles.forEach(add);
      if (stacks.length) group.add(addNearby(ctx, mat, 'balconies', stacks, BALCONY_DIST, (b) => balcony(b, 1.25)));
      if (doorsteps.length) group.add(addNearby(ctx, mat, 'doorsteps', doorsteps, STEPS_DIST, stepModel));
      if (canopies.length) {
        const roofs = addNearby(ctx, mat, 'canopies', canopies, CANOPY_DIST, canopy);
        group.add(roofs);
        // Shops open once the city is ready, and some take over a wall with an entrance: no canopy through their sign.
        let done = false;
        ctx.onUpdate(() => {
          if (done || !ctx.shops) return;
          done = true;
          const taken = new Set(), key = (x, z) => Math.floor(x / 12) * 65536 + Math.floor(z / 12);
          for (const s of ctx.shops) for (const i of [-1, 0, 1]) for (const k of [-1, 0, 1]) taken.add(key(s.x + i * 6, s.z + k * 6));
          roofs.userData.drop((x, z) => taken.has(key(x, z)));
        });
      }
      Object.assign(ctx.stats, stats);
    });
    ctx.background('buildings', ready);
    /** `group` is empty until the promise `ready` is fulfilled; `data` is final at once. */
    ctx.buildings = { group, data: buildings, ready };
    ctx.stats.buildings = buildings.length;
  },
};

function extrudeInWorker(job) {
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL('../core/worker-buildings.js', import.meta.url), { type: 'module' });
    worker.onmessage = ({ data }) => { worker.terminate(); resolve(data); };
    worker.onerror = (err) => { worker.terminate(); reject(err); };
    worker.postMessage(job);
  });
}

/** 0..1 by place, not by position in the list: a building keeps its looks when others are added or removed. */
function chance({ r: [at] }) { return hash01(Math.abs(at[0] * 31 + at[1] * 17 + at.length) % 1000003); }

/** Low outbuildings and cottages whose height is a guess. Written back at once: bridges, wires and shops ask how high a wall is. */
function settleHeights(ctx, buildings) {
  let outbuildings = 0, cottages = 0, haga = 0, huts = 0;
  const homes = new Grid(GARDEN * 10);
  for (const b of buildings) if (HOUSES.has(b.c)) homes.insert(b, b.r[0][0], b.r[0][1], b.r[0][0], b.r[0][1]);
  const garden = ([x, y]) => homes.near(x, y, GARDEN * 10).some((o) => Math.abs(o.r[0][0] - x) < GARDEN * 10 && Math.abs(o.r[0][1] - y) < GARDEN * 10);
  for (const b of buildings) {
    if (!b.g || b.mh) continue;
    if (b.h > 80 && FLATS.has(b.c) && inside(HAGA, b.r[0][0] / 10, b.r[0][1] / 10)) {
      // Small plots have low wooden houses, the others landshövdingehus.
      b.h = Math.round(Math.abs(signedArea(b.r[0])) / 100 < 200 ? 64 + 9 * chance(b) : 98 + 12 * chance(b));
      haga++;
      continue;
    }
    if (!(LOW.has(b.c) || COTTAGES.has(b.c))) continue;
    const rings = b.r.map((r, i) => orient(r, i === 0)), area = rings.reduce((a, r) => a + signedArea(r), 0);
    const style = classify(b, b.h / 10, area, Math.hypot(rings[0][0], rings[0][1])), j = chance(b);
    if (!b.c && !b.n && area < HUT_AREA && !garden(b.r[0])) { b.hut = 1; b.h = Math.round(24 + 7 * j); huts++; }
    else if (isLow(b, style) || (!b.c && area < 28)) { b.h = Math.round(b.c === 'garage' || b.c === 'garages' ? 26 + 3 * j : 24 + 4 * j); outbuildings++; }
    else if (style === WOOD && area < 60 && COTTAGES.has(b.c)) { b.h = Math.round(28 + 6 * j); cottages++; }
  }
  Object.assign(ctx.stats, { outbuildings, cottages, haga, huts });
}

/** Does the outline (house on the left) turn left by more than some 12 degrees at point i? */
function outsideCorner(r, i) {
  const n = r.length, h = (i + n - 2) % n, k = (i + 2) % n;
  const ax = r[i] - r[h], ay = r[i + 1] - r[h + 1], bx = r[k] - r[i], by = r[k + 1] - r[i + 1];
  return ax * by - ay * bx > 0.2 * Math.hypot(ax, ay) * Math.hypot(bx, by);
}

function inside(ring, x, y) {
  let odd = false;
  for (let i = 0, k = ring.length - 2; i < ring.length; k = i, i += 2) {
    if (ring[i + 1] > y !== ring[k + 1] > y && x < ring[i] + (ring[k] - ring[i]) * (y - ring[i + 1]) / (ring[k + 1] - ring[i + 1])) odd = !odd;
  }
  return odd;
}

/**
 * Houses mapped inside the outline of a whole block as well: both would stand in the same place, their walls flickering
 * through each other. Returns a map from index to true (lower than the block, so out of sight) or false (sticks out).
 */
function nested(buildings) {
  const CELL = 500, cells = new Map(), out = new Map();
  const key = (x, y) => Math.floor(x / CELL) * 65536 + Math.floor(y / CELL);
  const skip = (b) => b.mh || b.open || b.c === 'stadium';
  buildings.forEach((b, i) => {
    if (skip(b)) return;
    const k = key(b.r[0][0], b.r[0][1]), list = cells.get(k);
    if (list) list.push(i); else cells.set(k, [i]);
  });
  buildings.forEach((b, bi) => {
    if (skip(b)) return;
    const o = b.r[0];
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (let i = 0; i < o.length; i += 2) { x0 = Math.min(x0, o[i]); x1 = Math.max(x1, o[i]); y0 = Math.min(y0, o[i + 1]); y1 = Math.max(y1, o[i + 1]); }
    if ((x1 - x0) * (y1 - y0) < 40000) return; // under 400 m2 there is no block to hide a house in
    for (let cx = Math.floor(x0 / CELL); cx <= Math.floor(x1 / CELL); cx++) for (let cy = Math.floor(y0 / CELL); cy <= Math.floor(y1 / CELL); cy++) {
      for (const i of cells.get(cx * 65536 + cy) ?? []) {
        const r = buildings[i].r[0], n = r.length;
        if (i === bi || r[0] < x0 - 2 || r[0] > x1 + 2 || r[1] < y0 - 2 || r[1] > y1 + 2) continue;
        // Half a metre behind the middle of each wall: is that inside the other building too?
        const turn = signedArea(r) > 0 ? 5 : -5;
        let hits = 0;
        for (let v = 0; v < n; v += 2) {
          const w = (v + 2) % n, dx = r[w] - r[v], dy = r[w + 1] - r[v + 1], L = Math.hypot(dx, dy) || 1;
          const x = (r[v] + r[w]) / 2 - (dy / L) * turn, y = (r[v + 1] + r[w + 1]) / 2 + (dx / L) * turn;
          if (inside(o, x, y) && !b.r.some((hole, q) => q && inside(hole, x, y))) hits++;
        }
        const all = hits * 2 === n, h = buildings[i].h;
        if (all && (h < b.h || (h === b.h && !(out.get(bi) === true)))) out.set(i, true);
        else if (hits * 4 >= n && !out.has(i) && !out.has(bi)) out.set(i, false);
      }
    }
  });
  return out;
}

/** Whether the facade is that of a landshövdingehus, stone house, lamella block, wooden house or church. */
export function isOldHouse(b) {
  const rings = b.r.map((r, i) => orient(r, i === 0)), area = rings.reduce((a, r) => a + signedArea(r), 0);
  const style = classify(b, b.h / 10, area, Math.hypot(rings[0][0], rings[0][1]));
  return (style >= LANDSHOVDING && style <= WOOD) || style === CHURCH;
}

function isLow(b, style) { return !!b.hut || style === PLAIN && !!b.g && !b.mh && b.h < 60 && LOW.has(b.c); }

export const extruder = {
  /** The geometry of all buildings as plain arrays. `ctx` is { THREE, heightAt }: this also runs in a worker. */
  build(ctx, buildings, gateways) {
    const { THREE } = ctx, SRGB = THREE.SRGBColorSpace;
    // Tile by first vertex, then build tile by tile so that one scratch buffer serves them all.
    const tiles = new Map();
    for (let bi = 0; bi < buildings.length; bi++) {
      const o = buildings[bi].r[0];
      const key = Math.floor(o[0] / 10 / TILE) * 4096 + Math.floor(-o[1] / 10 / TILE);
      const list = tiles.get(key);
      if (list) list.push(bi); else tiles.set(key, [bi]);
    }
    // Pitch-side outlines of the stadiums that have separately mapped lower stands inside them.
    const bowls = buildings.filter((b) => b.c === 'stadium' && b.r.length > 1).map((b) => {
      const hole = orient(b.r[1], true);
      const tiers = buildings.filter((o) => o.c === 'stadium' && o.r.length === 1 && clearOf([hole], o.r[0].reduce((q, x, i) => q + (i & 1 ? 0 : x), 0) / o.r[0].length / 5, o.r[0].reduce((q, y, i) => q + (i & 1 ? y : 0), 0) / o.r[0].length / 5, 0));
      return { b, hole, tiers, seat: SEAT[Math.floor(hash01(buildings.indexOf(b)) * SEAT.length)] };
    }).filter((o) => o.tiers.length);
    const within = nested(buildings);
    const t = new TileBuffer();
    const soffitCol = new THREE.Color(SOFFIT), cornice = new THREE.Color(), cap = new THREE.Color();
    const col = new THREE.Color(), roofCol = new THREE.Color(), hsl = {};
    let guessed = 0, pitched = 0, balconies = 0, parapets = 0, bare = 0, plant = 0;
    const stacks = [], doorsteps = [], canopies = []; // see addNearby

    const meshes = [];
    for (const list of tiles.values()) {
      t.reset();
      for (const bi of list) if (!buildings[bi].open && !within.get(bi)) addBuilding(bi); // open roofs: canopies.js
      meshes.push(t.arrays());
    }
    return {
      tiles: meshes, stacks: new Float32Array(stacks), doorsteps: new Float32Array(doorsteps), canopies: new Float32Array(canopies),
      stats: {
        buildingsGuessedHeight: guessed, buildingsPitchedRoof: pitched, balconies, doorsteps: doorsteps.length / STACK,
        entrances: canopies.length / STACK, parapets, flatRoofsWithoutParapet: bare, roofPlant: plant, nested: within.size,
      },
    };

    function addBuilding(bi) {
      const b = buildings[bi];
      const steeple = STEEPLES[b.n], mh = (b.mh || 0) / 10;
      const h = steeple ? steeple.eaves : b.h / 10;
      if (b.g) guessed++;
      const j = chance(b), j2 = (j * 977) % 1, j3 = (j * 7919) % 1;

      // Rings in metres, x east / y north. Outer counter-clockwise, courtyards clockwise, so that the
      // solid is always on the left of an edge and (dy, -dx) points out of the wall.
      const rings = b.r.map((r, i) => orient(r, i === 0));
      if (within.has(bi)) rings[0] = insetRing(rings[0], -0.08) ?? rings[0];
      const outer = rings[0];
      let area = 0, perim = 0;
      for (const r of rings) { area += signedArea(r); perim += perimeter(r); }
      const x0 = outer[0], y0n = outer[1];
      const seen = SEEN.find(({ at: [x, y] }) => Math.abs(x - x0) < 120 && Math.abs(y - y0n) < 120 && inside(outer, x, y));
      const avenyn = !seen && h > 9 && toSegment(x0, y0n, ...AVENYN) < AVENYN_WIDTH;
      let style = seen ? seen.style : classify(b, h, area, Math.hypot(x0, y0n));
      if (avenyn && style === STONE && !b.fc && (j * 131) % 1 < 0.3) style = LAMELLA; // a third of the avenue was rebuilt after the war
      const low = isLow(b, style), garage = low && (b.c === 'garage' || b.c === 'garages');

      let brick = false;
      if (steeple?.wall) { col.set(steeple.wall); brick = !!steeple.brick; }
      else if (seen) col.set(seen.wall);
      else if (b.fc) {
        // OSM colours are often pure primaries; pull them towards something a painter would mix.
        col.set(b.fc).getHSL(hsl, SRGB);
        const lemon = hsl.h > 0.12 && hsl.h < 0.2; // pure yellow -> ochre
        // "blue" on the map is a dusty blue-grey on a wall; toned down in place it would turn violet.
        if (hsl.h > 0.5 && hsl.h < 0.78 && hsl.s > 0.25) { hsl.h = 0.57; hsl.s = 0.2; hsl.l = Math.min(0.75, Math.max(0.52, hsl.l)); }
        col.setHSL(lemon ? 0.115 : hsl.h, Math.min(hsl.s, 0.42), Math.min(0.82, Math.max(0.3, hsl.l * (hsl.s > 0.8 && hsl.l < 0.55 ? 0.75 : 1) + (lemon ? 0.2 : 0))), SRGB);
      } else {
        const p = avenyn ? 0.14 : style === STONE ? 0.3 : style === LAMELLA ? 0.55 : style === INDUSTRY ? 0.3 : 0;
        brick = j2 < p;
        const pal = brick ? BRICK : b.hut ? HUT_WALLS : low && !garage ? SHED_WALLS : avenyn && (style === STONE || style === LAMELLA) ? AVENYN_WALLS
          : (style === WOOD || style === LANDSHOVDING) && (inside(HAGA, x0, y0n) || toSegment(x0, y0n, ...HAGA_NYGATA) < 70) ? HAGA_WALLS : PALETTE[style];
        col.set(pal[Math.floor(j * pal.length)]);
      }

      const roof = steeple ? { kind: 'flat', eaves: h } : planRoof(b, style, outer, rings, h - mh, area, perim, j3, low && b.c !== 'garages' && j2 < (b.hut ? 0.2 : 0.7));
      if (roof.kind !== 'flat') pitched++;
      const roofStyle = roof.kind === 'flat' && !steeple ? ROOF_FLAT
        : roof.kind === 'inset' || style === CHURCH || style === MODERN || style === INDUSTRY || b.hut || seen || (style === STONE && !b.rc && (j * 313) % 1 < 0.55) ? ROOF_METAL : ROOF_TILE;
      if (steeple || (seen?.roof && roof.kind !== 'flat')) roofCol.set((steeple ?? seen).roof);
      else if (b.rc) {
        // Tagged colours are often read off sunlit aerial photos; our own sun brightens them once more.
        roofCol.set(b.rc).getHSL(hsl, SRGB);
        const copper = hsl.h > 0.25 && hsl.h < 0.52; // verdigris is pale and chalky, never emerald
        const flat = roofStyle === ROOF_FLAT, blue = !copper && hsl.h > 0.5 && hsl.h < 0.75, grey = hsl.s < 0.13 || blue; // sheet, not clay
        roofCol.setHSL(copper ? hsl.h * 0.45 + 0.13 + j3 * 0.04 : hsl.h, Math.min(hsl.s, copper ? 0.1 : blue ? 0.08 : 0.42),
          copper ? Math.min(0.68, Math.max(0.5, hsl.l * 0.88)) : flat ? Math.min(hsl.l, 0.5) : grey ? Math.min(0.58, hsl.l * 0.75) : Math.min(0.43, hsl.l * 0.64), SRGB);
      }
      else if (roofStyle === ROOF_FLAT) roofCol.set(FELT[Math.floor(j3 * FELT.length)]).offsetHSL(0, 0, (j - 0.5) * 0.06);
      else { const pal = roofStyle === ROOF_TILE ? TILE_ROOF : METAL_ROOF; roofCol.set(pal[Math.floor(j2 * pal.length)]); }

      // The street door sits near the uphill side so no floor is buried; the walls run down to the lowest
      // corner as a stone basement. On steep sites the lift is limited, so roofs don't tower over the hill.
      let lo = Infinity, hi = -Infinity;
      const ground = rings.map((r) => {
        const g = new Array(r.length / 2);
        for (let i = 0; i < g.length; i++) g[i] = ctx.heightAt(r[2 * i], -r[2 * i + 1]);
        return g;
      });
      for (const y of ground[0]) { if (y < lo) lo = y; if (y > hi) hi = y; }
      if (!isFinite(lo) || !isFinite(hi)) lo = hi = 0;
      const drop = hi - lo;
      const base = lo + (low ? drop * 0.6 : h < 3 ? 0 : drop < 2 ? drop : Math.min(Math.max(2, drop * 0.6), 5)) + mh;
      const bottom = mh ? base : lo - 0.5;
      const eaves = roof.eaves, yE = base + eaves;
      // Churches get a single row of tall windows (two in towers).
      const floors = style === CHURCH ? (eaves > 18 ? 2 : 1) : ARENAS.has(b.c) || style === PLAIN ? 1 : Math.max(1, Math.round((eaves - 0.5) / FLOOR));
      const seed = Math.floor(j3 * 255);

      const ov = roof.kind !== 'flat' && area > 40 && EAVES[style] || 0;
      const over = ov ? rings.map((r) => insetRing(r, -ov)) : NO_RINGS;
      const eaveDrop = roof.kind === 'inset' ? Math.min(0.2, (ov * roof.rise) / roof.inset) : 0;

      const lower = bowls.find((o) => o.tiers.includes(b));
      if (lower) { col.set('#a5a39c'); lowerStand(t, outer, lower.hole, lo - 0.5, base + 1, base + LOWER_TIER, col, lower.seat, seed, triangulate([outer])); return; }

      // ---- walls
      const runs = gateways.get(bi);
      t.setColor(col);
      // Row houses keep a door on every wall: their longest ones are shared, so those doors are never seen.
      const small = style === WOOD && area < 400 && !ROWS.has(b.c) ? houseDoors(outer, ground[0], base, BAY[WOOD], j) : null;
      const doors = low ? shedDoors(outer, garage, area, j2) : null;
      const flags = (brick ? F_BRICK : 0) | (mh ? F_RAISED : 0), office = style === MODERN && !mh && area > 150;
      // Offices: bays as the shader draws them, and an entrance as wide as `span` bays on the front and the back.
      const narrow = seed / 255 < 0.45, wide = !narrow && seed / 255 < 0.75, span = wide ? 1 : 3;
      const bay = mh ? 0 : office ? (narrow ? 1.6 : wide ? 2.7 : 1.35) : BAY[style];
      const sunny = balconySides(style === LAMELLA && !mh && floors >= 3 && floors <= 12 && j2 < 0.72 ? outer : null);
      const fronts = office ? houseDoors(outer, ground[0], base, bay, j) : small;
      for (let ri = 0; ri < rings.length; ri++) {
        const r = rings[ri], g = ground[ri], n = r.length;
        if (ri && b.c === 'stadium') {
          // The pitch side is open: rows of seats climb away under the roof.
          const back = [16, 11, 7, 4].map((d) => insetRing(r, d)).find(Boolean);
          // Where the ring is narrow the seats stop short of the outer wall.
          for (let pass = 0; back && pass < 12; pass++) {
            const pull = new Set();
            for (let v = 0; v < n; v += 2) {
              const w = (v + 2) % n;
              for (const m of [0, 0.25, 0.5, 0.75]) {
                if (!clearOf([outer], back[v] + (back[w] - back[v]) * m, back[v + 1] + (back[w + 1] - back[v + 1]) * m, 1.5)) { pull.add(v); if (m) pull.add(w); }
              }
            }
            if (!pull.size) break;
            for (const v of pull) { back[v] += (r[v] - back[v]) * 0.15; back[v + 1] += (r[v + 1] - back[v + 1]) * 0.15; }
          }
          if (back) { stands(t, r, back, base + (bowls.some((o) => o.b === b) ? LOWER_TIER + 0.6 : 1.2), base, yE - 2.2, yE, col, soffitCol, SEAT[Math.floor(j * SEAT.length)], seed); t.setColor(col); continue; }
        }
        for (let i = 0; i < n; i += 2) {
          const k = (i + 2) % n;
          const ax = r[i], ay = r[i + 1], dx = r[k] - ax, dy = r[k + 1] - ay;
          const L = Math.hypot(dx, dy);
          if (L < 0.01) continue;
          t.setNormal(dy / L, 0, dx / L);
          const bays = bay ? Math.floor(L / bay + 0.25) : 0;
          // Gateways: the wall starts above the opening where a street goes through (see passages.js).
          const gates = runs?.length ? wallOpenings(runs, ax, -ay, ax + dx, -ay - dy) : NO_GATES;
          for (const o of gates) o.push(Math.max(bottom, Math.min(yE, Math.min(...[o[0], o[1]].map((s) => ctx.heightAt(ax + dx * s, -ay - dy * s))) + passageHeight(o[2], h) - 0.15)));
          const blanks = gates.length && bays ? blankBays(gates, bays, L, base, eaves, floors, style) : NO_GATES;
          let door = !bays || (fronts && (ri || !fronts.includes(i))) || (office && bays < span + 2) ? 0 : doorBay(bays, g[i / 2] - base, g[k / 2] - base, (j * 131 + L * 0.37) % 1) + 1;
          if (door && !ri && sunny.backs && sunny.sides.includes(i)) door = 0; // the entrances are on the other side
          if (door && blanks.length) door = freeBay(door - 1, blanks, bays, office ? (span - 1) / 2 : 0, g[i / 2] - base, g[k / 2] - base) + 1;
          if (door && office) {
            door = Math.min(Math.max(door, 2), bays - 1, 62);
            const m = (door - 0.5) / bays, w = (L / bays) * span * 0.5, ch = Math.min(2.72, (eaves / floors) * 0.92 + 0.09);
            canopies.push(ax + dx * m, base + ch, -ay - dy * m, dx / L, dy / L, w + 0.25, 0, 1, 0.055, 0.06, 0.065);
          }
          if (door && !ri) sunny.doors[i] = door;
          if (door && style !== INDUSTRY) {
            const m = (door - 0.5) / bays, rise = base - (g[i / 2] + (g[k / 2] - g[i / 2]) * m);
            if (rise > 0.12) doorsteps.push(ax + dx * m, base + 0.02, -ay - dy * m, dx / L, dy / L, office ? (L / bays) * span * 0.5 : 0.85, 0, 1, STEP.r, STEP.g, STEP.b);
          }
          const count = doors ? (ri || !doors.includes(i) ? 1 : garage ? GARAGE_DOORS : SHED_DOOR) : floors, bits = flags | (door << DOOR_SHIFT);
          t.setFac(style, seed, count, bits);
          let cuts = roof.planes ? edgeCuts(roof.planes, ax, ay, dx, dy) : NO_CUTS;
          if (gates.length) cuts = [...new Set([...cuts, ...gates.flatMap((o) => [o[0], o[1]]), ...blanks.flatMap((o) => [o[0], o[1]])])].sort((p, q) => p - q);
          let d0 = base - g[i / 2], d1 = base - g[k / 2];
          if (d0 > 2.4 || d1 > 2.4 || d0 < -0.3 || d1 < -0.3) {
            // Where the ground bulges above the straight line between the corners, windows would drown in it.
            let up = 0;
            for (const m of [0.25, 0.5, 0.75]) up = Math.max(up, d0 + (d1 - d0) * m - base + ctx.heightAt(ax + dx * m, -ay - dy * m));
            d0 -= up; d1 -= up;
          }
          if (door && style === LAMELLA && L > 14 && floors > 2 && !mh) {
            // The other entrances of a long block, the same ones as in the shader: steps up to those above the ground.
            for (let b = (door - 1) % ENTRANCES; b < bays - 1; b += ENTRANCES) {
              const m = (b + 0.5) / bays, rise = d0 + (d1 - d0) * m;
              if (b > 0 && b !== door - 1 && rise > 0.12 && rise < 0.66) doorsteps.push(ax + dx * m, base + 0.02, -ay - dy * m, dx / L, dy / L, 0.85, 0, 1, STEP.r, STEP.g, STEP.b);
            }
          }
          const deep = (s) => t.setDepth(mh ? 0 : d0 + (d1 - d0) * s);
          const gateAt = (s0, s1) => gates.find((o) => s0 >= o[0] - 1e-9 && s1 <= o[1] + 1e-9);
          t.setCorners(outsideCorner(r, i), outsideCorner(r, k));
          for (let q = 0; q < cuts.length - 1; q++) {
            const s0 = cuts[q], s1 = cuts[q + 1];
            const px = ax + dx * s0, py = ay + dy * s0, qx = ax + dx * s1, qy = ay + dy * s1;
            const e0 = roof.planes ? roofAt(roof.planes, px, py) : 0, e1 = roof.planes ? roofAt(roof.planes, qx, qy) : 0;
            const gate = gateAt(s0, s1), y0 = gate ? gate[3] : bottom, v0 = y0 - base;
            if (blanks.length) t.setFac(style | ((blanks.find((o) => s0 >= o[0] - 1e-9 && s1 <= o[1] + 1e-9)?.[2] ?? 0) << 4), seed, count, bits);
            deep(s0); t.vert(px, y0, -py, L * s0, v0, L, eaves);
            deep(s1); t.vert(qx, y0, -qy, L * s1, v0, L, eaves);
            t.vert(qx, yE + e1, -qy, L * s1, eaves + e1, L, eaves);
            deep(s0); t.vert(px, yE + e0, -py, L * s0, eaves + e0, L, eaves);
            if (gate || !gates.length) { t.quad(); continue; }
            // A corner where the top of the opening beside it ends, or a hairline of sky shows along the joint.
            const at = t.nv - 4, left = q ? gateAt(cuts[q - 1], s0) : null, right = q < cuts.length - 2 ? gateAt(s1, cuts[q + 2]) : null;
            const l = left ? t.nv : at; if (left) t.vert(px, left[3], -py, L * s0, left[3] - base, L, eaves);
            const m = right ? t.nv : at + 1; if (right) deep(s1), t.vert(qx, right[3], -qy, L * s1, right[3] - base, L, eaves);
            if (right) t.tri(at, at + 1, m);
            if (left) t.tri(at, m, l);
            t.tri(l, m, at + 2); t.tri(l, at + 2, at + 3);
          }
          t.setCorners(false, false);
          if (gates.length && !mh && (style >= LANDSHOVDING && style <= WOOD || style === CHURCH)) {
            cap.setRGB(0.82, 0.8, 0.74).lerp(col, 0.4); // the shader's colour for window surrounds
            t.setColor(cap); t.setFac(ROOF_FLAT, seed, 1, 0);
            for (const o of gates) gateSurround(t, ctx, ax, ay, dx / L, dy / L, L, o);
            t.setColor(col); t.setNormal(dy / L, 0, dx / L);
          }
        }
      }

      // ---- balconies: stacks of them along the sunny long side of post-war blocks
      if (sunny.sides.length) {
        const r = outer, n = r.length, fh = eaves / floors, every = j < 0.5 ? 3 : 4;
        col.set(BALCONY[Math.floor(j3 * BALCONY.length)]);
        for (const i of sunny.sides) {
          const k = (i + 2) % n, L = Math.hypot(r[k] - r[i], r[k + 1] - r[i + 1]), door = sunny.doors[i];
          const dx = (r[k] - r[i]) / L, dy = (r[k + 1] - r[i + 1]) / L, bays = Math.floor(L / BAY[LAMELLA] + 0.25), bw = L / bays;
          for (let b = 1; b < bays - 1; b += every) {
            if (door && (b - door + 1) % ENTRANCES === 0) continue; // a stairwell
            const u = (b + 0.5) * bw, x = r[i] + dx * u, z = -r[i + 1] - dy * u;
            // Uphill the street would run through the lowest ones.
            const first = Math.max(1, Math.ceil((ctx.heightAt(x, z) - base + 1.6) / fh)), count = floors - first;
            if (count < 1) continue;
            stacks.push(x, base + fh * first, z, dx, dy, Math.min(1.45, bw * 0.46), fh, count, col.r, col.g, col.b);
            balconies += count;
          }
        }
      }

      // ---- underside of the eaves: from a little below the wall top out to the edge of the roof
      if (ov) { t.setColor(soffitCol); t.setFac(PLAIN, seed, 1, F_RAISED); }
      for (let ri = 0; ri < over.length; ri++) {
        const r = rings[ri], o = over[ri];
        if (!o) continue;
        const n = r.length;
        for (let i = 0; i < n; i += 2) {
          const k = (i + 2) % n;
          const ax = r[i], ay = r[i + 1], dx = r[k] - ax, dy = r[k + 1] - ay;
          const L = Math.hypot(dx, dy);
          if (L < 0.01) continue;
          const nx = (dy / L) * ov, ny = (-dx / L) * ov;
          // Tilted outwards more than it really is, so that it catches the light bounced off the street.
          t.setNormal((dy / L) * 0.95, -0.3, (dx / L) * 0.95);
          const cuts = roof.planes ? edgeCuts(roof.planes, ax, ay, dx, dy) : NO_CUTS, last = cuts.length - 1;
          for (let q = 0; q < last; q++) {
            const s0 = cuts[q], s1 = cuts[q + 1];
            const px = ax + dx * s0, py = ay + dy * s0, qx = ax + dx * s1, qy = ay + dy * s1;
            const ox = q === 0 ? o[i] : px + nx, oy = q === 0 ? o[i + 1] : py + ny;
            const wx = q === last - 1 ? o[k] : qx + nx, wy = q === last - 1 ? o[k + 1] : qy + ny;
            const f = roof.planes;
            t.vert(px, yE - 0.18 + (f ? roofAt(f, px, py) : 0), -py, L * s0, 4, L, 5);
            t.vert(qx, yE - 0.18 + (f ? roofAt(f, qx, qy) : 0), -qy, L * s1, 4, L, 5);
            t.vert(wx, yE + (f ? roofAt(f, wx, wy) : -eaveDrop), -wy, L * s1, 4.5, L, 5);
            t.vert(ox, yE + (f ? roofAt(f, ox, oy) : -eaveDrop), -oy, L * s0, 4.5, L, 5);
            t.quad();
          }
        }
      }

      // ---- roof
      t.setColor(roofCol); t.setFac(roofStyle, seed, 0, 0);
      if (roof.planes) {
        for (let i = 0; i < roof.planes.length; i++) {
          const poly = clipToPlane(over[0] || outer, roof.planes, i);
          if (poly.length < 6) continue;
          const [a, c, d] = roof.planes[i];
          const g = Math.hypot(a, c), nl = Math.hypot(g, 1);
          t.setNormal(-a / nl, 1 / nl, c / nl);
          const ux = g > 1e-6 ? c / g : 1, uy = g > 1e-6 ? -a / g : 0; // u runs the same way as on the walls: the shader relies on it
          const up = g > 1e-6 ? nl / g : 0;
          const start = t.nv;
          for (let v = 0; v < poly.length; v += 2) {
            const x = poly[v], y = poly[v + 1], e = a * x + c * y + d;
            const rx = x - x0, ry = y - y0n;
            t.vert(x, yE + e, -y, rx * ux + ry * uy, up ? e * up : rx * uy - ry * ux, 0, 0);
          }
          t.faces(start, triangulate([poly]));
        }
      } else {
        let top = rings, yT = yE;
        if (roof.kind === 'inset') {
          top = roof.top; yT = yE + roof.rise;
          for (let q = 0; q < rings.length; q++) {
            const r = over[q] || rings[q], drop = over[q] ? eaveDrop : 0;
            const run = roof.inset + (over[q] ? ov : 0), rise = roof.rise + drop, sl = Math.hypot(run, rise), y0 = yE - drop;
            const s = top[q], n = r.length;
            for (let i = 0; i < n; i += 2) {
              const k = (i + 2) % n;
              const dx = r[k] - r[i], dy = r[k + 1] - r[i + 1], L = Math.hypot(dx, dy) || 1;
              t.setNormal((dy / L) * rise / sl, run / sl, (dx / L) * rise / sl);
              const along = (x, y) => ((x - r[i]) * dx + (y - r[i + 1]) * dy) / L;
              t.vert(r[i], y0, -r[i + 1], 0, 0, 0, 0);
              t.vert(r[k], y0, -r[k + 1], L, 0, 0, 0);
              t.vert(s[k], yT, -s[k + 1], along(s[k], s[k + 1]), sl, 0, 0);
              t.vert(s[i], yT, -s[i + 1], along(s[i], s[i + 1]), sl, 0, 0);
              t.quad();
            }
          }
        }
        if (roof.kind === 'flat' && !steeple && area > 300 && h > 5) {
          // Footprints with very short edges only take a thin coping; the odd one takes none.
          const lined = [COPING, 0.12].map((w) => rings.map((r) => insetRing(r, w))).find((l) => l.every(Boolean));
          if (lined) {
            top = lined; yT = yE - PARAPET;
            parapet(t, rings, lined, yE, yT, col.copy(roofCol).lerp(soffitCol, 0.35), seed);
            parapets++;
          } else bare++;
          if (area > PLANT_AREA && b.c !== 'stadium') plant += addPlant(top, yT, area, seed, j, ARCADES[b.n], style === INDUSTRY || style === MODERN);
          t.setColor(roofCol); t.setFac(roofStyle, seed, 0, 0);
        }
        t.setNormal(0, 1, 0);
        const start = t.nv;
        for (const r of top) for (let v = 0; v < r.length; v += 2) t.vert(r[v], yT, -r[v + 1], r[v] - x0, r[v + 1] - y0n, 0, 0);
        t.faces(start, roof.tris || triangulate(top));
      }

      if (steeple) raise(steeple, base, bottom, yE, col, roofCol, brick, seed);

      // ---- chimney on the ridge
      if (roof.box && !mh && area > 60 && (style === WOOD || style === LANDSHOVDING || style === STONE || style === LAMELLA)) {
        const { cx, cy, ax, ay, hl } = roof.box;
        const s = (j2 - 0.5) * hl;
        const px = cx + ax * s, py = cy + ay * s;
        const y1 = yE + roofAt(roof.planes, px, py);
        col.set(BRICK[Math.floor(j3 * 3)]);
        t.setColor(col); t.setFac(PLAIN, seed, 1, F_BRICK | F_RAISED);
        chimney(t, px, py, ax, ay, 0.55, 0.4, y1 - 0.8, y1 + 0.9);
      }
    }

    /** Ridged roofs, tower and spire of a church. */
    function raise(s, base, bottom, yE, wall, slate, brick, seed) {
      const flags = (brick ? F_BRICK : 0) | F_RAISED;
      for (const [cx, cy, deg, hl, hw] of s.naves) {
        const ax = Math.cos(deg * Math.PI / 180), ay = Math.sin(deg * Math.PI / 180), rise = hw * 1.15, sl = Math.hypot(hw, rise);
        const at = (u, v) => [cx + ax * u - ay * v, cy + ay * u + ax * v];
        for (const e of [-1, 1]) {
          const [px, py] = at(-hl * e, -hw * e), [qx, qy] = at(hl * e, -hw * e), [r0x, r0y] = at(-hl * e, 0), [r1x, r1y] = at(hl * e, 0);
          t.setColor(slate); t.setFac(ROOF_METAL, seed, 0, 0);
          t.setNormal(ay * e * rise / sl, hw / sl, ax * e * rise / sl);
          t.vert(px, yE, -py, 0, 0, 0, 0); t.vert(qx, yE, -qy, 2 * hl, 0, 0, 0);
          t.vert(r1x, yE + rise, -r1y, 2 * hl, sl, 0, 0); t.vert(r0x, yE + rise, -r0y, 0, sl, 0, 0);
          t.quad();
          // The gable at this end.
          const [gx, gy] = at(hl * e, hw * e), n = t.nv;
          t.setColor(wall); t.setFac(CHURCH, seed, 1, flags);
          t.setNormal(ax * e, 0, -ay * e);
          t.vert(qx, yE, -qy, 0, 0, 0.5, 40); t.vert(gx, yE, -gy, 2 * hw, 0, 0.5, 40); t.vert(r1x, yE + rise, -r1y, hw, rise, 0.5, 40);
          t.faces(n, [[0, 1, 2]]);
        }
      }
      const [cx, cy, hw, wallTop, top] = s.tower, turn = s.naves[0][2] * Math.PI / 180, y0 = base + wallTop, y1 = base + top;
      const R = hw * Math.SQRT2;
      t.setColor(wall); t.setFac(CHURCH, seed, Math.round(wallTop / 11), flags);
      drum(t, cx, cy, 4, turn, R, bottom, R, y0, base);
      cornice.copy(wall).lerp(soffitCol, 0.5);
      t.setColor(cornice); t.setFac(PLAIN, seed, 1, F_RAISED | F_BRICK);
      drum(t, cx, cy, 4, turn, R + 0.5, y0 - 0.6, R + 0.5, y0 + 0.3, y0);
      lid(t, cx, cy, 4, turn, R + 0.5, y0 + 0.3);
      cap.set(s.cap); t.setColor(cap); t.setFac(ROOF_METAL, seed, 0, 0);
      const o = hw / Math.cos(Math.PI / 8); // an octagon as wide as the tower
      if (s.top === 'lantern') {
        const H = y1 - y0;
        drum(t, cx, cy, 4, turn, R, y0 + 0.3, hw * 0.75, y0 + H * 0.3, y0);
        t.setColor(cornice); t.setFac(CHURCH, seed, 1, F_RAISED | F_BRICK);
        drum(t, cx, cy, 8, turn, o * 0.55, y0 + H * 0.28, o * 0.55, y0 + H * 0.55, y0 + H * 0.28);
        t.setColor(cap); t.setFac(ROOF_METAL, seed, 0, 0);
        drum(t, cx, cy, 8, turn, o * 0.66, y0 + H * 0.55, o * 0.45, y0 + H * 0.68, y0);
        drum(t, cx, cy, 8, turn, o * 0.45, y0 + H * 0.68, o * 0.1, y0 + H * 0.78, y0);
        drum(t, cx, cy, 8, turn, o * 0.1, y0 + H * 0.78, 0.04, y1, y0);
      } else {
        drum(t, cx, cy, 8, turn, o * 0.94, y0 + 0.3, 0.05, y1, y0);
        for (let i = 0; s.turrets && i < 4; i++) {
          const a = turn + (i + 0.5) * Math.PI / 2, d = R - 0.75;
          drum(t, cx + Math.cos(a) * d, cy + Math.sin(a) * d, 4, turn, 1, y0 + 0.3, 1, y0 + s.turrets * 0.35, y0);
          drum(t, cx + Math.cos(a) * d, cy + Math.sin(a) * d, 4, turn, 1.15, y0 + s.turrets * 0.35, 0.04, y0 + s.turrets, y0);
        }
      }
    }

    /**
     * Fan rooms and air handlers on a big flat roof, lined up with its longest wall, around the glass roofs of
     * arcades and, on halls, rows of skylights. Returns how many units fitted.
     */
    function addPlant(rs, y, area, seed, rnd, arcades, hall) {
      const r = rs[0], n = r.length;
      let best = 0, ax = 1, ay = 0, x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
      for (let i = 0; i < n; i += 2) {
        const k = (i + 2) % n, dx = r[k] - r[i], dy = r[k + 1] - r[i + 1], L = Math.hypot(dx, dy);
        if (L > best) { best = L; ax = dx / L; ay = dy / L; }
        x0 = Math.min(x0, r[i]); x1 = Math.max(x1, r[i]); y0 = Math.min(y0, r[i + 1]); y1 = Math.max(y1, r[i + 1]);
      }
      const want = Math.min(40, Math.ceil(area / 450)), put = [], glass = [];
      const glaze = (gx, gy, ux, uy, hl, hw, rise) => {
        col.set(GLASS); t.setColor(col); t.setFac(ROOF_GLASS, seed, 0, 0);
        skylight(t, gx, gy, ux, uy, hl, hw, y, rise);
        glass.push([gx - ux * hl, gy - uy * hl, gx + ux * hl, gy + uy * hl, hw]);
      };
      if (arcades) {
        for (const [ax0, ay0, ax1, ay1] of arcades) {
          const L = Math.hypot(ax1 - ax0, ay1 - ay0);
          glaze((ax0 + ax1) / 2, (ay0 + ay1) / 2, (ax1 - ax0) / L, (ay1 - ay0) / L, L / 2, 5, 3.2);
        }
      } else if (hall && area > 2500 && rnd < 0.6) {
        // Rows across the middle of the hall, wherever a whole one fits.
        const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, hl = 7 + rnd * 8, rows = Math.min(8, Math.floor(best / 14));
        for (let q = 0; q < rows; q++) {
          const s = (q - (rows - 1) / 2) * 9, gx = mx + ax * s, gy = my + ay * s;
          if ([-1, -0.5, 0, 0.5, 1].every((e) => clearOf(rs, gx - ay * hl * e, gy + ax * hl * e, 3))) glaze(gx, gy, -ay, ax, hl, 1.5, 0.9);
        }
      }
      for (let q = 0; q < want * 4 && put.length < want; q++) {
        const a = (rnd * 31 + q * 0.754878) % 1, b = (rnd * 57 + q * 0.56984) % 1, c = (rnd * 211 + q * 0.381966) % 1;
        const px = x0 + (x1 - x0) * a, py = y0 + (y1 - y0) * b;
        const big = put.length === 0 && area > 900; // the lift and fan room
        const hu = big ? 3 + 2.5 * c : 1 + 1.4 * c, hv = big ? 2.2 : 0.8 + 0.5 * a, reach = Math.hypot(hu, hv) + 1.2;
        if (put.some((o) => Math.hypot(o[0] - px, o[1] - py) < o[2] + reach) || !clearOf(rs, px, py, reach)) continue;
        if (glass.some((g) => toSegment(px, py, g[0], g[1], g[2], g[3]) < g[4] + reach)) continue;
        put.push([px, py, reach]);
        col.set(PLANT[Math.floor(c * PLANT.length)]);
        t.setColor(col); t.setFac(PLAIN, seed, 1, F_RAISED);
        chimney(t, px, py, ax, ay, hu, hv, y, y + (big ? 2.9 : 1.1 + 0.9 * b));
      }
      return put.length;
    }

    function triangulate(rs) {
      if (rs.length === 1 && isConvex(rs[0])) {
        const out = [];
        for (let i = 2; i < rs[0].length / 2; i++) out.push([0, i - 1, i]);
        return out;
      }
      const v2 = rs.map((r) => {
        const o = [];
        for (let i = 0; i < r.length; i += 2) o.push(new THREE.Vector2(r[i], r[i + 1]));
        return o;
      });
      return THREE.ShapeUtils.triangulateShape(v2[0], v2.slice(1));
    }

    /** Decide the roof: 'flat', 'planes' (height = min of planes above the eaves) or 'inset' (mansard skirt). */
    function planRoof(b, style, outer, rings, h, area, perim, r, hut) {
      const flat = { kind: 'flat', eaves: h };
      const rs = b.rs;
      if (rs === 'flat' || h < 2) return flat;
      const homely = style === LANDSHOVDING || style === STONE || style === LAMELLA || style === WOOD || style === CHURCH || hut;
      if (!rs && (!homely || h > 27 || area > 6000)) return flat;
      // A tagged total height includes the roof; heights derived from floor counts stop at the eaves.
      const fromFloors = b.g || Math.abs(((b.h - 10) / 31) % 1) < 0.02;
      const eavesFor = (rise) => (fromFloors ? h - Math.min(rise * 0.3, 0.9) : Math.max(h - rise, h * 0.5));

      const box = rings.length === 1 && outer.length <= 48 ? orientedBox(outer) : null;
      if (box && area / (4 * box.hl * box.hw) > (rs ? 0.72 : 0.84) && box.hw < 13) {
        const shape = rs || (style === WOOD || style === CHURCH || hut || r < 0.7 ? 'gabled' : 'hipped');
        const pitch = style === CHURCH ? 1.1 : style === LAMELLA ? 0.42 : style === WOOD ? 0.72 : hut ? 0.5 : 0.62;
        const rise = Math.min(box.hw * pitch, style === CHURCH ? 9 : 5, h * 0.8);
        return { kind: 'planes', planes: roofPlanes(shape, box, rise), eaves: eavesFor(rise), box };
      }
      if (hut) return flat;
      const width = (2 * area) / perim;
      const inset = Math.min(style === STONE ? 1.7 : 2.6, width * 0.33);
      if (inset < 0.8) return flat;
      const rise = inset * (style === STONE ? 1.5 : style === LAMELLA ? 0.45 : 0.8);
      const top = rings.map((q) => insetRing(q, inset));
      if (top.some((q) => !q)) return flat;
      // If the skirt folded over itself the triangles no longer add up to the ring area.
      const tris = triangulate(top);
      let want = 0, got = 0;
      for (const q of top) want += signedArea(q);
      const all = top.flat();
      for (const [i, k, l] of tris) {
        got += Math.abs((all[2 * k] - all[2 * i]) * (all[2 * l + 1] - all[2 * i + 1]) - (all[2 * l] - all[2 * i]) * (all[2 * k + 1] - all[2 * i + 1])) / 2;
      }
      if (want <= 0 || Math.abs(got - want) > want * 0.02) return flat;
      return { kind: 'inset', eaves: eavesFor(rise), rise, inset, top, tris };
    }
  },
};

// ---------------------------------------------------------------- footprint geometry (x east, y north)

const SURROUND = 0.26; // width of the stone around a gateway
const NO_CUTS = [0, 1], NO_GATES = [], NO_RINGS = [];

function signedArea(r) {
  let a = 0;
  for (let i = 0, n = r.length; i < n; i += 2) { const k = (i + 2) % n; a += r[i] * r[k + 1] - r[k] * r[i + 1]; }
  return a / 2;
}

function perimeter(r) {
  let p = 0;
  for (let i = 0, n = r.length; i < n; i += 2) { const k = (i + 2) % n; p += Math.hypot(r[k] - r[i], r[k + 1] - r[i + 1]); }
  return p;
}

/**
 * Bay (0-based) for the street door of a wall whose pavement runs from g0 to g1 metres relative to the ground
 * floor, or -1 if it is nowhere near the threshold. `r` (0..1) picks among equally good bays.
 */
/** The long walls of a post-war block that get balconies, those that want sun. `backs`: another long side is left for the doors. */
function balconySides(r) {
  const out = { sides: [], backs: false, doors: {} }, n = r?.length ?? 0;
  const len = (i) => Math.hypot(r[(i + 2) % n] - r[i], r[(i + 3) % n] - r[i + 1]);
  let best = 0;
  for (let i = 0; i < n; i += 2) best = Math.max(best, len(i));
  if (best <= 14) return out;
  for (let i = 0; i < n; i += 2) {
    if (len(i) < best * 0.8) continue;
    if ((r[(i + 3) % n] - r[i + 1]) * 0.6 - (r[(i + 2) % n] - r[i]) * 0.8 > 0) out.backs = true; // faces north-east
    else out.sides.push(i);
  }
  return out;
}

function doorBay(bays, g0, g1, r) {
  const at = (b) => Math.abs(g0 + ((g1 - g0) * (b + 0.5)) / bays);
  let b = Math.floor(r * bays);
  if (at(b) > 0.3) {
    const slope = g1 - g0;
    b = Math.abs(slope) < 1e-3 ? b : Math.min(bays - 1, Math.max(0, Math.round((-g0 / slope) * bays - 0.5)));
  }
  return b > 62 || at(b) > 0.7 ? -1 : b;
}

/** Where openings touch window bays: [s0, s1, floors to leave without windows], disjoint and in order. */
function blankBays(gates, bays, L, base, eaves, floors, style) {
  // Floor heights as in the shader.
  const g0 = style === STONE && floors > 2 ? Math.min(4, (eaves / floors) * 1.25) : eaves / floors, fh = floors > 1 ? (eaves - g0) / (floors - 1) : eaves;
  const out = [], room = SURROUND / L, edge = style === MODERN ? 0.02 : 0.11; // part of a bay beside its window that is plain wall
  for (const [s0, s1, , top] of gates) {
    const from = Math.max(0, Math.floor((s0 - room) * bays + edge)) / bays, to = Math.min(bays, Math.ceil((s1 + room) * bays - edge)) / bays;
    let n = 1;
    while (n < floors && n < 15 && g0 + (n - 1) * fh + 0.45 < top - base + SURROUND) n++; // 0.45: the lowest sills
    const last = out[out.length - 1];
    if (last && from < last[1] + 1e-9) { last[1] = Math.max(last[1], to); last[2] = Math.max(last[2], n); } else out.push([from, to, n]);
  }
  return out;
}

/** The bay nearest to `want` that is clear of all openings, `reach` bays to each side included, and level with the street; or -1. */
function freeBay(want, blanks, bays, reach, g0, g1) {
  const free = (b) => b >= reach && b < bays - reach && b < 62 && !blanks.some((o) => (b + reach + 1) / bays > o[0] + 1e-9 && (b - reach) / bays < o[1] - 1e-9)
    && Math.abs(g0 + ((g1 - g0) * (b + 0.5)) / bays) <= 0.7;
  for (let d = 0; d < bays; d++) { if (free(want - d)) return want - d; if (free(want + d)) return want + d; }
  return -1;
}

/** Dressed stone around a gateway: two posts and a lintel, a little proud of the wall. (dx, dy) runs along the wall. */
function gateSurround(t, ctx, ax, ay, dx, dy, L, [s0, s1, , top]) {
  const a = s0 * L, b = s1 * L, w = SURROUND, d = 0.07;
  const point = (u, out, y) => t.vert(ax + dx * u + dy * out, y, -ay - dy * u + dx * out, u, y - top, L, 1);
  const box = (u0, u1, y0, y1) => {
    t.setNormal(dy, 0, dx); point(u0, d, y0); point(u1, d, y0); point(u1, d, y1); point(u0, d, y1); t.quad();
    t.setNormal(-dx, 0, dy); point(u0, 0, y0); point(u0, d, y0); point(u0, d, y1); point(u0, 0, y1); t.quad();
    t.setNormal(dx, 0, -dy); point(u1, d, y0); point(u1, 0, y0); point(u1, 0, y1); point(u1, d, y1); t.quad();
    t.setNormal(0, 1, 0); point(u0, d, y1); point(u1, d, y1); point(u1, 0, y1); point(u0, 0, y1); t.quad();
    t.setNormal(0, -1, 0); point(u0, 0, y0); point(u1, 0, y0); point(u1, d, y0); point(u0, d, y0); t.quad();
  };
  const foot = (u) => ctx.heightAt(ax + dx * u, -ay - dy * u) - 0.3, l = a >= w, r = L - b >= w; // no post round a corner
  if (l) box(a - w, a, foot(a), top);
  if (r) box(b, b + w, foot(b), top);
  box(l ? a - w : a, r ? b + w : b, top, top + w);
}

/** A small house has a front door on its longest wall that can take one, and a garden door on the far side. */
function houseDoors(r, g, base, bay, rnd) {
  const n = r.length, out = [];
  let fx = 0, fy = 0;
  for (let round = 0; round < 2; round++) {
    let best = 0, at = -1;
    for (let i = 0; i < n; i += 2) {
      const k = (i + 2) % n, dx = r[k] - r[i], dy = r[k + 1] - r[i + 1], L = Math.hypot(dx, dy);
      if (L <= best || (round && (dx * fx + dy * fy) / L > -0.7)) continue;
      const bays = Math.floor(L / bay + 0.25);
      if (bays && doorBay(bays, g[i / 2] - base, g[k / 2] - base, (rnd * 131 + L * 0.37) % 1) >= 0) { best = L; at = i; }
    }
    if (at < 0) break;
    out.push(at);
    const k = (at + 2) % n;
    fx = (r[k] - r[at]) / best; fy = (r[k + 1] - r[at + 1]) / best;
  }
  return out;
}

/** Walls with doors in an outbuilding: the end of a garage, one or both long sides of a row, the long side of a shed. */
function shedDoors(r, garage, area, rnd) {
  const n = r.length, len = [];
  for (let i = 0; i < n; i += 2) len.push(Math.hypot(r[(i + 2) % n] - r[i], r[(i + 3) % n] - r[i + 1]));
  const longest = Math.max(...len), row = garage && longest > 9, out = [];
  if (!garage || row) {
    len.forEach((l, i) => { if (l > longest * 0.8) out.push(2 * i); });
    if (row && area / longest > 9) return out; // back to back
    return [out[Math.floor(rnd * 997) % out.length]];
  }
  len.forEach((l, i) => { if (l > 2.4) out.push(2 * i); });
  const short = Math.min(...out.map((i) => len[i / 2])), ends = out.filter((i) => len[i / 2] < short * 1.15);
  return ends.length ? [ends[Math.floor(rnd * 997) % ends.length]] : [];
}

/** Decimetre ring -> metre ring with the wanted winding. */
function orient(flat, ccw) {
  const n = flat.length, out = new Array(n);
  if (signedArea(flat) > 0 === ccw) for (let i = 0; i < n; i++) out[i] = flat[i] / 10;
  else for (let i = 0; i < n; i += 2) { out[i] = flat[n - 2 - i] / 10; out[i + 1] = flat[n - 1 - i] / 10; }
  return out;
}

function isConvex(r) {
  const n = r.length;
  for (let i = 0; i < n; i += 2) {
    const k = (i + 2) % n, l = (i + 4) % n;
    if ((r[k] - r[i]) * (r[l + 1] - r[k + 1]) - (r[k + 1] - r[i + 1]) * (r[l] - r[k]) < -1e-6) return false;
  }
  return true;
}

/** Smallest rectangle aligned with one of the edges: centre, long axis, half length, half width. */
function orientedBox(r) {
  let best = null, bestA = Infinity;
  for (let i = 0, n = r.length; i < n; i += 2) {
    const k = (i + 2) % n;
    let ax = r[k] - r[i], ay = r[k + 1] - r[i + 1];
    const l = Math.hypot(ax, ay);
    if (l < 1) continue;
    ax /= l; ay /= l;
    let u0 = Infinity, u1 = -Infinity, v0 = Infinity, v1 = -Infinity;
    for (let p = 0; p < n; p += 2) {
      const u = r[p] * ax + r[p + 1] * ay, v = r[p + 1] * ax - r[p] * ay;
      if (u < u0) u0 = u; if (u > u1) u1 = u; if (v < v0) v0 = v; if (v > v1) v1 = v;
    }
    const A = (u1 - u0) * (v1 - v0);
    if (A < bestA - 1e-6) { bestA = A; best = [ax, ay, u0, u1, v0, v1]; }
  }
  if (!best) return null;
  const [ax, ay, u0, u1, v0, v1] = best;
  const um = (u0 + u1) / 2, vm = (v0 + v1) / 2;
  const cx = um * ax - vm * ay, cy = um * ay + vm * ax;
  const hu = (u1 - u0) / 2, hv = (v1 - v0) / 2;
  return hu >= hv ? { cx, cy, ax, ay, hl: hu, hw: hv } : { cx, cy, ax: -ay, ay: ax, hl: hv, hw: hu };
}

/** Roof as planes [a, b, c]: height above eaves = min(a*x + b*y + c). Covers every convex OSM roof shape. */
function roofPlanes(shape, { cx, cy, ax, ay, hl, hw }, rise) {
  const out = [];
  // A plane rising inwards from the side whose outward direction is (nx, ny), `half` away from the centre.
  const side = (nx, ny, half, slope, lift = 0) => out.push([-nx * slope, -ny * slope, lift + slope * (half + nx * cx + ny * cy)]);
  const s = rise / hw;
  const long = (slope, lift) => { side(-ay, ax, hw, slope, lift); side(ay, -ax, hw, slope, lift); };
  const ends = (slope, lift) => { side(ax, ay, hl, slope, lift); side(-ax, -ay, hl, slope, lift); };
  switch (shape) {
    case 'hipped': long(s); ends(s); break;
    case 'half_hipped': long(s); ends(s * 1.2, rise * 0.55); break;
    case 'pyramidal': long(s); ends(rise / hl); break;
    case 'gambrel': long(s * 1.9); long(s * 0.5, rise * 0.5); break;
    case 'mansard': long(s * 1.9); ends(s * 1.9); long(s * 0.4, rise * 0.55); ends(s * 0.4, rise * 0.55); break;
    case 'round': long(s * 2.2); long(s * 0.9, rise * 0.35); long(s * 0.25, rise * 0.75); break;
    case 'dome': long(s * 2.2); ends(s * 2.2); long(s * 0.6, rise * 0.45); ends(s * 0.6, rise * 0.45); break;
    case 'skillion': side(ay, -ax, hw, Math.min(s / 2, 0.3)); break;
    default: long(s); // gabled, saltbox and anything unknown
  }
  return out;
}

function roofAt(planes, x, y) {
  let m = Infinity;
  for (const p of planes) { const e = p[0] * x + p[1] * y + p[2]; if (e < m) m = e; }
  return m;
}

/** Parameters 0..1 along an edge where the roof line bends (gable tops). */
function edgeCuts(planes, x, y, dx, dy) {
  const cuts = [0];
  for (let i = 0; i < planes.length; i++) for (let k = i + 1; k < planes.length; k++) {
    const p = planes[i], q = planes[k];
    const e0 = (p[0] - q[0]) * x + (p[1] - q[1]) * y + p[2] - q[2], de = (p[0] - q[0]) * dx + (p[1] - q[1]) * dy;
    if (Math.abs(de) < 1e-6) continue;
    const s = -e0 / de;
    if (s < 0.01 || s > 0.99) continue;
    const px = x + dx * s, py = y + dy * s;
    if (p[0] * px + p[1] * py + p[2] <= roofAt(planes, px, py) + 1e-4) cuts.push(s);
  }
  if (cuts.length > 2) cuts.sort((a, b) => a - b);
  cuts.push(1);
  return cuts;
}

/** The part of the footprint where plane i is the lowest one. */
function clipToPlane(ring, planes, i) {
  let poly = ring;
  const p = planes[i];
  for (let k = 0; k < planes.length && poly.length; k++) {
    if (k === i) continue;
    const a = planes[k][0] - p[0], b = planes[k][1] - p[1], c = planes[k][2] - p[2];
    const out = [];
    for (let v = 0, n = poly.length; v < n; v += 2) {
      const w = (v + 2) % n;
      const d0 = a * poly[v] + b * poly[v + 1] + c, d1 = a * poly[w] + b * poly[w + 1] + c;
      if (d0 >= 0) out.push(poly[v], poly[v + 1]);
      if (d0 >= 0 !== d1 >= 0) { const s = d0 / (d0 - d1); out.push(poly[v] + (poly[w] - poly[v]) * s, poly[v + 1] + (poly[w + 1] - poly[v + 1]) * s); }
    }
    poly = out;
  }
  return poly;
}

/** Ring moved `d` metres into the solid (left of its edges), or null if an edge would flip. */
function insetRing(r, d) {
  const n = r.length, out = new Array(n);
  for (let i = 0; i < n; i += 2) {
    const h = (i + n - 2) % n, k = (i + 2) % n;
    let ax = r[i] - r[h], ay = r[i + 1] - r[h + 1], bx = r[k] - r[i], by = r[k + 1] - r[i + 1];
    const la = Math.hypot(ax, ay) || 1, lb = Math.hypot(bx, by) || 1;
    ax /= la; ay /= la; bx /= lb; by /= lb;
    const m = 1 + ax * bx + ay * by;
    if (m < 0.35) return null;
    out[i] = r[i] - ((ay + by) / m) * d;
    out[i + 1] = r[i + 1] + ((ax + bx) / m) * d;
  }
  for (let i = 0; i < n; i += 2) {
    const k = (i + 2) % n;
    if ((out[k] - out[i]) * (r[k] - r[i]) + (out[k + 1] - out[i + 1]) * (r[k + 1] - r[i + 1]) < 0) return null;
  }
  return out;
}

const STACK = 11;            // numbers per stack: x, y, z of the lowest, wall direction east/north, half width, storey, count, r, g, b
const BALCONY_DIST = 600;    // m, beyond this a balcony is about a pixel high
const STEPS_DIST = 200;
const CANOPY_DIST = 500;

/**
 * All balconies (or all doorsteps) share one small instanced mesh that holds only those around the camera,
 * refilled when it has moved on. There are tens of thousands in the city; as geometry they would cost 100 ms of
 * loading. `build` draws one of them into a TileBuffer, from x = -1 to 1 along the wall and z outwards.
 */
function addNearby(ctx, mat, name, data, dist, build) {
  const { THREE, camera } = ctx;
  const t = new TileBuffer(64);
  t.setColor(new THREE.Color(1, 1, 1)); t.setFac(PLAIN, 0, 1, F_RAISED);
  build(t);
  let cap = 0, mesh = null;
  const holder = new THREE.Group();
  holder.name = name;
  const geometry = toGeometry(THREE, t.arrays()), last = new THREE.Vector3(Infinity, 0, 0);
  function allocate(n) {
    if (mesh) { holder.remove(mesh); mesh.dispose(); }
    cap = Math.ceil(n * 1.5) + 256;
    mesh = new THREE.InstancedMesh(geometry, mat, cap);
    mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(cap * 3), 3);
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); mesh.instanceColor.setUsage(THREE.DynamicDrawUsage);
    mesh.frustumCulled = false;
    mesh.userData.noTile = true;
    mesh.castShadow = mesh.receiveShadow = true;
    holder.add(mesh);
  }
  holder.userData.drop = (test) => {
    for (let i = 0; i < data.length; i += STACK) if (test(data[i], data[i + 2])) data[i + 7] = 0;
    last.x = Infinity;
  };
  allocate(0); // now, so that boot compiles its shader
  const near = [];
  ctx.onUpdate(() => {
    if (camera.position.distanceToSquared(last) < 50 * 50) return;
    last.copy(camera.position);
    const { x: cx, y: cy, z: cz } = last;
    near.length = 0;
    let n = 0;
    for (let i = 0; i < data.length; i += STACK) {
      const x = data[i] - cx, y = data[i + 1] - cy, z = data[i + 2] - cz;
      if (x * x + y * y + z * z < dist * dist) { near.push(i); n += data[i + 7]; }
    }
    if (n > cap) allocate(n);
    const m = mesh.instanceMatrix.array, c = mesh.instanceColor.array;
    let k = 0;
    for (const i of near) {
      const dx = data[i + 3], dy = data[i + 4], w = data[i + 5];
      for (let f = 0; f < data[i + 7]; f++, k++) {
        const o = k * 16;
        // Columns: along the wall (scaled to the half width), up, out of the wall, position.
        m[o] = dx * w; m[o + 1] = 0; m[o + 2] = -dy * w; m[o + 3] = 0;
        m[o + 4] = 0; m[o + 5] = 1; m[o + 6] = 0; m[o + 7] = 0;
        m[o + 8] = dy; m[o + 9] = 0; m[o + 10] = dx; m[o + 11] = 0;
        m[o + 12] = data[i]; m[o + 13] = data[i + 1] + f * data[i + 6]; m[o + 14] = data[i + 2]; m[o + 15] = 1;
        c[k * 3] = data[i + 8]; c[k * 3 + 1] = data[i + 9]; c[k * 3 + 2] = data[i + 10];
      }
    }
    mesh.count = n;
    mesh.instanceMatrix.clearUpdateRanges(); mesh.instanceMatrix.addUpdateRange(0, n * 16); mesh.instanceMatrix.needsUpdate = true;
    mesh.instanceColor.clearUpdateRanges(); mesh.instanceColor.addUpdateRange(0, n * 3); mesh.instanceColor.needsUpdate = true;
  });
  return holder;
}

/** Stone landing in front of a raised door and a step below it. Both reach down into the ground, whatever its height. */
function stepModel(t) {
  const quad = (nx, ny, nz, pts) => { t.setNormal(nx, ny, nz); for (const [x, y, z] of pts) t.vert(x, y, z, 0, 4, 0, 5); t.quad(); };
  for (const [z0, z1, y] of [[0, 0.7, 0], [0.7, 1.05, -0.18]]) {
    const low = -1.1;
    quad(0, 0, 1, [[-1, low, z1], [1, low, z1], [1, y, z1], [-1, y, z1]]);
    quad(-1, 0, 0, [[-1, low, z0], [-1, low, z1], [-1, y, z1], [-1, y, z0]]);
    quad(1, 0, 0, [[1, low, z1], [1, low, z0], [1, y, z0], [1, y, z1]]);
    quad(0, 1, 0, [[-1, y, z1], [1, y, z1], [1, y, z0], [-1, y, z0]]);
  }
}

/** Flat steel canopy over an office entrance. */
function canopy(t) {
  const d = 1.4, h = 0.16;
  const quad = (nx, ny, nz, pts) => { t.setNormal(nx, ny, nz); for (const [x, y, z] of pts) t.vert(x, y, z, 0.1, 4, 0, 5); t.quad(); };
  quad(0, 0, 1, [[-1, 0, d], [1, 0, d], [1, h, d], [-1, h, d]]);
  quad(-1, 0, 0, [[-1, 0, 0], [-1, 0, d], [-1, h, d], [-1, h, 0]]);
  quad(1, 0, 0, [[1, 0, d], [1, 0, 0], [1, h, 0], [1, h, d]]);
  quad(0, -1, 0, [[-1, 0, 0], [1, 0, 0], [1, 0, d], [-1, 0, d]]);
  quad(0, 1, 0, [[-1, h, d], [1, h, d], [1, h, 0], [-1, h, 0]]);
}

/** Floor slab with a sheet-metal front, from x = -1 to 1 along the wall and z = 0 to `d` out of it. */
function balcony(t, d) {
  const y0 = -0.15, y1 = 1, W = 2.9;
  const quad = (nx, ny, nz, L, pts) => {
    t.setNormal(nx, ny, nz);
    pts.forEach(([x, y, z], i) => t.vert(x, y, z, i === 1 || i === 2 ? L : 0, i < 2 ? 4 : 5.15, L, 9));
    t.quad();
  };
  quad(0, 0, 1, W, [[-1, y0, d], [1, y0, d], [1, y1, d], [-1, y1, d]]);
  quad(-1, 0, 0, d, [[-1, y0, 0], [-1, y0, d], [-1, y1, d], [-1, y1, 0]]);
  quad(1, 0, 0, d, [[1, y0, d], [1, y0, 0], [1, y1, 0], [1, y1, d]]);
  quad(0, -1, 0, W, [[-1, y0, 0], [1, y0, 0], [1, y0, d], [-1, y0, d]]);
  quad(0, 1, 0, W, [[-1, 0, d], [1, 0, d], [1, 0, 0], [-1, 0, 0]]);
}

function toSegment(x, y, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay;
  const s = Math.min(1, Math.max(0, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(ax + dx * s - x, ay + dy * s - y);
}

/** Glazed gable roof: centre, direction of the ridge, half length, half width, foot height and rise. */
function skylight(t, cx, cy, ax, ay, hl, hw, y, rise) {
  const at = (u, v) => [cx + ax * u - ay * v, cy + ay * u + ax * v], sl = Math.hypot(hw, rise);
  for (const e of [1, -1]) {
    // One slope, then the gable at the end it runs towards.
    const [ax0, ay0] = at(-hl * e, -hw * e), [bx, by] = at(hl * e, -hw * e), [rx, ry] = at(hl * e, 0), [qx, qy] = at(-hl * e, 0);
    t.setNormal(ay * e * rise / sl, hw / sl, ax * e * rise / sl);
    t.vert(ax0, y, -ay0, 0, 0, 0, 0); t.vert(bx, y, -by, 2 * hl, 0, 0, 0);
    t.vert(rx, y + rise, -ry, 2 * hl, sl, 0, 0); t.vert(qx, y + rise, -qy, 0, sl, 0, 0);
    t.quad();
    const [cx1, cy1] = at(hl * e, hw * e);
    t.setNormal(ax * e, 0, -ay * e);
    t.vert(bx, y, -by, 0, 0, 0, 0); t.vert(cx1, y, -cy1, 2 * hw, 0, 0, 0); t.vert(rx, y + rise, -ry, hw, rise, 0, 0);
    t.tri(t.nv - 3, t.nv - 2, t.nv - 1);
  }
}

/** Is a circle around (x, y) wholly inside the outer ring and outside the courtyards? */
function clearOf(rings, x, y, radius) {
  let inside = false;
  for (const r of rings) for (let i = 0, n = r.length; i < n; i += 2) {
    const k = (i + 2) % n, ax = r[i], ay = r[i + 1], dx = r[k] - ax, dy = r[k + 1] - ay;
    const s = Math.min(1, Math.max(0, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
    if (Math.hypot(ax + dx * s - x, ay + dy * s - y) < radius) return false;
    if (ay > y !== r[k + 1] > y && x < ax + (dx * (y - ay)) / dy) inside = !inside;
  }
  return inside;
}

/** Coping on top of the walls and the inner face down to the sunken roof. */
function parapet(t, rings, inner, y1, y0, color, seed) {
  t.setColor(color); t.setFac(PLAIN, seed, 1, F_RAISED);
  for (let q = 0; q < rings.length; q++) {
    const r = rings[q], s = inner[q], n = r.length;
    for (let i = 0; i < n; i += 2) {
      const k = (i + 2) % n, dx = s[k] - s[i], dy = s[k + 1] - s[i + 1], L = Math.hypot(dx, dy);
      if (L < 0.01) continue;
      t.setNormal(0, 1, 0);
      t.vert(r[i], y1, -r[i + 1], 0, 4, 0, 5); t.vert(r[k], y1, -r[k + 1], 0, 4, 0, 5);
      t.vert(s[k], y1, -s[k + 1], 0, 4, 0, 5); t.vert(s[i], y1, -s[i + 1], 0, 4, 0, 5);
      t.quad();
      t.setNormal(-dy / L, 0, -dx / L);
      t.vert(s[i], y1, -s[i + 1], 0, 4, 0, 5); t.vert(s[k], y1, -s[k + 1], 0, 4, 0, 5);
      t.vert(s[k], y0, -s[k + 1], 0, 4, 0, 5); t.vert(s[i], y0, -s[i + 1], 0, 4, 0, 5);
      t.quad();
    }
  }
}

/**
 * Stadium stands seen from the pitch: a low front wall, raked seats from the roof's inner edge `r` up to `back`,
 * the wall behind them and the fascia of the roof above.
 */
function stands(t, r, back, y0, yGround, y1, yRoof, wall, fascia, seat, seed) {
  const seats = wall.clone().set(seat);
  for (let i = 0, n = r.length; i < n; i += 2) {
    const k = (i + 2) % n, dx = r[k] - r[i], dy = r[k + 1] - r[i + 1], L = Math.hypot(dx, dy);
    if (L < 0.01) continue;
    const ox = back[i] - r[i], oy = back[i + 1] - r[i + 1], depth = Math.abs((ox * dy - oy * dx) / L), sl = Math.hypot(depth, y1 - y0);
    const upright = (ring, lo, hi) => {
      t.vert(ring[i], lo, -ring[i + 1], 0, 4, L, 5); t.vert(ring[k], lo, -ring[k + 1], L, 4, L, 5);
      t.vert(ring[k], hi, -ring[k + 1], L, 5, L, 5); t.vert(ring[i], hi, -ring[i + 1], 0, 5, L, 5);
      t.quad();
    };
    t.setFac(PLAIN, seed, 1, F_RAISED);
    t.setNormal(dy / L, 0, dx / L);
    t.setColor(wall); upright(r, yGround - 1, y0); upright(back, y1, yRoof);
    t.setColor(fascia); upright(r, yRoof - 1, yRoof);
    t.setColor(seats); t.setFac(SEATS, seed, 1, 0);
    t.setNormal((dy / L) * (y1 - y0) / sl, depth / sl, (dx / L) * (y1 - y0) / sl);
    const along = (x, y) => ((x - r[i]) * dx + (y - r[i + 1]) * dy) / L;
    t.vert(r[i], y0, -r[i + 1], 0, 0, 0, 0); t.vert(r[k], y0, -r[k + 1], L, 0, 0, 0);
    t.vert(back[k], y1, -back[k + 1], along(back[k], back[k + 1]), sl, 0, 0); t.vert(back[i], y1, -back[i + 1], along(back[i], back[i + 1]), sl, 0, 0);
    t.quad();
  }
}

/** A lower stand mapped as its own outline: raked from the pitch up to the stadium's inner edge `hole`. */
function lowerStand(t, r, hole, yB, y0, y1, wall, seat, seed, tris) {
  const n = r.length, d = [], s = [];
  let far = 0, round = 0;
  for (let i = 0; i < hole.length; i += 2) round += Math.hypot(hole[(i + 2) % hole.length] - hole[i], hole[(i + 3) % hole.length] - hole[i + 1]);
  for (let v = 0; v < n; v += 2) {
    // Distance to the inner edge, and how far round it that is: the seat rows follow the curve.
    let best = Infinity, arc = 0, run = 0;
    for (let i = 0; i < hole.length; i += 2) {
      const ax = hole[i], ay = hole[i + 1], dx = hole[(i + 2) % hole.length] - ax, dy = hole[(i + 3) % hole.length] - ay, L = Math.hypot(dx, dy) || 1;
      const q = Math.min(1, Math.max(0, ((r[v] - ax) * dx + (r[v + 1] - ay) * dy) / (L * L)));
      const e = Math.hypot(ax + dx * q - r[v], ay + dy * q - r[v + 1]);
      if (e < best) { best = e; arc = run + q * L; }
      run += L;
    }
    if (v) arc -= Math.round((arc - s[0]) / round) * round;
    d.push(best); s.push(arc); far = Math.max(far, best);
  }
  const y = d.map((e) => y1 + (y0 - y1) * (e / far));
  t.setColor(wall); t.setFac(PLAIN, seed, 1, F_RAISED);
  for (let i = 0; i < n; i += 2) {
    const k = (i + 2) % n, dx = r[k] - r[i], dy = r[k + 1] - r[i + 1], L = Math.hypot(dx, dy);
    if (L < 0.01) continue;
    t.setNormal(dy / L, 0, dx / L);
    t.vert(r[i], yB, -r[i + 1], 0, 4, L, 5); t.vert(r[k], yB, -r[k + 1], L, 4, L, 5);
    t.vert(r[k], y[k / 2], -r[k + 1], L, 5, L, 5); t.vert(r[i], y[i / 2], -r[i + 1], 0, 5, L, 5);
    t.quad();
  }
  t.setColor(wall.clone().set(seat)); t.setFac(SEATS, seed, 0, 0); t.setNormal(0, 1, 0);
  const start = t.nv;
  for (let v = 0; v < n; v += 2) t.vert(r[v], y[v / 2], -r[v + 1], s[v / 2], far - d[v / 2], 0, 0);
  t.faces(start, tris);
}

function chimney(t, cx, cy, ax, ay, hu, hv, y0, y1) {
  const c = [[-hu, -hv], [hu, -hv], [hu, hv], [-hu, hv]].map(([u, v]) => [cx + ax * u - ay * v, cy + ay * u + ax * v]);
  for (let i = 0; i < 4; i++) {
    const [px, py] = c[i], [qx, qy] = c[(i + 1) % 4];
    const L = Math.hypot(qx - px, qy - py), H = y1 - y0;
    t.setNormal((qy - py) / L, 0, (qx - px) / L);
    t.vert(px, y0, -py, 0, 0, L, H); t.vert(qx, y0, -qy, L, 0, L, H);
    t.vert(qx, y1, -qy, L, H, L, H); t.vert(px, y1, -py, 0, H, L, H);
    t.quad();
  }
  t.setNormal(0, 1, 0);
  for (const [x, y] of c) t.vert(x, y1, -y, 0, 0, 1, 1);
  t.quad();
}

/** Sides of an n-sided drum, cone or spire around a vertical axis, with flat sides facing `turn`; v counts from yv. */
function drum(t, cx, cy, n, turn, r0, y0, r1, y1, yv) {
  const step = (2 * Math.PI) / n, k = Math.cos(step / 2), run = (r0 - r1) * k, sl = Math.hypot(run, y1 - y0);
  for (let i = 0; i < n; i++) {
    const a = turn + (i - 0.5) * step, b = a + step, m = a + step / 2, L = 2 * r0 * Math.sin(step / 2), in_ = (1 - r1 / r0) * L / 2;
    const h = (y1 - y0) / sl;
    t.setNormal(Math.cos(m) * h, run / sl, -Math.sin(m) * h);
    t.vert(cx + Math.cos(a) * r0, y0, -cy - Math.sin(a) * r0, 0, y0 - yv, L, y1 - yv);
    t.vert(cx + Math.cos(b) * r0, y0, -cy - Math.sin(b) * r0, L, y0 - yv, L, y1 - yv);
    t.vert(cx + Math.cos(b) * r1, y1, -cy - Math.sin(b) * r1, L - in_, y1 - yv, L, y1 - yv);
    t.vert(cx + Math.cos(a) * r1, y1, -cy - Math.sin(a) * r1, in_, y1 - yv, L, y1 - yv);
    t.quad();
  }
}

/** Flat square or octagonal top of a drum. */
function lid(t, cx, cy, n, turn, r, y) {
  const start = t.nv, tris = [];
  t.setNormal(0, 1, 0);
  for (let i = 0; i < n; i++) { const a = turn + ((i - 0.5) * 2 * Math.PI) / n; t.vert(cx + Math.cos(a) * r, y, -cy - Math.sin(a) * r, 0, 4, 0, 5); if (i > 1) tris.push([0, i - 1, i]); }
  t.faces(start, tris);
}

/** Typed scratch arrays reused for every tile; arrays() copies out exactly what the tile used. */
class TileBuffer {
  constructor(cap = 65536) {
    this.cap = cap; this.icap = this.cap * 2; this.nv = this.ni = 0; this.first = this.last = 1;
    this.pos = new Float32Array(this.cap * 3); this.wall = new Int16Array(this.cap * 4);
    this.nrm = new Uint32Array(this.cap); this.col = new Uint32Array(this.cap); this.fac = new Uint32Array(this.cap);
    this.idx = new Uint32Array(this.icap);
  }
  reset() { this.nv = this.ni = 0; }
  // Normal, colour and facade data are packed four bytes to a word (little-endian, as on every WebGL device).
  setNormal(x, y, z) { this.n = (Math.round(x * 127) & 255) | ((Math.round(y * 127) & 255) << 8) | ((Math.round(z * 127) & 255) << 16); }
  setColor(c) { this.c = (Math.round(c.r * 255) | (Math.round(c.g * 255) << 8) | (Math.round(c.b * 255) << 16) | (127 << 24)) >>> 0; }
  /** How far below the street door the ground lies here (negative: above it), for walls on a slope. Colour's fourth byte, 127 = level. */
  setDepth(m) { this.c = ((this.c & 0xffffff) | (127 - Math.max(-127, Math.min(127, Math.round(m * 20)))) << 24) >>> 0; }
  /** Whether the wall starts and ends in an outside corner, which the shader rounds off. Until the next call. */
  setCorners(first, last) { this.first = first ? -1 : 1; this.last = last ? -1 : 1; }
  setFac(style, seed, floors, flags) { this.f = (style | (seed << 8) | (Math.min(floors, 255) << 16) | (flags << 24)) >>> 0; }
  vert(x, y, z, u, v, L, H) {
    if (this.nv === this.cap) this.grow();
    const i = this.nv++, p = i * 3, w = i * 4;
    this.pos[p] = x; this.pos[p + 1] = y; this.pos[p + 2] = z;
    // Metres in 2 cm steps, see aWall in the vertex shader.
    this.wall[w] = Math.round(u * 50); this.wall[w + 1] = Math.round(v * 50); this.wall[w + 2] = Math.round(L * 50) * this.first; this.wall[w + 3] = Math.round(H * 50) * this.last;
    this.nrm[i] = this.n; this.col[i] = this.c; this.fac[i] = this.f;
  }
  grow() {
    this.cap *= 2;
    for (const k of ['pos', 'wall', 'nrm', 'col', 'fac']) { const a = new this[k].constructor(this[k].length * 2); a.set(this[k]); this[k] = a; }
  }
  tri(a, b, c) {
    if (this.ni + 3 > this.icap) { this.icap *= 2; const a2 = new Uint32Array(this.icap); a2.set(this.idx); this.idx = a2; }
    this.idx[this.ni++] = a; this.idx[this.ni++] = b; this.idx[this.ni++] = c;
  }
  /** The last four vertices form a quad. */
  quad() { const i = this.nv - 4; this.tri(i, i + 1, i + 2); this.tri(i, i + 2, i + 3); }
  /** Upward-facing triangles whose indices are relative to `start`. */
  faces(start, tris) {
    const p = this.pos;
    for (const [a, b, c] of tris) {
      const i = start + a, k = start + b, l = start + c;
      const up = (p[k * 3 + 2] - p[i * 3 + 2]) * (p[l * 3] - p[i * 3]) - (p[k * 3] - p[i * 3]) * (p[l * 3 + 2] - p[i * 3 + 2]);
      if (up >= 0) this.tri(i, k, l); else this.tri(i, l, k);
    }
  }
  arrays() {
    const n = this.nv, bytes = (a, T) => new T(a.buffer.slice(0, n * 4));
    return {
      position: this.pos.slice(0, n * 3), normal: bytes(this.nrm, Int8Array), color: bytes(this.col, Uint8Array),
      aWall: this.wall.slice(0, n * 4), aFac: bytes(this.fac, Uint8Array),
      index: new (n > 65535 ? Uint32Array : Uint16Array)(this.idx.subarray(0, this.ni)),
    };
  }
}

function toGeometry(THREE, { position, normal, color, aWall, aFac, index }) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(position, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(normal, 4, true));
  g.setAttribute('color', new THREE.BufferAttribute(color, 4, true));
  g.setAttribute('aWall', new THREE.BufferAttribute(aWall, 4));
  g.setAttribute('aFac', new THREE.BufferAttribute(aFac, 4));
  g.setIndex(new THREE.BufferAttribute(index, 1));
  g.computeBoundingSphere();
  return g;
}

// ---------------------------------------------------------------- facade shader

// Photographed walls (core/materials.js). `kind` in facade() below is the place in this list.
const WALL_PHOTOS = ['brick-red', 'brick-yellow', 'plaster-smooth', 'plaster-rough', 'wood-panel', 'granite-blocks', 'concrete', 'granite-slabs', 'roof-tiles'];

function facadeMaterial(THREE, night, sky, cinematic, photo) {
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true });
  mat.defines = { ROOMS_FROM: cinematic ? '-1.0' : '0.0' };
  if (sky) mat.defines.SKY_IN_GLASS = '';
  if (cinematic) mat.defines.CINEMATIC = '';
  mat.onBeforeCompile = (s) => {
    if (sky) s.uniforms.uSky = { value: sky };
    Object.assign(s.uniforms, photo.uniforms);
    s.uniforms.uNight = night; // 0 by day, 1 when dark: windows light up one by one in between
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>
attribute vec4 aWall; attribute vec4 aFac;
varying vec4 vWall; flat varying vec4 vFac;`)
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvWall = vec4(aWall.xy, abs(aWall.zw)) * 0.02; vFac = aFac; vFac.w += 256.0 * step(aWall.z, -0.5) + 512.0 * step(aWall.w, -0.5);');
    s.fragmentShader = s.fragmentShader
      .replace('#include <lights_lambert_pars_fragment>', `#include <lights_lambert_pars_fragment>\n${photo.glsl}${FACADE_PARS}`)
      .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = facade(diffuseColor.rgb, normalize(vViewPosition), normalize(vNormal));')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
if (fTilt != vec2(0.0)) { vec3 right = normalize(cross(viewMatrix[1].xyz, normal)); normal = photoBend(normal, right, cross(normal, right), fTilt); }
normal = normalize(normal + fRound);`)
      .replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.indirectDiffuse *= fNook;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += fGlow;')
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
// The sun itself in a pane. The light on the wall, divided by its colour, says whether the pane is in the shade.
if (fGlint > 0.0) totalEmissiveRadiance += fGlint * reflectedLight.directDiffuse / max(diffuseColor.rgb, 0.004);
reflectedLight.directDiffuse *= fSun;`);
  };
  mat.customProgramCacheKey = () => 'gothenburg-facade';
  return mat;
}

const FACADE_PARS = /* glsl */ `
varying vec4 vWall; flat varying vec4 vFac;
uniform float uNight;
#ifdef SKY_IN_GLASS
uniform samplerCube uSky;
#endif
vec2 fToSun = vec2(0.0); // along the wall towards the sun, per metre out; 0 in the distance or when the wall turns away
vec2 fInto = vec2(0.0);  // along the wall per metre inwards on the line of sight; 0 in the distance
float fRelief = 1.0;     // sunlight on the relief of the wall itself: joints in shade, ribs lit from one side
vec3 fRound = vec3(0.0); // turns the normal where an outside corner is rounded
float fGlint = 0.0;      // the sun mirrored in a pane
vec3 fGlow = vec3(0.0); // lamplight from inside, set by facade()
vec2 fTilt = vec2(0.0);  // the relief of a photographed wall: how it leans along the wall and up
float fNook = 1.0;      // and how much of the sky reaches into it
float fSun = 1.0;       // how much of the wall's sunlight gets here: 0 in the shade of a lintel, over 1 on a jamb that faces the sun

float fHash(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float fNoise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(fHash(i), fHash(i + vec2(1, 0)), f.x), mix(fHash(i + vec2(0, 1)), fHash(i + vec2(1, 1)), f.x), f.y);
}
// Signed distance to a box and its anti-aliased coverage, where px is the size of a pixel in metres.
float fBox(vec2 p, vec2 h) { vec2 d = abs(p) - h; return max(d.x, d.y); }
float fCov(float d, float px) { return clamp(0.5 - d / px, 0.0, 1.0); }
// Thin dark line every \`step\` metres, fading out before it can shimmer.
float fLine(float x, float stepM, float w, float px) {
  if (px > 0.6 * stepM) return 0.0;
  float d = abs(fract(x / stepM + 0.5) - 0.5) * stepM;
  return fCov(d - w * 0.5, px) * (1.0 - smoothstep(0.2, 0.6, px / stepM));
}
vec3 fBricks(vec3 c, vec2 p, vec2 size, float joint, vec2 px) {
  if (px.y > 0.7 * size.y && px.x > 0.6 * size.x) return c;
  float row = floor(p.y / size.y);
  float x = p.x + mod(row, 2.0) * size.x * 0.5;
  float fade = 1.0 - smoothstep(0.25, 0.7, px.y / size.y);
  float m = max(fLine(x, size.x, joint, px.x), fLine(p.y, size.y, joint, px.y));
  float tone = fHash(vec2(floor(x / size.x), row)) - 0.5;
  if (fToSun != vec2(0.0) && px.y < 0.03) {
    // Joints lie deeper than the face: the brick on the sunny side shades them.
    vec2 q = vec2(x, p.y) + fToSun * joint * 0.6;
    float open = max(fLine(q.x, size.x, joint, px.x), fLine(q.y, size.y, joint, px.y));
    fRelief = 1.0 - 0.75 * m * (1.0 - open) * (1.0 - smoothstep(0.01, 0.03, px.y));
  }
  bool stone = size.y > 0.3;
  // No two bricks left the kiln alike: from burnt, towards plum (red clay) or brown (yellow clay), to pale and sandy.
  vec3 face = c * (1.0 + tone * 0.22 * fade), bed = c * 0.72 + 0.05;
  if (!stone) {
    float fired = tone + 0.5;
    vec3 burnt = c.r > c.g * 1.7 ? vec3(0.66, 0.68, 0.84) : vec3(0.74, 0.68, 0.6);
    face = c * mix(vec3(1.0), fired < 0.5 ? mix(burnt, vec3(1.0), smoothstep(0.0, 0.42, fired)) : mix(vec3(1.0), vec3(1.2, 1.27, 1.26), smoothstep(0.55, 1.0, fired)), fade);
  }
  float sharp = stone ? 0.0 : 1.0 - smoothstep(0.08, 0.25, px.y / size.y);   // only where a brick covers several pixels
  if (!stone) face *= 1.0 - sharp * 0.2 * step(0.93, fract(tone * 37.0));       // a few almost black
  bed = mix(bed, c * 0.55 + 0.11, sharp);
  if (fInto != vec2(0.0) && px.y < 0.03) {
    float close = 1.0 - smoothstep(0.01, 0.03, px.y);
    // Looking into a joint, its bed is hidden behind the edge of the brick on the near side.
    vec2 q = vec2(x, p.y) + clamp(fInto, -2.0, 2.0) * joint * 0.7;
    float bedSeen = max(fLine(q.x, size.x, joint, px.x), fLine(q.y, size.y, joint, px.y));
    bed = mix(bed, c * 0.45, close * (1.0 - bedSeen));
    if (stone) {
      // Hewn blocks: chamfered edges and a rough face. The sky lights what turns up, the sun what turns towards it.
      vec2 d = (fract(vec2(x, p.y) / size) - 0.5) * size, rim = smoothstep(0.5 * size - joint * 0.5 - 0.045, 0.5 * size - joint * 0.5, abs(d)) * sign(d);
      vec2 way = fToSun == vec2(0.0) ? vec2(0.0, 1.0) : normalize(fToSun);
      float hewn = fNoise(p * 13.0 + tone * 90.0) - fNoise(p * 13.0 + tone * 90.0 + way * 0.45);
      hewn *= 1.0 - smoothstep(0.012, 0.026, px.y);
      if (px.y < 0.01) hewn += 0.6 * (1.0 - smoothstep(0.003, 0.01, px.y)) * (fNoise(p * 37.0) - fNoise(p * 37.0 + way * 0.5));
      face *= 1.0 + close * (0.2 * rim.y + 0.22 * hewn);
      if (fToSun != vec2(0.0)) fRelief *= mix(1.0, clamp(1.0 + 0.55 * dot(rim, clamp(fToSun, -1.5, 1.5)) + 0.6 * hewn, 0.2, 1.7), close);
    } else face *= 1.0 + close * 0.16 * (fNoise(p * vec2(30.0, 60.0)) - 0.5);
  }
  return mix(face, bed, m * (stone ? 0.8 : 0.6 + 0.1 * sharp));
}

// Something that sticks out \`d\` metres from the wall between the heights lo and hi: seen from below it shows its
// underside, from above its top, and it throws a shadow on the wall beneath it. \`near\` fades that out with distance.
void fMould(inout vec3 c, float v, float lo, float hi, float d, vec3 paint, float px, float near) {
  float lift = clamp(fInto.y, -3.0, 3.0) * d * near;
  float drop = fToSun.y > 0.0 ? clamp(fToSun.y * d, 0.02, 0.7) : 0.14;
  float shade = fCov(v - lo, px) * fCov(lo - drop - v, px);
  c *= 1.0 - (fToSun.y > 0.0 ? 0.12 : 0.32) * shade;
  if (fToSun.y > 0.0) fSun *= 1.0 - 0.85 * shade;
  float front = fCov(max(lo + lift - v, v - hi - lift), px);
  float under = lift > 0.0 ? fCov(max(lo - v, v - lo - lift), px) : 0.0, top = lift < 0.0 ? fCov(max(hi + lift - v, v - hi), px) : 0.0;
  c = mix(c, paint, front);
  c = mix(c, paint * 0.5, under);
  c = mix(c, paint * 1.2, top);
  fSun = mix(mix(mix(fSun, 1.0, front), 0.0, under), clamp(fToSun.y, 0.6, 1.8), top);
  float dressed = max(front, max(under, top));
  fRelief = mix(fRelief, 1.0, dressed);
  fTilt *= 1.0 - 0.9 * dressed; fNook = mix(fNook, 1.0, dressed);   // however rough the wall behind it
}

// A furnished room behind the pane: walls, floor and ceiling of a box, lit by a pendant lamp or, in offices, by strips.
// \`p\` on the pane, \`into\` the line of sight per metre inwards, \`box\` half width, floor, ceiling, depth. Adds lamps to \`lamp\`.
vec3 fRoom(vec2 p, vec2 into, vec4 box, float id, bool office, float px, out float lamp) {
  vec2 far = vec2(into.x < 0.0 ? -box.x : box.x, into.y < 0.0 ? box.y : box.z);
  vec2 t = (far - p) / (into + (step(0.0, into) * 2.0 - 1.0) * 1e-4);
  float z = min(min(t.x, t.y), box.w), up = 0.0;
  vec3 h = vec3(p + into * z, z), c;
  float tone = fract(id * 17.0), kind = fract(id * 43.0);
  vec3 paint = office ? vec3(0.62, 0.62, 0.6) : tone < 0.3 ? vec3(0.66, 0.6, 0.48) : tone < 0.5 ? vec3(0.42, 0.52, 0.46) : tone < 0.7 ? vec3(0.4, 0.48, 0.56) : tone < 0.85 ? vec3(0.6, 0.36, 0.28) : vec3(0.7, 0.68, 0.62);
  px *= 1.0 + z;
  if (z == t.y) c = into.y < 0.0 ? (office ? vec3(0.2, 0.21, 0.23) : vec3(0.3, 0.19, 0.11)) : vec3(0.72, 0.71, 0.68);
  else {
    c = paint * (z < box.w ? 0.8 : 1.0);
    // Against the walls: a bookcase or a picture and a sofa; in offices cupboards.
    float along = z < box.w ? z - box.w * 0.5 : h.x, y = h.y - box.y;
    if (office) c = mix(c, vec3(0.3, 0.29, 0.27), fCov(y - 1.2, px));
    else if (kind < 0.45) {
      float book = fHash(vec2(floor(along * 16.0), floor(y / 0.34)));
      vec3 spines = mix(vec3(0.42, 0.14, 0.09), vec3(0.12, 0.2, 0.26), book) * (0.5 + book);
      c = mix(c, mix(spines, vec3(0.2, 0.12, 0.07), fLine(y, 0.34, 0.05, px)), fCov(fBox(vec2(along - 0.3, y - 1.0), vec2(0.75, 1.0)), px));
    } else {
      float frame = fBox(vec2(along + 0.2, y - 1.65), vec2(0.42, 0.3));
      c = mix(c, vec3(0.12), fCov(frame, px));
      c = mix(c, mix(vec3(0.75, 0.7, 0.55), vec3(0.2, 0.35, 0.5), tone), fCov(frame + 0.05, px));
      c = mix(c, vec3(0.2, 0.16, 0.15) + 0.25 * paint, fCov(fBox(vec2(along, y - 0.4), vec2(1.0, 0.42)), px));
    }
  }
  lamp = 0.0;
  if (office) {
    if (z == t.y && into.y > 0.0) lamp = fCov(abs(fract(z / 1.8) - 0.5) * 1.8 - 0.14, px) * 1.6;
    // Desks with screens, two metres in.
    vec2 d = p + into * 1.9; d.y -= box.y;
    float cell = fract(d.x / 1.7 + id) * 1.7 - 0.85;
    if (z > 1.9) { c = mix(c, vec3(0.1), max(fCov(abs(d.y - 0.74) - 0.03, px), fCov(fBox(vec2(cell, d.y - 1.0), vec2(0.27, 0.17)), px))); }
    return c * (0.95 - 0.06 * z);
  }
  // Pendant: how close does the line of sight pass, and how far is the wall it lights?
  vec3 bulb = vec3((kind - 0.5) * 0.9, box.z - 0.55, box.w * 0.5);
  vec3 dir = normalize(vec3(into, 1.0)), o = bulb - vec3(p, 0.0);
  float miss = length(o - dir * dot(o, dir));
  if (dot(o, dir) < length(vec3(into, 1.0)) * z) lamp = fCov(miss - 0.17, px) * 1.8 + 0.12 / (1.0 + 60.0 * miss * miss);
  vec3 away = h - bulb;
  return c * 1.5 / (1.0 + 0.45 * dot(away, away));
}

// The houses across the street, as a pane sees them: 17 m away, each with its own height, paint and rows of windows.
float fEaves(float x, float seed) { return 7.0 + 7.0 * fHash(vec2(floor(x / 19.0), seed * 53.0)); }
vec3 fAcross(vec2 hit, float seed, float px) {
  float own = fHash(vec2(floor(hit.x / 19.0), seed * 71.0));
  vec3 paint = own < 0.3 ? vec3(0.5, 0.44, 0.33) : own < 0.55 ? vec3(0.42, 0.22, 0.15) : own < 0.8 ? vec3(0.56, 0.52, 0.45) : vec3(0.45, 0.4, 0.3);
  vec2 cell = hit / vec2(2.71, 3.3), q = abs(fract(cell) - 0.5) * vec2(2.71, 3.3);
  float d = max(q.x - 0.55, q.y - 0.85), seen = clamp(2.0 - px, 0.0, 1.0);
  // Pale frames, and panes that hold the sky, a blind or a dark room.
  vec3 glass = mix(vec3(0.13, 0.14, 0.15), vec3(0.42, 0.45, 0.48), fHash(floor(cell) + own * 30.0) * 0.8);
  glass = mix(glass, vec3(0.6, 0.58, 0.53), clamp(0.5 - (min(q.x, abs(q.y - 0.3)) - 0.045) / px, 0.0, 1.0));
  paint = mix(paint, vec3(0.62, 0.59, 0.52), clamp(0.5 - (d - 0.14) / px, 0.0, 1.0) * seen);
  paint = mix(paint, glass, clamp(0.5 - d / px, 0.0, 1.0) * seen);
  return hit.y < 0.0 ? vec3(0.4, 0.39, 0.37) : paint * (0.6 + 0.03 * min(hit.y, 12.0));
}

// What a pane mirrors along \`back\`: the sky, or the houses across the street.
vec3 fMirror(vec3 back, vec3 nrm, vec2 at, float seed, float far, float px1, float bend) {
  #ifdef SKY_IN_GLASS
    vec3 to = transformDirectionByInverseViewMatrix(back, viewMatrix);
    to.y = max(to.y, 0.12);
    vec3 mirrored = textureLod(uSky, to, 0.7 + 2.0 * far).rgb;
    float grey = dot(mirrored, vec3(0.3, 0.59, 0.11));
    mirrored = mix(mirrored, vec3(grey), 0.3);      // window glass greys a deep blue sky
    vec3 wUp = viewMatrix[1].xyz;
    vec2 hit = at + vec2(dot(back, cross(wUp, nrm)), dot(back, wUp)) * 17.0 / max(dot(back, nrm), 0.06);
    // Old panes are not flat (bend, in metres): what they mirror is a little out of true.
    hit += (vec2(fNoise(at * 2.6 + seed * 17.0), fNoise(at.yx * 2.2 + seed * 31.0)) - 0.5) * bend * (1.0 - far);
    return mix(fAcross(hit, seed, px1 * 2.0 + 0.1) * grey * 1.7, mirrored, smoothstep(-0.3, 0.3, hit.y - fEaves(hit.x, seed)));
  #else
    return vec3(0.1, 0.13, 0.16);
  #endif
}

// What stands on the window sill of a home: pot plants or a small lamp. s is measured from the middle of the sill.
// Returns the colour and how much of the pixel it covers; bulb is the lampshade alone.
vec4 fSill(vec2 s, float wide, float id, float px, out float bulb) {
  float kind = fract(id * 53.0), other = fract(id * 97.0);
  bulb = 0.0;
  if (kind > 0.72) return vec4(0.0);
  s.x -= (other - 0.5) * wide * 0.7;
  if (kind > 0.5) {
    float shade = max(abs(s.x) - 0.12 + (s.y - 0.3) * 0.22, abs(s.y - 0.37) - 0.075);
    bulb = fCov(shade, px);
    float foot = min(fBox(s - vec2(0.0, 0.15), vec2(0.012, 0.15)), fBox(s - vec2(0.0, 0.015), vec2(0.06, 0.015)));
    return vec4(mix(vec3(0.5, 0.38, 0.2), other < 0.5 ? vec3(0.62, 0.57, 0.46) : vec3(0.36, 0.13, 0.1), bulb), max(bulb, fCov(foot, px)));
  }
  float pair = step(0.22, kind) * step(0.45, wide);           // one plant, or two side by side
  float nth = s.x < 0.0 ? 0.0 : pair;
  s.x = pair > 0.5 ? abs(s.x) - 0.19 : s.x;
  float tall = 0.1 + 0.13 * fract(other * 7.0 + nth * 0.37), n = fNoise(s * vec2(34.0, 26.0) + id * 40.0 + nth * 9.0);
  float leaves = (length((s - vec2(0.0, 0.13 + tall)) / vec2(0.16, tall)) - 0.85 + (n - 0.5) * 1.1) * 0.12;
  float pot = max(abs(s.x) - 0.062 - s.y * 0.13, abs(s.y - 0.07) - 0.07);
  vec3 c = mix(vec3(0.045, 0.1, 0.03), vec3(0.13, 0.24, 0.07), n);
  float bloom = step(0.68, fNoise(s * 48.0 + id * 11.0)) * step(0.13 + tall, s.y) * step(other, 0.55) * (1.0 - smoothstep(0.004, 0.02, px));
  c = mix(c, other < 0.3 ? vec3(0.55, 0.05, 0.06) : vec3(0.6, 0.3, 0.38), bloom);
  c = mix(c, fract(other * 13.0) < 0.5 ? vec3(0.42, 0.18, 0.1) : vec3(0.58, 0.57, 0.53), fCov(pot, px));
  return vec4(c, max(fCov(leaves, px), fCov(pot, px)));
}

// How far p is outside an opening with a flat or a round head.
float fHole(vec2 p, vec2 half_, bool arched) {
  p.y -= half_.y - half_.x;
  return arched && p.y > 0.0 ? length(p) - half_.x : fBox(p + vec2(0.0, half_.y - half_.x), half_);
}

// How far p, from the middle of the upper edge of a window frame, is outside the hood over it: a shelf on two brackets,
// and a low gable on top of that.
float fHood(vec2 p, float w, bool gable) {
  float d = fBox(p - vec2(0.0, 0.07), vec2(w, 0.055));
  d = min(d, fBox(vec2(abs(p.x) - w + 0.13, p.y + 0.07), vec2(0.055, 0.1)));
  if (gable) d = min(d, max(abs(abs(p.x) * 0.42 + p.y - 0.5) - 0.05, 0.1 - p.y));
  return d;
}

// Half the width and height of a street door.
vec2 fDoorSize(int style) {
  return style == 6 ? vec2(1.6, 1.5) : style == 2 ? vec2(0.78, 1.45) : style == 3 ? vec2(0.72, 1.12) : style == 7 ? vec2(0.9, 1.5) : vec2(0.52, 1.15);
}

// A door seen from the street, q from its middle: panelled wood, or mostly glass on post-war houses.
vec3 fDoor(vec2 q, vec2 half_, int style, float seed, float px, out float pane) {
  float kind = fract(seed * 13.7), tint = fract(seed * 5.3), foot = q.y + half_.y;
  bool pair = style == 2 || style == 7, glazed = style == 3;
  float above = style == 2 ? 0.55 : style == 1 ? 0.36 : 0.0, top = half_.y * 2.0 - above, w = pair ? half_.x * 0.5 : half_.x;
  float split = glazed ? 0.22 : 0.0;           // a narrow pane stands beside a glazed door
  vec2 l = pair ? vec2(abs(q.x) - w, foot) : vec2(q.x, foot);
  if (glazed) { w -= split; l.x += split; }
  vec3 wood = tint < 0.3 ? vec3(0.2, 0.095, 0.04) : tint < 0.5 ? vec3(0.05, 0.12, 0.085) : tint < 0.65 ? vec3(0.17, 0.045, 0.03)
    : tint < 0.8 ? vec3(0.1, 0.15, 0.19) : glazed ? vec3(0.27, 0.15, 0.065) : style == 4 ? vec3(0.5, 0.49, 0.44) : vec3(0.1, 0.05, 0.028);
  vec3 c = wood;
  if (px < 0.02) c *= 1.0 + 0.3 * (1.0 - smoothstep(0.006, 0.02, px)) * (fNoise(vec2(q.x * 60.0 + seed * 50.0, q.y * 2.5)) - 0.5);
  // Up to three fields in each leaf: the topmost is a pane, or all of it on a glazed door.
  float d;
  if (glazed) d = min(fBox(l - vec2(0.0, top * 0.5 + 0.06), vec2(w - 0.09, top * 0.5 - 0.17)), fBox(vec2(q.x - half_.x + split, foot - top * 0.5 - 0.06), vec2(split - 0.05, top * 0.5 - 0.17)));
  else {
    float low = fBox(l - vec2(0.0, top * 0.17), vec2(w - 0.1, top * 0.1));
    float midF = fBox(l - vec2(0.0, top * 0.42), vec2(w - 0.1, top * 0.1));
    float high = fBox(l - vec2(0.0, top * 0.76), vec2(w - 0.1, top * (style == 4 && kind < 0.5 ? 0.1 : 0.19)));
    bool solid = style == 7 || (style == 4 && kind > 0.8);
    float field = solid ? min(min(low, midF), high) : min(low, midF);
    // Sunk fields: shade under the upper edge, light on the lower one.
    float rim = fCov(abs(field + 0.018) - 0.018, px), up = l.y - top * (l.y < top * 0.295 ? 0.17 : l.y < top * 0.57 ? 0.42 : 0.76);
    c *= 1.0 + rim * (up > 0.0 ? -0.5 : 0.45);
    d = solid ? 1.0 : high;
  }
  if (above > 0.0) d = min(d, fBox(vec2(q.x, foot - top - above * 0.5), vec2(half_.x - 0.07, above * 0.5 - 0.07)));
  c *= 1.0 - 0.6 * fCov(abs(d - 0.012) - 0.012, px);
  pane = fCov(d, px);
  if (style == 2 || style == 1) pane *= 1.0 - fCov(abs(foot > top ? q.x : 1.0) - 0.018, px);
  // Joints between the leaves and under the fanlight, a scuffed foot, and the handle.
  float gap = pair ? abs(q.x) : glazed ? abs(l.x - w) : 1.0;
  c *= 1.0 - 0.7 * fCov(max(gap - 0.006, foot - top), px) - 0.35 * fCov(abs(foot - top) - 0.01, px) * step(0.01, above);
  c = mix(c, glazed ? vec3(0.33, 0.32, 0.3) : c * 0.7, fCov(abs(foot - 0.1) - 0.08, px) * 0.8);
  vec2 grip = vec2(pair ? q.x - 0.075 : l.x + w - 0.1, foot - 1.02);
  float held = fCov(fBox(grip, vec2(0.02, glazed ? 0.26 : 0.09)), px);
  c = mix(c, tint < 0.5 ? vec3(0.62, 0.42, 0.14) : vec3(0.5), held);
  pane *= 1.0 - held;
  return c;
}

vec3 facade(vec3 base, vec3 viewDir, vec3 nrm) {
  int look = int(vFac.x + 0.5), style = look & 15, blank = look >> 4; // blank: floors a gateway keeps clear of windows
  float seed = vFac.y / 255.0;
  float u = vWall.x, v = vWall.y;
  // Constant over a wall, but interpolation leaves rounding noise that would flicker in the hashes below.
  float L = floor(vWall.z * 50.0 + 0.5) * 0.02, H = floor(vWall.w * 50.0 + 0.5) * 0.02;
  vec2 dx = dFdx(vWall.xy), dy = dFdy(vWall.xy), px = max(abs(dx) + abs(dy), 1e-4);
  float px1 = max(px.x, px.y);

  // ---- roofs
  if (style >= 10) {
    float n = fNoise(vec2(u, v) * 0.35) - 0.5;
    if (style <= 11) {
      // Close by, the sun picks out seams and tiles: how far the way to the sun moves along and up the slope per metre out.
      float close = 1.0 - smoothstep(0.05, 0.16, px1), grain = 1.0 - smoothstep(0.2, 0.7, px1);
      vec2 s = vec2(0.0);
      #ifdef SUN_DIRECTION
        vec3 along = cross(viewMatrix[1].xyz, nrm);
        float out_ = dot(SUN_DIRECTION, nrm);
        if (close > 0.0 && out_ > 0.02 && dot(along, along) > 0.01) s.x = clamp(dot(SUN_DIRECTION, normalize(along)) / out_, -2.0, 2.0) * close;
      #endif
      if (style == 10) {
        float tile = fHash(floor(vec2(u / 0.24, v / 0.36)) + seed * 60.0) - 0.5;
        float moss = smoothstep(0.52, 0.8, fNoise(vec2(u, v) * 0.8 + seed * 45.0)) * (1.0 - smoothstep(0.5, 6.0, v));
        float shade = fLine(v, 0.36, 0.07, px.y) * 0.35 + fLine(u, 0.24, 0.05, px.x) * 0.22;
        vec3 drawn = vec3((1.0 + tile * 0.24 * grain) * (1.0 - shade));
        float round_ = 0.4 * clamp(s.x, -1.2, 1.2) * sin(u * 26.18);
        if (photoOn > 0.0) {
          Photo tiles = photoPick(8, vec2(u + seed * 37.0, v), dx, dy);
          // The eaves and joints darken a drawn roof by 9 % on average. Lichen is grey, so most of its colour goes.
          drawn = mix(drawn, 0.91 * mix(vec3(dot(tiles.tint, vec3(0.3, 0.6, 0.1))), tiles.tint, 0.5), photoOn);
          round_ *= 1.0 - photoOn;
          if (abs(dot(viewMatrix[1].xyz, nrm)) < 0.999) fTilt = tiles.tilt * photoOn;
          fNook = mix(1.0, tiles.occlusion, photoOn);
        }
        fSun *= 1.0 + round_;
        return mix(base * (1.0 + n * 0.2), vec3(0.12, 0.13, 0.06), moss * 0.33) * drawn;
      }
      // Sheet metal in strips with standing seams, each strip of sheets lapped at its own height; rain leaves streaks.
      float strip = floor(u / 0.6), lap = v + fHash(vec2(strip, seed * 20.0)) * 2.2;
      float sheet = fHash(vec2(strip, floor(lap / 2.2)) + seed * 60.0) - 0.5;
      float streak = fNoise(vec2(u * 1.5 + seed * 40.0, v * 0.2));
      vec3 c = base * (1.0 + n * 0.08 + sheet * 0.13 * grain + (streak - 0.5) * 0.24);
      if (base.g > base.r * 1.12 && base.g > base.b) c = mix(c, vec3(0.17, 0.15, 0.11), 0.45 * smoothstep(0.6, 0.85, streak)); // copper not yet green
      float seam = fLine(u, 0.6, 0.05, px.x);
      fSun *= (1.0 + 0.45 * seam * abs(s.x)) * (1.0 - 0.65 * close * step(0.05, abs(s.x)) * fLine(u + s.x * 0.05, 0.6, 0.04, px.x) * (1.0 - seam));
      #if defined(CINEMATIC) && defined(SKY_IN_GLASS)
        float sheen = 0.035 + 0.35 * pow(1.0 - clamp(dot(viewDir, nrm), 0.0, 1.0), 4.0);
        vec3 above = textureLod(uSky, transformDirectionByInverseViewMatrix(reflect(-viewDir, nrm), viewMatrix), 4.0).rgb;
        fGlow = mix(above, vec3(dot(above, vec3(0.3, 0.59, 0.11))), 0.55) * sheen * (0.7 + 0.6 * streak);
      #endif
      return c * (1.0 - seam * mix(0.3, 0.12, close)) * (1.0 - 0.3 * close * fLine(lap, 2.2, 0.025, px.y));
    }
    if (style == 13) {
      // Glass roof: steel bars, sky in the panes, and lamplight from below once it is dark.
      float bars = max(fLine(u, 1.2, 0.09, px.x), fLine(v, 1.5, 0.07, px.y));
      float fres = pow(1.0 - clamp(abs(dot(viewDir, nrm)), 0.0, 1.0), 2.0);
      float tone = (fHash(vec2(floor(u / 1.2), floor(v / 1.5)) + seed * 30.0) - 0.5) * (1.0 - smoothstep(0.4, 1.5, px1));
      fGlow = vec3(1.0, 0.62, 0.28) * uNight * 0.2 * (1.0 + tone * 0.9) * (1.0 - 0.85 * bars);
      return mix(mix(vec3(0.06, 0.09, 0.1), base, 0.3 + 0.5 * fres + tone * 0.12), vec3(0.5, 0.52, 0.52), bars);
    }
    if (style == 14) {
      // Seats in rows, with stairs between the blocks (floors = 1).
      float seatTone = (fHash(vec2(floor(u / 0.5), floor(v / 0.85))) - 0.5) * (1.0 - smoothstep(0.2, 0.8, px1));
      float stair = vFac.z < 0.5 ? 0.0 : fCov(abs(fract(u / 13.0) - 0.5) * 13.0 - 0.7, px.x);
      vec3 seats = base * (1.0 + 0.35 * seatTone) * (1.0 - 0.45 * fLine(v, 0.85, 0.3, px.y));
      return mix(seats, vec3(0.42, 0.41, 0.39), stair);
    }
    // Roofing felt: metre-wide strips, a repaired patch here and there, paler where puddles have dried.
    float strip = fHash(vec2(floor(u), floor(v / 7.0) + seed * 40.0)) - 0.5;
    float close = 1.0 - smoothstep(0.4, 1.5, px1);
    float pool = smoothstep(0.56, 0.7, fNoise(vec2(u, v) * 0.11 + seed * 50.0));
    return base * (1.0 + n * 0.14 + strip * 0.12 * close + pool * 0.16) * (1.0 - fLine(u, 1.0, 0.05, px.x) * 0.22);
  }

  int flags = int(vFac.w + 0.5);
  float doorBay = float((flags >> 2) & 63) - 1.0;
  bool brick = (flags & 1) != 0, raised = (flags & 2) != 0;
  float floors = max(vFac.z, 1.0);
  vec2 p = vec2(u, v);

  // The wall's own axes: right, up, out. \`into\` is how far the line of sight moves along the wall for each metre it goes
  // in; \`toSun\` how far the way to the sun does for each metre out. Both only matter close by.
  float near = 1.0 - smoothstep(0.08, 0.2, px1);
  vec3 up = vec3(0.0), right = vec3(0.0);
  vec2 into = vec2(0.0), toSun = vec2(0.0);
  bool sunny = false;
  if (near > 0.0) {
    up = viewMatrix[1].xyz; right = cross(up, nrm);
    into = -vec2(dot(viewDir, right), dot(viewDir, up)) / max(dot(viewDir, nrm), 0.08);
    fInto = into * near;
    #ifdef SUN_DIRECTION
      vec3 sun = SUN_DIRECTION;
      float out_ = dot(sun, nrm);
      sunny = out_ > 0.02;
      if (sunny) toSun = clamp(vec2(dot(sun, right), dot(sun, up)) / out_, -6.0, 6.0);
      fToSun = toSun * near;
    #endif
  }

  // ---- wall material
  vec3 c = base * (0.95 + 0.1 * fNoise(p * 0.45 + seed * 90.0));
  vec3 trim = mix(base, vec3(0.82, 0.8, 0.74), 0.6);
  float g0 = H / floors;                       // height of the ground floor
  if (style == 2 && floors > 2.5) g0 = min(4.0, H / floors * 1.25);
  float fh = floors > 1.5 ? (H - g0) / (floors - 1.0) : H;

  // Photographed, once the photos are there: until then, and for joints between panels and blocks, it is drawn.
  bool rustic = style == 2 && floors > 2.5 && v < g0;
  // Under a town house: hewn granite, or render with joints drawn in it to look like stone.
  bool hewn = rustic && fract(seed * 53.0) < 0.5;
  int kind = hewn ? 5 : rustic ? 3 : brick ? (base.g > 0.58 * base.r ? 1 : 0) : style == 1 && v <= g0 ? (seed < 0.6 ? 0 : 5) : style == 2 ? 2 : style == 3 || style == 7 ? 3
    : style == 4 || style == 1 || style == 0 ? 4 : style == 5 ? 6 : -1;
  bool whole = kind == 0 || kind == 1 || kind == 4 || kind == 5; // the photo has the bricks or boards in it
  vec3 paint = c;
  if (rustic) paint = hewn ? vec3(0.37, 0.35, 0.32) * (0.85 + 0.3 * fract(seed * 17.0)) : mix(c, vec3(0.45, 0.42, 0.37), brick ? 0.8 : 0.45);
  if (style == 1 && v <= g0) paint = seed < 0.6 ? vec3(0.36, 0.15, 0.09) * (0.85 + seed * 0.5) : vec3(0.42, 0.4, 0.36);
  if (!whole || photoOn < 1.0) {
    if (brick && !rustic) c = fBricks(c, p, vec2(0.27, 0.085), 0.014, px);
    else if (style == 1 && v > g0) c *= 1.0 - 0.3 * fLine(u, 0.2, 0.035, px.x);          // vertical wood panel
    else if (style == 4 || style == 0) c *= 1.0 - 0.32 * fLine(u, 0.22, 0.035, px.x);
    else if (style == 6) c *= 1.0 - 0.22 * fLine(u, 0.3, 0.1, px.x);                      // corrugated sheet
    else if (style == 5) c *= 1.0 - 0.3 * max(fLine(v, fh, 0.05, px.y), seed < 0.75 ? 0.0 : fLine(u, 1.35, 0.03, px.x));

    if (style == 1 && v <= g0) {
      // Landshovdingehus: the "stone" storey under two wooden ones, in brick or granite-grey blocks.
      c = seed < 0.6 ? fBricks(vec3(0.36, 0.15, 0.09) * (0.85 + seed * 0.5), p, vec2(0.27, 0.085), 0.014, px)
                     : fBricks(vec3(0.42, 0.4, 0.36), p, vec2(0.95, 0.45), 0.03, px);
    } else if (rustic) {
      c = fBricks(paint, p, vec2(1.3, 0.5), 0.05, px);     // rusticated base
    }
  }
  float shown = photoOn;                       // the photo itself is laid on further down, together with the plinth's
  if (whole) { c = mix(c, paint, photoOn); fRelief = mix(fRelief, 1.0, photoOn); }

  // Battens throw a thin shadow, corrugated sheet is bright on one flank and dark on the other.
  if (sunny && px.x < 0.06 && (kind != 4 || photoOn < 1.0)) {
    float crisp = 1.0 - smoothstep(0.02, 0.06, px.x);
    if (style == 4 || style == 0 || (style == 1 && v > g0)) {
      float gap = style == 1 ? 0.2 : 0.22;
      fRelief = 1.0 - 0.6 * crisp * fLine(u + toSun.x * 0.022, gap, 0.035, px.x) * (1.0 - fLine(u, gap, 0.035, px.x));
    } else if (style == 6) fRelief = 1.0 + 0.4 * crisp * sin(u * 20.944) * clamp(toSun.x, -1.2, 1.2);
  }
  if (near > 0.0 && style == 5) {
    // Facade panels: open joints, no two quite the same shade, rain streaks from the edges down.
    vec2 size = vec2(seed < 0.45 ? 3.2 : 2.7, fh), cell = floor(vec2(u, v) / size);
    float run = fNoise(vec2(u * 5.0 + seed * 40.0, v * 0.12 + cell.y)), low = 1.0 - fract(v / fh);
    float joint = max(fLine(u, size.x, 0.02, px.x), fLine(v, fh, 0.02, px.y));
    float tone = (fHash(cell + seed * 90.0) - 0.5) * 0.09 - 0.16 * smoothstep(0.45, 0.8, run) * (1.0 - 0.7 * low) + (fNoise(p * 1.7) - 0.5) * 0.06;
    if (px1 < 0.03 && photoOn < 1.0) tone += (fNoise(p * 45.0) - 0.5) * 0.06 * (1.0 - smoothstep(0.008, 0.03, px1));
    c *= (1.0 + near * tone) * (1.0 - 0.5 * near * joint);
  }

  // ---- wear: soot and washed-out streaks run down plaster, damp climbs from the ground, repairs never quite match
  if (near > 0.0 && style != 5 && style != 0) {
    float streak = fNoise(vec2(u * 3.1 + seed * 40.0, v * 0.2)), blotch = fNoise(p * 1.3 + seed * 33.0);
    float wear = (streak - 0.5) * 0.17 + (blotch - 0.5) * 0.12;
    if ((!brick || rustic) && (style == 2 || style == 3)) {
      wear += 0.07 * smoothstep(0.7, 0.72, fNoise(p * vec2(0.42, 0.33) + seed * 70.0) + 0.04 * blotch);
      if (px1 < 0.03 && photoOn < 1.0) wear += (fNoise(p * 38.0) - 0.5) * 0.09 * (1.0 - smoothstep(0.008, 0.03, px1));
    }
    wear -= 0.2 * (1.0 - smoothstep(0.3, 0.75 + 0.7 * streak, v));
    if ((brick && !rustic) || (style == 1 && v <= g0 && seed < 0.6)) {
      // Batches from different kilns, a few bricks across, and a day's work at a time. Seen when single bricks no longer are.
      wear += (fNoise(p * vec2(1.9, 5.5) + seed * 61.0) - 0.5) * 0.2 + (fHash(vec2(floor(v / 1.36 + 0.3 * streak), seed * 77.0)) - 0.5) * 0.07;
    }
    c *= 1.0 + near * wear;
  }

  // ---- garage doors side by side (floors = 2) or the one door of a shed (3)
  if (style == 0 && floors > 1.5 && v > -0.1) {
    bool cars = floors < 2.5;
    float n = cars ? max(1.0, floor(L / 2.8)) : 1.0, w = L / n, top = min(2.05, H - 0.12);
    float d = fBox(vec2((fract(u / w) - 0.5) * w, v - top * 0.5), vec2(min(cars ? 1.2 : 0.45, w * 0.44), top * 0.5));
    float own = fHash(vec2(floor(u / w), seed * 50.0));
    vec3 leaf = cars ? (own < 0.6 ? vec3(0.62, 0.61, 0.57) : own < 0.8 ? vec3(0.3, 0.32, 0.33) : vec3(0.22, 0.11, 0.06)) : base * 0.45;
    leaf *= 1.0 - 0.3 * (cars ? fLine(v, 0.5, 0.03, px.y) : fLine(u, 0.15, 0.02, px.x));
    c = mix(mix(c, trim, fCov(d - 0.07, px1)), leaf, fCov(d, px1));
    shown *= 1.0 - fCov(d - 0.07, px1);
  }

  // ---- plinth, and the storey a slope lays bare below the street door
  float bay = style == 1 ? 2.5 : style == 2 ? 2.6 : style == 3 ? 3.3 : style == 4 ? 2.9 : style == 5 ? (seed < 0.45 ? 1.6 : seed < 0.75 ? 2.7 : 1.35) : style == 6 ? 5.0 : 4.2;
  float bays = floor(L / bay + 0.25);
  float bw = L / max(bays, 1.0), below = 6.35 - vColor.a * 12.75; // metres from the door's floor down to the ground
  if (abs(below) < 0.02) below = 0.0;
  float shallow = 0.0, storey = 0.0;           // the ground at the uphill edge of this bay
  float lift = 0.0;                            // how far it stands above the door's floor there
  bool under = false;
  if (v < 0.0 ? below > 0.0 : below < bw * 0.5 && below != 0.0 && v < 9.0 && style >= 1 && style <= 5) {
    float slope = abs(dFdx(u)) > abs(dFdy(u)) ? dFdx(below) / dFdx(u) : dFdy(below) / dFdy(u);
    shallow = below + slope * ((floor(u / bw) + 0.5) * bw - u) - abs(slope) * bw * 0.5;
    storey = floor(-v / 3.1);
    if (v >= 0.0 && floor(u / bw) != doorBay && bays > 0.5) lift = max(0.0, -shallow - 0.1);
    under = v < 0.0 && style >= 1 && style <= 5 && blank == 0 && shallow > storey * 3.1 + 2.5;
  }
  // Long post-war blocks have a row of entrances: from here on doorBay is the nearest one with at most a few steps up to it.
  bool stairs = style == 3 && doorBay >= 0.0 && L > 14.0 && floors > 2.5;
  if (stairs) {
    float next = doorBay + floor((floor(u / bw) - doorBay) / ${ENTRANCES}.0 + 0.5) * ${ENTRANCES}.0;
    float tilt = abs(dFdx(u)) > abs(dFdy(u)) ? dFdx(below) / dFdx(u) : dFdy(below) / dFdy(u);
    float rise = below + tilt * ((next + 0.5) * bw - u);
    if (next > 0.5 && next < bays - 1.5 && rise > -0.13 && rise < 0.66) { doorBay = next; if (floor(u / bw) == next) lift = 0.0; }
  }
  if (!raised && (style != 5 || v < 0.0)) {
    float v0 = v; v -= lift;                   // uphill the plinth climbs in steps, one for each bay
    // Dressed granite that sticks out a little: from a bike its top edge shows as a pale line.
    float ledge = 0.42 + clamp(fInto.y, -3.0, 0.0) * 0.07, wall = fRelief;
    vec3 granite = vec3(0.27, 0.26, 0.24) * (0.9 + 0.2 * fract(seed * 29.0));
    fRelief = 1.0;
    vec3 stone = v < 0.42 && photoOn < 1.0 ? fBricks(granite, vec2(u, v - 0.42), vec2(1.15, v < 0.0 ? 0.42 : 0.84), 0.02, px) : granite;
    if (photoOn > 0.0) { stone = mix(stone, granite, photoOn); fRelief = mix(fRelief, 1.0, photoOn); }
    if (near > 0.0) stone *= 1.0 + near * (0.3 * (fNoise(vec2(u * 2.3, v * 0.7) + seed * 60.0) - 0.5) - 0.22 * (1.0 - smoothstep(0.0, 0.28, abs(v0 + below))));
    float top = near * fCov(max(ledge - v, v - 0.42), px.y);
    stone = mix(stone, granite * 1.55, top);
    float block = mix(fRelief, clamp(fToSun.y, 0.6, 1.6), top);
    fRelief = wall;
    // The threshold cuts through the plinth.
    float sillCut = doorBay < 0.0 || bays < 0.5 ? 0.0 : fCov(abs(u - (doorBay + 0.5) * bw) - min(fDoorSize(style).x, bw * 0.46), px.x) * step(0.0, v);
    float base_ = fCov(v - 0.42, px.y) * (1.0 - sillCut);
    c = mix(c, stone, base_);
    if (base_ > 0.5) { kind = 7; shown = photoOn; p.y = v - 0.42; }
    fRelief = mix(fRelief, block, base_); fSun = mix(fSun, 1.0, base_ * near);
    v = v0;
    if (style >= 1 && style <= 4 && bays > 0.5 && v < 0.0 && v > -1.2 && blank == 0 && !under && shallow > 1.2) {
      // Too low for a storey: cellar windows.
      vec2 q = vec2((fract(u / bw) - 0.5) * bw, v + 0.75);
      float cd = fBox(q, vec2(0.42, 0.24)), near = 1.0 - smoothstep(0.35, 1.0, px1);
      c = mix(c, vec3(0.36, 0.35, 0.32), fCov(cd - 0.09, px1) * near);
      c = mix(c, vec3(0.03, 0.036, 0.045) + 0.05 * fCov(abs(q.x) - 0.03, px.x), fCov(cd, px1) * near);
      shown *= 1.0 - fCov(cd - 0.09, px1) * near;
    }
  }

  if (kind >= 0 && shown > 0.0 && px1 < 0.4) {
    Photo photo = photoPick(kind, p + vec2(seed * 37.0, 0.0), dx, dy); // no two houses start at the same brick
    // The yellow bricks in the picture came from one batch; those of the 1890s did not.
    vec3 tint = kind == 1 ? photo.tint * mix(vec3(1.0), photo.tint, 0.8) : photo.tint;
    c *= mix(vec3(1.0), tint, shown);
    fTilt = photo.tilt * shown * (hewn && kind == 5 ? 0.55 : 1.0);
    fNook = mix(1.0, photo.occlusion, shown);
  }

  // ---- windows
  float opening = 0.0;
  bool ground = v < g0 && !under;
  bool walled = blank > 0 && (ground ? 0 : 1 + int(floor((v - g0) / fh))) < blank;
  if (style != 0 && bays > 0.5 && (v > -0.1 || under) && v < H && !(raised && L < 1.5) && !walled) {
    float cu = u / bw;
    float bi = floor(cu);
    float fl = under ? -1.0 - storey : ground ? 0.0 : 1.0 + floor((v - g0) / fh);
    float y = under ? v + 3.1 * (storey + 1.0) : ground ? v : mod(v - g0, fh);
    float cellH = under ? 3.1 : ground ? g0 : fh;
    float x = (fract(cu) - 0.5) * bw;
    vec2 half_ = vec2(0.55, 0.8);
    float mid = min(1.75, cellH * 0.56);
    if (style == 1) { half_ = vec2(0.52, 0.75); }
    else if (style == 2) { half_ = vec2(0.56, 0.95); if (ground && floors > 2.5) { half_ = vec2(0.85, 1.1); mid = 1.9; } }
    else if (style == 3) half_ = vec2(0.8, 0.65);
    else if (style == 4) half_ = vec2(0.5, 0.62);
    else if (style == 5) half_ = seed < 0.45 ? vec2(bw * 0.46, cellH * 0.31) : seed < 0.75 ? vec2(bw * 0.3, cellH * 0.3) : vec2(bw * 0.46, cellH * 0.42);
    else if (style == 6) { half_ = vec2(1.7, 0.45); mid = cellH * 0.72; }
    else if (style == 7) { half_ = vec2(0.75, min(cellH * 0.34, 3.6)); mid = cellH * 0.54; }
    half_ = min(half_, vec2(bw * 0.46, cellH * 0.42));
    float id = fHash(vec2(bi + seed * 71.0, fl * 7.0 + seed * 13.0 + floor(L * 3.0)));

    // Over the entrance of a post-war block the windows sit on the landings, half a storey off the others.
    bool landing = stairs && bi == doorBay && blank == 0 && v > g0 - 0.42;
    if (landing) {
      float k = floor((v - g0 - 0.3) / fh + 0.5);
      ground = false; fl = 40.0 + k; cellH = fh; mid = 1.4; y = v - g0 - 0.3 - k * fh + mid;
      half_ = vec2(0.5); id = (7.7 + floor(id * 11.0)) / 43.0;   // no curtains, no bookcase
      if (k > floors - 1.5) { half_ = vec2(0.01); mid = -50.0; }
    }

    bool door = ground && bi == doorBay;
    if (door) { half_ = min(fDoorSize(style), vec2(bw * 0.46, cellH * 0.45)); mid = half_.y + 0.1; }

    // An office has a glazed entrance with a lit foyer behind it, one wide bay or three narrow ones across.
    float reach = seed >= 0.45 && seed < 0.75 ? 0.0 : 1.0;
    bool portal = style == 5 && ground && doorBay >= 0.0 && abs(bi - doorBay) <= reach;
    if (portal) {
      door = true;
      x = u - (doorBay + 0.5) * bw;
      half_ = vec2(bw * (reach + 0.5) - 0.05, min(1.3, cellH * 0.46)); mid = half_.y + 0.03;
    }

    if (!door && !landing && style >= 1 && style <= 4 && fl > floors - 1.5) {
      // The top row stays clear of the cornice.
      float sillY = mid - half_.y, head = max(min(mid + half_.y, cellH - (style == 2 ? 0.95 : 0.5)), sillY + 0.7);
      half_.y = (head - sillY) * 0.5; mid = sillY + half_.y;
    }

    if (lift > 0.0 && !door) {
      // The street climbs past this window: its sill moves up, or it is walled up.
      float head = mid + half_.y, sillY = max(mid - half_.y, lift + 0.4 - (v - y));
      half_.y = (head - sillY) * 0.5; mid = head - half_.y;
      if (half_.y < 0.28) { half_ = vec2(0.01); mid = -50.0; } // out of sight
    }

    vec2 q = vec2(x, y - mid);
    bool arched = half_.y > half_.x && (style == 7 || (style == 2 && ground && floors > 2.5 && !door && seed > 0.5));
    float d = fHole(q, half_, arched);
    float frameW = style == 5 ? 0.04 : style == 4 || style == 1 ? 0.13 : style == 2 ? 0.16 : 0.07;
    float far = smoothstep(0.35, 1.3, px1);
    float area = 4.0 * half_.x * half_.y / (bw * cellH);
    float open = mix(fCov(d, px1), portal ? 0.8 : door ? 0.0 : area, far);
    float frame = mix(fCov(d - frameW, px1), portal ? 0.8 : area * 1.15, far);

    // The pane sits back in the wall: follow the line of sight to it, or to the side of the opening it meets first.
    float depth = (style == 1 || style == 4 ? 0.13 : style == 2 ? 0.24 : style == 3 ? 0.17 : style == 7 ? 0.5 : style == 5 ? 0.12 : 0.2) + (portal ? 0.7 : door ? 0.12 : 0.0);
    vec2 face = q;
    float side = 0.0, deep = depth;                // side: 1 on the reveal around the pane
    vec2 onSide = vec2(0.0);
    if (near > 0.0 && d < px1) {
      depth *= near;
      q = face + into * depth;
      side = fCov(-fHole(q, half_, arched), px1);
      vec2 t = (half_ * sign(into) - face) / (into + sign(into) * 1e-4);
      deep = clamp(min(t.x, t.y), 0.0, depth);
      onSide = t.x < t.y ? vec2(-sign(into.x), 0.0) : vec2(0.0, -sign(into.y));
      // Sunlight: does the way out to the sun pass through the opening?
      float cut = fCov(fHole(q + toSun * depth, half_, arched), px1 + 0.02);
      float lit = mix(1.0, sunny ? cut : 1.0, near);
      float cutSide = fCov(fBox(face + (into + toSun) * deep, half_ + 0.01), px1 + 0.02);
      float litSide = sunny ? clamp(dot(onSide, toSun), 0.0, 2.5) * cutSide : 0.0;
      fSun = mix(1.0, mix(lit, mix(1.0, litSide, near), side), open);
    } else if (sunny) {
      // Outside the opening: the frame and the sill stand proud of the wall and throw a thin shadow on it.
      vec2 s = face + toSun * 0.05;
      float proud = style == 5 || style == 6 ? 0.0 : fCov(fHole(s, half_ + frameW, arched), px1 + 0.01) * (1.0 - fCov(d - frameW, px1));
      // The sill's shadow starts at the sill itself, however low or steep the sun.
      vec2 k = face + vec2(0.0, half_.y + frameW + 0.03);
      k += toSun * clamp(-k.y / max(toSun.y, 0.01), 0.0, 0.1);
      if (style >= 1 && style <= 4 && !door) proud = max(proud, fCov(fBox(k, vec2(half_.x + frameW + 0.04, 0.03)), px1 + 0.01));
      fSun = 1.0 - 0.85 * proud * near;
    }

    vec3 frameC = style == 1 || style == 4 ? vec3(0.8, 0.78, 0.72) : style == 5 || style == 6 ? vec3(0.12) : trim;
    vec3 inside = vec3(0.0);
    float glass = 0.0;
    if (open <= 0.0) {
      // plain wall: nothing of the opening shows
    } else if (portal) {
      // The foyer is a box behind the glass: floor, ceiling with a strip of light, and a panelled back wall with lifts.
      float bottom = -half_.y - q.y, top = half_.y + 0.25 - q.y;
      float tz = min(5.0, into.y < 0.0 ? bottom / min(into.y, -1e-3) : top / max(into.y, 1e-3));
      vec2 hit = q + into * tz;
      float lift = fCov(fBox(vec2(abs(hit.x - 0.4) - 1.3, hit.y + half_.y - 1.05), vec2(0.5, 1.05)), px1 * 3.0);
      vec3 foyer = tz > 4.99 ? mix(vec3(0.3, 0.2, 0.12) * (1.0 - 0.25 * fLine(hit.x, 0.6, 0.03, px1 * 3.0)), vec3(0.36, 0.38, 0.4), lift)
        : into.y < 0.0 ? vec3(0.2, 0.19, 0.18) : mix(vec3(0.42), vec3(1.0, 0.95, 0.85), step(abs(fract(tz * 0.55) - 0.5), 0.12));
      foyer *= 1.0 - 0.09 * tz;
      foyer = mix(foyer, vec3(0.24, 0.2, 0.16), far);
      float fres = pow(1.0 - clamp(abs(dot(viewDir, nrm)), 0.0, 1.0), 3.0);
      float yF = q.y + half_.y;                    // height above the floor
      float bars = max(fCov(abs(abs(q.x) - 0.95) - 0.035, px1), fCov(abs(yF - 2.15) - 0.035, px1));
      bars = max(bars, yF < 2.15 ? fCov(abs(q.x) - 0.03, px1) : 0.0);
      bars = max(bars, 1.0 - fCov(fBox(q, half_ - 0.05), px1)) * (1.0 - far);
      float pull = fCov(fBox(vec2(abs(q.x) - 0.12, yF - 1.1), vec2(0.018, 0.35)), px1) * (1.0 - far);
      inside = mix(foyer * 0.7, vec3(0.3, 0.37, 0.44), clamp(0.12 + 0.6 * fres, 0.0, 0.8));
      inside = mix(mix(inside, vec3(0.05), bars), vec3(0.5), pull);
      fSun *= 1.0 - 0.6 * (1.0 - bars) * (1.0 - side) * open * near;
      fGlow = foyer * vec3(1.0, 0.86, 0.66) * (0.1 + 0.8 * uNight) * (1.0 - bars) * (1.0 - 0.5 * fres) * open * (1.0 - side);
    } else if (door) {
      if (style == 6) inside = vec3(0.2, 0.22, 0.23) * (1.0 - 0.45 * max(fLine(q.x, half_.x, 0.03, px.x), fLine(q.y, 0.75, 0.04, px.y)));
      else {
        float pane = 0.0;
        inside = fDoor(q, half_, style, seed, px1, pane);
        float clear = pane * open * (1.0 - side), mirror = 0.13 + 0.87 * pow(1.0 - clamp(dot(viewDir, nrm), 0.0, 1.0), 5.0), bulbs = 0.0;
        // Behind the panes a stairwell, lit all evening: pale walls and a lamp in the ceiling.
        vec3 stair = vec3(0.4);
        if (near > 0.0 && pane > 0.0) stair = mix(stair, fRoom(q, into, vec4(half_.x + 0.5, -mid, 2.7 - mid, 4.0), (floor(seed * 19.0) + 0.7) / 43.0, false, px1, bulbs), near);
        inside = mix(inside, stair * 0.16, pane) * (1.0 - mirror * clear);
        fSun *= 1.0 - 0.6 * clear * near;
        fGlow = (fMirror(reflect(-viewDir, nrm), nrm, vec2(u, v), seed, far, px1, style <= 2 || style == 4 ? 0.3 : 0.0) * mirror + vec3(1.0, 0.72, 0.42) * (stair * 1.1 + bulbs) * uNight * 0.6 * (1.0 - mirror)) * clear;
      }
    } else {
      // Glass: dark room, curtains in some, sky reflection that grows at grazing angles.
      float fres = pow(1.0 - clamp(abs(dot(viewDir, nrm)), 0.0, 1.0), 3.0);
      float curtain = id > 0.45 ? smoothstep(0.55, 0.62, abs(q.x) / half_.x) * 0.55 : id < 0.12 ? step(0.1, q.y) * 0.5 : 0.0;
      if (style == 5 || style == 6 || style == 7) curtain = 0.0;
      // Offices let blinds down, some a little, a few all the way.
      float pull = fract(id * 31.0 + seed * 7.0), blind = 0.0;
      if (style == 5) {
        blind = pull < 0.55 ? 0.0 : pull < 0.9 ? (pull - 0.5) * 1.6 : 0.97;
        curtain = 0.8 * mix(fCov((1.0 - blind) * 2.0 * half_.y - half_.y - q.y, px1), blind, far);
      }
      float grad = clamp(0.5 + q.y / half_.y * 0.5, 0.0, 1.0);
      vec3 cloth = vec3(0.5, 0.47, 0.41) * (near > 0.0 && curtain > 0.0 ? 0.85 + 0.3 * fNoise(vec2(q.x * 22.0, id * 9.0)) : 1.0);
      if (style == 5) cloth = vec3(0.5, 0.5, 0.48) * (1.0 - 0.3 * near * fLine(q.y, 0.05, 0.015, px.y));
      vec3 indoors = vec3(0.35);
      float bulbs = 0.0;
      // By day a room is almost lost behind the reflection: Standard furnishes it only once lamps are lit.
      if (near > 0.0 && uNight > ROOMS_FROM && style != 6 && style != 7) indoors = fRoom(q, into, vec4(style == 5 ? 6.0 : half_.x + 0.8, landing ? -mid - 1.2 : -mid, cellH - mid - 0.2, style == 5 ? 6.0 : 3.4), id, style == 5, px1, bulbs);
      vec3 room = mix(mix(vec3(0.025, 0.032, 0.04), vec3(0.07, 0.06, 0.045), id), indoors * 0.11, near);
      // Daylight reaches the curtains, not much more.
      inside = mix(room, cloth, curtain);
      vec4 sillThing = vec4(0.0);
      float bulb = 0.0;
      if (near > 0.0 && style >= 1 && style <= 4 && !landing && px1 < 0.05) {
        sillThing = fSill(q + into * 0.08 + vec2(0.0, half_.y - 0.055), half_.x, id, px1, bulb);
        sillThing.a *= 1.0 - smoothstep(0.02, 0.05, px1); bulb *= sillThing.a;
        inside = mix(inside, sillThing.rgb * 0.75, sillThing.a);
      }
      // What the pane mirrors. Old panes never hang quite true, so each casement has its own bit of sky or of the
      // houses across the street, which hide more of the sky from a low window than from a high one.
      float tilt = near > 0.0 ? fHash(vec2(id * 91.0, floor(q.x / max(half_.x, 0.1) + 1.0))) - 0.5 : id - 0.5;
      vec3 lean = normalize(nrm + viewMatrix[1].xyz * tilt * 0.035);
      vec3 back = reflect(-viewDir, lean);
      float mirror = (style == 5 ? 0.3 : 0.13) + (style == 5 ? 0.7 : 0.87) * pow(1.0 - clamp(dot(viewDir, nrm), 0.0, 1.0), 5.0);
      vec3 mirrored = fMirror(back, nrm, vec2(u, v), seed, far, px1, style <= 2 || style == 4 ? 0.3 : 0.0);
      glass = 1.0 - curtain;
      // Glazing bars, then the shadow of the lintel in the reveal.
      float bars = 0.0;
      if (style == 1 || style == 2 || style == 4) bars = max(fCov(abs(q.x) - 0.035, px.x), fCov(abs(q.y - half_.y * 0.35) - 0.03, px.y));
      else if (style == 3) bars = fCov(abs(q.x - half_.x * 0.3) - 0.035, px.x);
      else if (style == 7) bars = max(fLine(q.x, 0.45, 0.04, px.x), fLine(q.y, 0.6, 0.04, px.y));
      if (style != 5) {
        vec2 rail = abs(q) - half_ + 0.055;
        // Bars are flat in front and puttied in at a slant: one side turns to the light, the other away.
        if (bars > 0.0 && near > 0.0 && px1 < 0.02 && style != 7) {
          bool lying = style != 3 && abs(q.y - half_.y * 0.35) < 0.03;
          float off = lying ? (q.y - half_.y * 0.35) / 0.03 : (style == 3 ? q.x - half_.x * 0.3 : q.x) / 0.035;
          fRound += (lying ? up : right) * sign(off) * smoothstep(0.45, 0.6, abs(off)) * 0.4 * bars * open * (1.0 - side) * (1.0 - smoothstep(0.008, 0.02, px1));
        }
        bars = max(bars, near * (1.0 - fCov(max(rail.x, rail.y), px1)));   // the casement itself
      }
      inside = mix(inside, frameC * 0.9, bars * (1.0 - far));
      // Glass mirrors and lets light through; unlike paint it hardly brightens where the sun falls on it.
      fSun *= 1.0 - 0.6 * glass * (1.0 - bars) * (1.0 - side) * open * near;
      inside *= 1.0 - 0.45 * smoothstep(half_.y - 0.22, half_.y - 0.05, q.y) * (1.0 - far) * (1.0 - 0.6 * near);
      // Reflections are light of their own: shade on the wall does not dim them.
      float clear = (1.0 - bars * (1.0 - far)) * (1.0 - side) * open;
      inside *= 1.0 - mirror * clear;
      fGlow = mirrored * mirror * clear;
      #ifdef SUN_DIRECTION
        float facing = max(dot(back, SUN_DIRECTION), 0.0);
        if (facing > 0.985) fGlint = clear * mirror * mix(60.0 * smoothstep(0.9988, 0.9997, facing) + 4.0 * pow(facing, 400.0), 8.0 * pow(facing, 400.0), far);
      #endif
      if (uNight > 0.0 && style != 7) {
        // Homes glow warm behind their curtains, a few offices stay on in cooler light. Each window has its own
        // hour; from far away, where windows are smaller than a pixel, use the average so nothing flickers.
        float share = style == 5 ? 0.22 : style == 6 ? 0.1 : ground && style == 2 ? 0.3 : landing ? 0.8 : 0.42;
        float own = fHash(vec2(id * 57.0 + bi, seed * 31.0 + fl * 3.0));
        float on = mix(step(own, share * uNight), share * uNight, far);
        float warm = fract(own * 91.0 + id);
        vec3 lamp = style >= 5 ? vec3(0.6, 0.56, 0.44) : mix(vec3(1.0, 0.5, 0.17), vec3(1.0, 0.72, 0.4), warm);
        float shape = mix((1.0 - 0.8 * bars) * (0.65 + 0.45 * grad) * (1.0 - 0.45 * curtain), 0.8, far);
        if (style >= 5) shape = mix(0.3 + 0.35 * grad * grad + 0.5 * fCov(abs(q.y - half_.y * 0.78) - 0.05, px.y), 0.5, far); // ceiling lights
        vec3 lit = vec3(shape);
        if (near > 0.0 && style != 6) lit = mix(lit, mix(indoors * 1.5 + bulbs, cloth * 1.1, curtain) * (1.0 - bars), near);
        lit *= mix(vec3(1.0), sillThing.rgb * 1.3, sillThing.a);     // against the lit room
        lit = mix(lit, vec3(1.5), bulb * (1.0 - bars));
        fGlow += lamp * lit * on * (0.45 + 0.5 * fract(warm * 7.0)) * open * (1.0 - side) * (1.0 - mirror);
      }
    }
    // The reveal: plaster or painted board, darker the deeper it goes; the sill at the bottom catches the light.
    vec3 reveal = (style == 1 || style == 4 || style == 5 || style == 6 ? frameC : brick ? c : mix(base, trim, 0.4)) * (1.0 - 0.4 * deep / max(depth, 0.01));
    reveal *= onSide.y > 0.5 ? 0.95 : onSide.y < -0.5 ? 0.5 : 0.72;
    inside = mix(inside, reveal, side);
    // A sheet-metal sill, and the shadow and rain streaks under it.
    float sill = fCov(fBox(face + vec2(0.0, half_.y + frameW + 0.08), vec2(half_.x + frameW, 0.07)), px1) * (1.0 - far);
    if (!door && style != 5 && near > 0.0 && face.y < -half_.y) {
      float below = -face.y - half_.y - frameW, edge = abs(abs(face.x) - half_.x - frameW * 0.5);
      float run = (1.0 - smoothstep(0.04, 0.16, edge)) * 0.7 + 0.5 * fNoise(vec2(face.x * 14.0, id * 60.0)) * step(abs(face.x), half_.x + frameW);
      c *= 1.0 - (brick ? 0.55 : 0.42) * near * run * step(0.0, below) * (1.0 - smoothstep(0.1, 0.8 + 1.1 * id, below));
    }
    c *= 1.0 - 0.35 * sill * (door ? 0.0 : 1.0);
    // Under a door lies a stone threshold instead of the frame.
    if (door && !portal && face.y < -half_.y) frameC = vec3(0.3, 0.29, 0.27);
    if (near > 0.0 && frame > 0.0 && open < 1.0 && px1 < 0.03 && style >= 1 && style <= 4 && !portal) {
      // Boards or dressed stone, not a drawn outline: rounded edges, joints under the head, grain, and dirt where rain leaves it.
      float fine = 1.0 - smoothstep(0.012, 0.03, px1);
      vec2 over = abs(face) - half_;
      bool lying = over.y > 0.0 && (over.y > over.x || !(style == 2));
      vec2 along = lying ? face.yx : face.xy;
      float grain = fNoise(vec2(along.x * 70.0, along.y * 3.0) + id * 37.0) - 0.5, spots = fNoise(vec2(face.x * 17.0, face.y * 2.3) + id * 53.0);
      float low = 1.0 - smoothstep(0.0, 0.5, face.y + half_.y + frameW);
      frameC *= 1.0 + fine * (0.13 * grain + 0.16 * (id - 0.6) - 0.16 * low * spots - 0.07 * smoothstep(0.4, 0.9, spots));
      frameC = mix(frameC, frameC * vec3(0.86, 0.82, 0.74), fine * smoothstep(0.3, 0.9, spots) * (0.25 + 0.4 * low));
      if (style != 2) frameC *= 1.0 - 0.45 * fine * fCov(abs(over.y) - 0.002, px1) * step(0.0, over.x);
      float bend = smoothstep(frameW - 0.016, frameW, d) - (1.0 - smoothstep(0.0, 0.014, d));
      if (style == 2) bend += 0.8 * (smoothstep(0.045, 0.06, d) - smoothstep(0.06, 0.075, d));   // a moulding cut into the stone
      vec2 way = arched && face.y > 0.0 ? normalize(face) : over.x > over.y ? vec2(sign(face.x), 0.0) : vec2(0.0, sign(face.y));
      fRound += (right * way.x + up * way.y) * bend * 0.75 * fine * frame * (1.0 - open);
    }
    c = mix(c, frameC, frame);
    c = mix(c, inside, open);
    opening = max(open, frame);
    if (!door && style >= 1 && style <= 4 && near > 0.0) {
      float ledge = fCov(fBox(face + vec2(0.0, half_.y + frameW * 0.5 + 0.02), vec2(half_.x + frameW + 0.03, 0.035)), px1) * near;
      c = mix(c, vec3(0.33, 0.34, 0.34), ledge * 0.85); fSun = mix(fSun, 1.25, ledge);
    }
  }

  // ---- horizontal mouldings and plinth
  float bandFade = 1.0 - smoothstep(0.3, 1.2, px.y);
  if (bandFade > 0.0 && style >= 1 && style <= 4) {
    vec3 was = c;
    float sunWas = fSun, reliefWas = fRelief;
    if (style == 1 || (style == 2 && floors > 2.5)) fMould(c, v, g0 - 0.11, g0 + 0.11, 0.09, trim, px.y, near);
    float cw = style == 2 ? 0.56 : 0.26;
    vec3 paint = style == 4 || style == 1 ? vec3(0.78, 0.76, 0.7) : trim;
    if (v > H - 1.6) {
      fMould(c, v, H - cw, H + 0.5, style == 2 ? 0.16 : 0.05, paint, px.y, near);
      if (style == 2) fMould(c, v, H - cw * 0.45, H + 0.5, 0.07, paint, px.y, near);
    }
    c = mix(was, c, bandFade); fSun = mix(sunWas, fSun, bandFade); fRelief = mix(reliefWas, fRelief, bandFade);
  }
  if (style == 4) {
    // White corner boards.
    c = mix(c, vec3(0.8, 0.78, 0.72), fCov(min(u, L - u) - 0.14, px.x) * step(0.42, v) * (1.0 - smoothstep(0.2, 0.8, px.x)));
  }
  // ---- stone houses: hoods and pediments over the windows, keystones in the arches, dressed corners
  if (style == 2 && floors > 2.5 && bays > 0.5 && blank == 0 && !raised && px1 < 0.3 && v > 0.42 && v < H - 0.6) {
    float fade = 1.0 - smoothstep(0.1, 0.3, px1), kind = fract(seed * 23.1), x = (fract(u / bw) - 0.5) * bw;
    float mid = min(1.75, fh * 0.56), head = mid + min(0.95, fh * 0.42) + 0.16, w = min(0.84, bw * 0.47);
    vec2 sunAt = (sunny ? clamp(toSun, -2.5, 2.5) : vec2(0.0, 1.0)) * 0.13;   // where a shadow here would come from
    float d = 9.0, dSun = 9.0, field = 0.0;
    float up = v - g0 - head;                  // above the frames of the first floor
    if (kind < 0.8 && L > 4.0) {
      float k = max(0.0, floor((up + 0.6) / fh)), y = up - k * fh;
      bool gable = k < 0.5 && kind < 0.4 && floors > 3.5;
      if (up > -1.0 && k < floors - 2.5 && (k < 0.5 || kind < 0.55)) {
        d = fHood(vec2(x, y), w, gable); dSun = fHood(vec2(x, y) + sunAt, w, gable);
        if (gable) field = fCov(max(abs(x) * 0.42 + y - 0.46, 0.1 - y), px1);
      }
    }
    if (seed > 0.5 && v < g0 && floor(u / bw) != doorBay && lift < 0.85) {
      vec2 q = vec2(x, v - min(1.9, g0 * 0.56) - min(1.1, g0 * 0.42) - 0.08);
      d = max(abs(q.x) - 0.12 - q.y * 0.18, abs(q.y) - 0.2); q += sunAt * 0.5;
      dSun = max(abs(q.x) - 0.12 - q.y * 0.18, abs(q.y) - 0.2);
    }
    float edge = min(u, L - u), block = 0.0;
    if (v > g0 + 0.11 && fract(seed * 41.0) < 0.6 && L > 6.0 && edge < 0.6) {
      float row = floor(v / 0.46), reach = mod(row, 2.0) < 0.5 ? 0.5 : 0.32;
      vec2 q = vec2(edge, (fract(v / 0.46) - 0.5) * 0.46);
      d = max(q.x - reach, abs(q.y) - 0.215); block = 1.0;
      float s = u < L * 0.5 ? sunAt.x : -sunAt.x;
      dSun = max(q.x + s * 0.4 - reach, abs(q.y + sunAt.y * 0.25) - 0.215);
    }
    float on = fCov(d, px1) * fade, dark = fCov(dSun, px1 + 0.02) * (1.0 - fCov(d, px1)) * fade * (1.0 - opening);
    if (sunny) fSun *= 1.0 - 0.8 * dark; else c *= 1.0 - 0.3 * dark;
    c = mix(c, c * 0.82, field * fade * (1.0 - on));
    // Edges that turn towards the sun, or the sky, are brighter.
    float top = clamp((dSun - d) * 10.0, -1.0, 1.0);
    vec3 dressed = mix(trim, base, block * 0.35) * (0.93 + 0.12 * fNoise(p * 2.3 + seed * 20.0) + 0.1 * top);
    c = mix(c, dressed, on);
    fSun = mix(fSun, 1.0, on); fRelief = mix(fRelief, 1.0, on);
    fTilt *= 1.0 - 0.9 * on; fNook = mix(fNook, 1.0, on); fRound *= 1.0 - on;
  }
  // ---- a globe lamp beside the street door, and its light on the wall
  if (style >= 1 && style <= 4 && doorBay >= 0.0 && bays > 0.5 && blank == 0 && px1 < 0.6 && v < 4.5) {
    vec2 size = min(fDoorSize(style), vec2(bw * 0.46, g0 * 0.45));
    float out_ = size.x + (style == 2 ? 0.36 : style == 3 ? 0.27 : 0.33);
    vec2 at = vec2(u - (doorBay + 0.5) * bw - out_, v - min(2.1, size.y * 2.0 - 0.15));
    if (out_ + 0.1 < bw * 0.5 || style == 4) {
      float r = length(at), fade = 1.0 - smoothstep(0.2, 0.6, px1), globe = fCov(r - 0.085, px1) * fade;
      c = mix(c, vec3(0.05), fCov(fBox(at - vec2(0.0, 0.11), vec2(0.045, 0.035)), px1) * fade);
      c = mix(c, vec3(0.62, 0.6, 0.55) * (0.75 + 0.25 * smoothstep(-0.08, 0.08, at.y)), globe);
      float pool = max(0.0, 1.0 - r / 2.4);
      fGlow = mix(fGlow + c * vec3(1.0, 0.62, 0.3) * uNight * pool * pool * pool * 1.7 * fade, vec3(1.0, 0.72, 0.4) * 1.2, globe * uNight);
    }
  }
  // ---- rainwater pipe down one corner, in sheet metal, with a bracket every other metre
  if (style >= 1 && style <= 4 && u < 0.8 && L > 9.0 && near > 0.0 && v > 0.15 - below && v < H - 0.1) {
    float a = (u - 0.24) / 0.055, r0 = 0.055;
    float body = fCov(abs(u - 0.24) - r0, px.x) * near;
    // Leaking joints and splashes at the foot have left the wall beside it dark.
    float leak = fNoise(vec2(u * 9.0, v * 0.35 + seed * 30.0)) * (1.0 - fract(v / 2.0) * 0.6);
    c *= 1.0 - near * (0.85 * leak * (1.0 - smoothstep(0.08, 0.42, abs(u - 0.27))) + 0.2 * (1.0 - smoothstep(0.2, 1.1, length(vec2(u - 0.3, v + below)))));
    float shade = fCov(abs(u + toSun.x * 0.1 - 0.24) - r0, px.x + 0.01) * near * (1.0 - body);
    if (sunny) fSun *= 1.0 - 0.85 * shade; else c *= 1.0 - 0.2 * shade;
    vec3 tin = mix(vec3(0.3, 0.31, 0.31), base * 0.85, step(0.5, fract(seed * 17.0))) * (1.0 - 0.35 * fLine(v, 2.0, 0.05, px.y));
    float bend = clamp(a, -1.0, 1.0);
    c = mix(c, tin * (0.72 + 0.4 * sqrt(max(0.0, 1.0 - bend * bend))), body);
    if (sunny) fSun = mix(fSun, clamp(bend * toSun.x + sqrt(max(0.0, 1.0 - bend * bend)), 0.0, 2.0), body);
  }
  // ---- no corner is razor-sharp: render is rounded by a few centimetres, boards and bricks by one, and knocks take off more
  if (near > 0.0 && flags > 255) {
    float toFirst = (flags & 256) != 0 ? u : 1e3, toLast = (flags & 512) != 0 ? L - u : 1e3, edge = min(toFirst, toLast);
    if (edge < 0.3) {
      float knock = fNoise(vec2(v * 5.0, seed * 80.0 + step(toLast, toFirst) * 7.0));
      float radius = (brick || style == 1 || style == 4 || style == 5 ? 0.014 : 0.032) * (0.6 + 0.8 * knock) + 0.03 * smoothstep(0.78, 0.95, knock);
      float wide = max(radius, px.x), bend = clamp(1.0 - edge / wide, 0.0, 1.0) * near * (radius / wide);
      fRound += right * (toFirst < toLast ? -bend : bend);
      c *= 1.0 + 0.1 * bend - 0.1 * near * knock * (1.0 - smoothstep(0.0, 0.3, edge)) * (1.0 - bend);
    }
  }
  fSun *= mix(fRelief, 1.0, opening);
  fTilt *= 1.0 - opening; fNook = mix(fNook, 1.0, opening);
  // Grime and bounce-light falloff towards the pavement.
  return c * mix(0.8, 1.0, smoothstep(0.0, 3.5, v + below));
}
`;
