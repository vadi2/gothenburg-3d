// Lamps that hang on wires between the houses, as most of the older streets have them. The map says where a lamp is, not that it
// hangs: one over the middle of a street between houses does (overStreet), and furniture.js puts no post there. Where a built-up
// street has no mapped lamp nearby and a house on both sides to hold a wire, one is hung over the middle too.
// Wide streets with trams have no such wires; there the lamps sit on the poles that hold the tram wires.
// Placed in slices after `ready`, once furniture.js knows where the mapped lamps are and catenary.js where its poles are.
import { farTracks } from './trams/beyond.js';
import { flatToXZArray } from '../core/geo.js';
import { Grid } from '../core/spatial.js';
import { isHighway, isRamp, roadWidth } from '../core/road-width.js';
import { model, cyl, box, domeGeo } from './street-models.js';
import { wireMaterial } from './catenary.js';
import { onBikeWay } from '../core/bike-ways.js';

const STREETS = new Set(['pedestrian', 'living_street', 'residential', 'unclassified', 'tertiary', 'secondary']);
const KERB = new Set(['primary', 'secondary', 'tertiary', 'unclassified', 'pedestrian', 'residential', 'living_street']);
const APART = 26, STEP = 6;       // m between lamps, m between the places tried
const SIDE = 22, SPAN = 34;       // m from the street's centreline to a house, longest wire
const WALL = 8;                   // m; lower houses cannot hold a wire
const HOOK = 7.7, LIGHT = 6.7;    // m above the street: end of the wire, and the light (tram wires hang at 5.5)
const LONGEST = 40, LOW_WALL = 6; // m: the longest wire that holds a mapped lamp, the lowest house for it
const LOWEST = 4.6, OVER = 4.5;   // m above the ground: the light, and the wire between it and the walls
const MIDDLE = 1.6;               // m from the middle of a street within which a mapped lamp hangs over it
const TURNS = [0, 0.35, -0.35, 0.7, -0.7]; // rad: across the street, or slanting where a side street opens
const EAVES = 1;                  // m below the height of a house at which its wire ends: pitched roofs begin up to 0.9 m lower
/** Streets whose photos show flat dark dishes; in the others they show white domes (docs/reference/street-furniture-and-lamps.md). */
const DISHES = new Set(['Haga Nygata', 'Linnégatan', 'Fabriksgatan', 'Första Långgatan', 'Andra Långgatan', 'Tredje Långgatan', 'Fjärde Långgatan']);
export const ARM = 1.7;           // m from a tram pole to its lamp
const HEAD = 6.95;                // m above the ground, that lamp
const BESIDE = 13;                // m from a tram pole to the middle of the street it lights
const TILE = 300, WIRE_VIEW = 260, LAMP_VIEW = 420; // m

export default {
  name: 'hung-lamps',
  order: 46,
  async init(ctx) {
    const { segments } = await ctx.load('roads'), tracks = await farTracks(ctx);
    const taken = new Grid(APART), queue = [
      { ready: () => ctx.lampHeads, lost: () => ctx.furniture?.done, run: () => hang(ctx, segments, taken) }, // lost: it broke, and won't come. What is waited for is there before the others say so
      { ready: () => ctx.posts.some((p) => p.kind === 'mast'), lost: () => ctx.catenary?.masts, run: () => onPoles(ctx, taken) }, // never, if the wires are switched off
      { ready: () => ctx.trees, lost: () => !ctx.treesComing, run: () => atKerbs(ctx, segments, tracks, taken) },
    ];
    // Bike racks wait for the lamps at the kerb, to keep clear of them: street-details.js. Without lamps, wires or trees these never come.
    const only = new URLSearchParams(location.search).get('only')?.split(',');
    const kerb = (ctx.kerbLamps = { done: !!only && !['furniture', 'catenary', 'trees'].every((name) => only.includes(name)) });
    let work = null;
    ctx.onUpdate(() => {
      while (!work && queue[0]?.lost?.() && !queue[0].ready()) queue.splice(0, ctx.lampHeads ? 1 : queue.length); // without lamps none of them
      if (!queue.length) { kerb.done = true; return; }
      if (!(work ||= queue[0].ready() && queue[0].run())) return;
      try {
        if (ctx.spare(() => work.next().done)) { work = null; queue.shift(); if (!queue.length) kerb.done = true; }
      } catch (err) {
        console.error('[feature hung-lamps]', err);
        queue.length = 0; kerb.done = true;
      }
    });
  },
};

const isLit = (taken, x, z) => {
  for (const p of taken.near(x, z, APART)) if ((p[0] - x) ** 2 + (p[1] - z) ** 2 < APART * APART) return true;
  return false;
};
/** Notes a place in a grid. */
export const take = (taken, x, z) => taken.insert([x, z], x, z, x, z);

/** Lamps are added at the end: whoever reads these lists keeps the numbers of those before. */
export function announce(ctx, lamps) {
  const old = ctx.lampHeads, heads = new Float32Array(old.length + lamps.length * 3), dirs = new Float32Array(heads.length / 3);
  heads.set(old); dirs.set(ctx.lampDirs);
  lamps.forEach((l, k) => { heads.set([l.x, l.y + l.up, l.z], old.length + 3 * k); dirs[old.length / 3 + k] = l.rot; });
  ctx.lampDirs = dirs; ctx.lampHeads = heads;
}

const hasWires = (road) => STREETS.has(road.cls) && !road.bridge && road.level === 0;
/** The lamp and its wire for a mapped lamp over the middle of a street between houses; null for one that stands on a post. */
export function overStreet(ctx, x, z) {
  const road = ctx.nearestRoad(x, z, 3, hasWires);
  if (!road || road.dist > road.seg.width / 2 - 0.8 || ctx.blockedAt(x, z) || ctx.roofAt(x, z)) return null;
  for (const turn of TURNS) {
    const nx = Math.cos(road.dir + turn), nz = -Math.sin(road.dir + turn);
    const a = wall(ctx, x, z, nx, nz, LOW_WALL, LONGEST), b = a && wall(ctx, x, z, -nx, -nz, LOW_WALL, LONGEST);
    if (!b || a.far + b.far > LONGEST) continue;
    if (road.dist > MIDDLE && Math.abs(a.far - b.far) > 2 * MIDDLE) return null; // on the pavement of a narrow street
    const lamp = strung(ctx, x, z, nx, nz, a, b, road.seg.way.n);
    if (lamp) return lamp;
  }
  return null;
}

/** On tram poles beside a street that is still dark, on an arm towards the middle of it. */
function* onPoles(ctx, taken) {
  const lamps = [], street = (road) => (STREETS.has(road.cls) || road.cls === 'primary') && !road.bridge && road.level >= 0;
  let tries = 0;
  for (const { x, z } of ctx.posts.find((p) => p.kind === 'mast').items) {
    if (++tries % 40 === 0) yield;
    if (isLit(taken, x, z) || ctx.bridges?.trackAt?.('tram', x, z, 3.5) != null) continue;
    const road = ctx.nearestRoad(x, z, BESIDE, street);
    if (!road) continue;
    const dx = road.x - x, dz = road.z - z, d = Math.hypot(dx, dz) || 1, lx = x + (dx / d) * ARM, lz = z + (dz / d) * ARM;
    if (ctx.blockedAt(lx, lz)?.kind === 'building') continue;
    lamps.push({ x: lx, z: lz, y: ctx.heightAt(x, z), rot: Math.atan2(dx, dz) });
    take(taken, lx, lz);
  }
  yield* mount(ctx, lamps, 'pole-lamps', armGeo(ctx.THREE));
  ctx.stats.poleLamps = lamps.length;
}

function* mount(ctx, lamps, name, geo) {
  if (!lamps.length) return;
  const { THREE } = ctx, group = new THREE.Group(), paint = new THREE.MeshLambertMaterial({ vertexColors: true }), o = new THREE.Object3D();
  group.name = name;
  for (const list of byTile(lamps)) {
    yield;
    const mesh = new THREE.InstancedMesh(geo, paint, list.length);
    list.forEach((l, i) => { o.position.set(l.x, l.y + HEAD, l.z); o.rotation.y = l.rot; o.updateMatrix(); mesh.setMatrixAt(i, o.matrix); });
    mesh.computeBoundingSphere();
    mesh.matrixAutoUpdate = false; mesh.userData.maxDist = LAMP_VIEW;
    group.add(mesh);
  }
  ctx.prepare(group, true);
  ctx.scene.add(group);
  announce(ctx, lamps.map((l) => ({ ...l, up: HEAD })));
}

/** Lamps on arms of tram poles, for tram-stop-lights.js. lamps: { x, z, y, rot }: where the light hangs, the height of the ground at its pole, and which way the arm points. */
export const armLamps = (ctx, lamps, name) => mount(ctx, lamps, name, armGeo(ctx.THREE));

const POST = [[0, 0, 0, 0, 0.1]];
/** The same on posts of their own, at px, pz. */
export function* postLamps(ctx, lamps, name) {
  yield* mount(ctx, lamps, name, armGeo(ctx.THREE, true));
  if (lamps.length) ctx.posts.push({ kind: 'lamp', items: lamps.map((l) => ({ x: l.px, z: l.pz, rot: l.rot })), parts: POST });
}

/** On posts of their own at the kerb of a street that is still dark: the open data has lost its lamps. */
function* atKerbs(ctx, segments, tracks, taken) {
  const rails = new Grid(8), lamps = [];
  let tries = 0;
  for (const s of [...segments.filter((s) => s.t === 'rail' && !s.tu), ...tracks]) {
    const p = flatToXZArray(s.p);
    for (let i = 0; i + 3 < p.length; i += 2) {
      const n = Math.ceil(Math.hypot(p[i + 2] - p[i], p[i + 3] - p[i + 1]) / 2) || 1;
      for (let k = 0; k <= n; k++) take(rails, p[i] + (p[i + 2] - p[i]) * k / n, p[i + 1] + (p[i + 3] - p[i + 1]) * k / n);
    }
    if (++tries % 40 === 0) yield;
  }
  const trunks = new Grid(8);
  for (const t of ctx.trees.list) { take(trunks, t.x, t.z); if (++tries % 2000 === 0) yield; }
  const close = (grid, x, z, r) => { for (const p of grid.near(x, z, r)) if ((p[0] - x) ** 2 + (p[1] - z) ** 2 < r * r) return true; return false; };
  const room = ctx.furniture?.room; // hire bikes, lamps, benches and mapped masts
  const ridden = (road) => road.cls !== 'footway' && road.cls !== 'path' && road.cls !== 'pedestrian';
  const free = (x, z) => {
    if (ctx.blockedAt(x, z) || close(rails, x, z, 2.5) || close(trunks, x, z, 1.2) || !(room?.fits({ x, z }, POST, ctx.furniture.placed) ?? true) || onBikeWay(ctx, x, z)) return false;
    let clear = true;
    ctx.nearestRoad(x, z, 12, (road) => { if (ridden(road)) clear &&= within(road, x, z) > road.width / 2 + (isHighway(road.way) || isRamp(road.way) ? 1 : 0.5); return false; }); // only looks; beside a highway stands its guard rail
    return clear;
  };
  for (const s of segments) {
    if (s.t !== 'road' || !KERB.has(s.c) || s.tu || s.br || s.lv) continue;
    const p = flatToXZArray(s.p), side = roadWidth(s) / 2 + (isHighway(s) ? 1.1 : 0.9); // as far as free() asks
    let next = STEP / 2;
    for (let i = 0; i + 3 < p.length; i += 2) {
      const len = Math.hypot(p[i + 2] - p[i], p[i + 3] - p[i + 1]);
      const ux = (p[i + 2] - p[i]) / (len || 1), uz = (p[i + 3] - p[i + 1]) / (len || 1);
      for (; next < len; next += STEP) {
        if (++tries % 40 === 0) yield;
        const x = p[i] + ux * next, z = p[i + 1] + uz * next;
        if (isLit(taken, x, z) || ctx.roofAt(x, z)) continue;
        for (const k of [side, -side, side + 2.5, -side - 2.5]) {
          const px = x - uz * k, pz = z + ux * k, rot = Math.atan2(uz * k, -ux * k);
          if (!free(px, pz)) continue;
          const lx = px + Math.sin(rot) * ARM, lz = pz + Math.cos(rot) * ARM;
          lamps.push({ x: lx, z: lz, y: ctx.heightAt(px, pz), rot, px, pz });
          take(taken, lx, lz);
          break;
        }
      }
      next -= len;
    }
  }
  yield* postLamps(ctx, lamps, 'kerb-lamps');
  ctx.stats.kerbLamps = lamps.length;
}

/** Distance from x,z to the centreline of a road. */
function within({ xz }, x, z) {
  let best = Infinity;
  for (let i = 0; i + 3 < xz.length; i += 2) {
    const dx = xz[i + 2] - xz[i], dz = xz[i + 3] - xz[i + 1];
    const t = Math.min(1, Math.max(0, ((x - xz[i]) * dx + (z - xz[i + 1]) * dz) / (dx * dx + dz * dz || 1)));
    best = Math.min(best, Math.hypot(xz[i] + t * dx - x, xz[i + 1] + t * dz - z));
  }
  return best;
}

function byTile(lamps) {
  const tiles = new Map();
  for (const l of lamps) {
    const k = `${Math.floor(l.x / TILE)},${Math.floor(l.z / TILE)}`;
    if (!tiles.has(k)) tiles.set(k, []);
    tiles.get(k).push(l);
  }
  return tiles.values();
}

function* hang(ctx, segments, taken) {
  const mapped = ctx.lampHeads, lamps = [...(ctx.furniture?.hung ?? [])];
  for (const l of lamps) take(taken, l.x, l.z);
  for (let i = 0; i < mapped.length; i += 3) {
    take(taken, mapped[i], mapped[i + 2]);
    if (i % 9000 === 8997) yield;
  }
  const lit = (x, z) => isLit(taken, x, z);
  let tries = 0;
  for (const s of segments) {
    if (s.t !== 'road' || !STREETS.has(s.c) || s.tu || s.br || s.lv) continue;
    const p = flatToXZArray(s.p);
    let next = STEP / 2; // distance to the next place to try, counted on across bends
    for (let i = 0; i + 3 < p.length; i += 2) {
      const len = Math.hypot(p[i + 2] - p[i], p[i + 3] - p[i + 1]);
      const ux = (p[i + 2] - p[i]) / (len || 1), uz = (p[i + 3] - p[i + 1]) / (len || 1);
      for (; next < len; next += STEP) {
        if (++tries % 40 === 0) yield;
        const x = p[i] + ux * next, z = p[i + 1] + uz * next;
        if (lit(x, z) || ctx.roofAt(x, z)) continue; // under a roof there are other lamps
        const lamp = between(ctx, x, z, -uz, ux, s.n);
        if (!lamp || lit(lamp.x, lamp.z)) continue;
        lamps.push(lamp);
        take(taken, lamp.x, lamp.z);
      }
      next -= len;
    }
  }
  yield* draw(ctx, lamps);
  announce(ctx, lamps);
  ctx.stats.hungLamps = lamps.length;
  ctx.stats.hungAsMapped = ctx.furniture?.hung?.length ?? 0;
}

/** A lamp halfway between the houses on either side of x,z, looking along the unit vector n; null without them. */
function between(ctx, x, z, nx, nz, name) {
  if (ctx.blockedAt(x, z)) return null;
  const a = wall(ctx, x, z, nx, nz);
  const b = a && wall(ctx, x, z, -nx, -nz);
  if (!b || a.far + b.far > SPAN) return null;
  const m = (a.far - b.far) / 2, far = (a.far + b.far) / 2;
  return strung(ctx, x + nx * m, z + nz * m, nx, nz, { ...a, far }, { ...b, far }, name);
}

/** A lamp at x,z on a wire between the walls a (towards the unit vector n) and b, below their eaves and high above a sloping street; null if that can't be. */
function strung(ctx, x, z, nx, nz, a, b, name) {
  const y = ctx.heightAt(x, z), ends = [];
  for (const [far, top] of [[-b.far, b.top], [a.far, a.top]]) {
    const high = Math.min(y + HOOK, top - EAVES);
    if (high < ctx.heightAt(x + nx * far, z + nz * far) + OVER) return null;
    ends.push({ far, high });
  }
  const [{ far: f0, high: h0 }, { far: f1, high: h1 }] = ends;
  const sag = Math.min(HOOK - LIGHT, 0.45 + 0.025 * (f1 - f0)), up = Math.min(LIGHT, h0 + ((h1 - h0) * -f0) / (f1 - f0) - y - sag); // sag: a short wire hangs less deep
  if (up < LOWEST) return null;
  for (const { far, high } of ends) if ((y + up + high) / 2 < ctx.heightAt(x + (nx * far) / 2, z + (nz * far) / 2) + OVER) return null;
  return { x, z, y, nx, nz, ends, up, rot: Math.atan2(nx, nz), dish: DISHES.has(name) };
}

/** The first house: how far it is and how high above the sea its eaves are, in metres; null if there is none or it is lower than `least`. */
function wall(ctx, x, z, nx, nz, least = WALL, reach = SIDE) {
  const house = (d) => { const c = ctx.blockedAt(x + nx * d, z + nz * d); return c?.kind === 'building' ? c : null; };
  for (let d = 1.5; d <= reach; d += 1.5) {
    const c = house(d);
    if (!c) continue;
    if (!(c.data?.h >= least * 10) || c.data.mh) return null;
    let lo = d - 1.5, hi = d;
    for (let k = 0; k < 5; k++) { const m = (lo + hi) / 2; if (house(m) === c) hi = m; else lo = m; }
    return { far: hi, top: eavesOf(ctx, c.data) };
  }
  return null;
}

/** On a slope the ground floor lies above the lowest corner, by 2 m or more: buildings/extrude.js. */
function eavesOf(ctx, b) {
  let low = Infinity, high = -Infinity;
  for (let i = 0; i < b.r[0].length; i += 2) { const y = ctx.heightAt(b.r[0][i] / 10, -b.r[0][i + 1] / 10); low = Math.min(low, y); high = Math.max(high, y); }
  return low + Math.min(high - low, 2) + b.h / 10;
}

function* draw(ctx, lamps) {
  const { THREE } = ctx, group = new THREE.Group();
  group.name = 'hung-lamps';
  const wire = wireMaterial(ctx), paint = new THREE.MeshLambertMaterial({ vertexColors: true });
  const dish = shadeGeo(THREE), dome = domeGeo(THREE), o = new THREE.Object3D();
  const add = (mesh, reach) => { mesh.matrixAutoUpdate = false; mesh.userData.maxDist = reach; group.add(mesh); };
  for (const list of byTile(lamps)) {
    yield;
    const ends = [], box = new THREE.Box3();
    for (const geo of [dish, dome]) {
      const some = list.filter((l) => l.dish === (geo === dish));
      if (!some.length) continue;
      const shades = new THREE.InstancedMesh(geo, paint, some.length);
      some.forEach((l, i) => { o.position.set(l.x, l.y + l.up, l.z); o.updateMatrix(); shades.setMatrixAt(i, o.matrix); });
      shades.computeBoundingSphere();
      add(shades, LAMP_VIEW);
    }
    for (const l of list) for (const { far, high } of l.ends) {
      const end = [l.x + l.nx * far, high, l.z + l.nz * far];
      ends.push(l.x, l.y + l.up + 0.42, l.z, ...end, 0.012);
      box.expandByPoint(o.position.set(...end));
    }
    const g = new THREE.InstancedBufferGeometry(), buf = new THREE.InstancedInterleavedBuffer(new Float32Array(ends), 7);
    g.setAttribute('position', wire.quad); g.setIndex([0, 1, 2, 2, 1, 3]);
    g.setAttribute('wireA', new THREE.InterleavedBufferAttribute(buf, 3, 0));
    g.setAttribute('wireB', new THREE.InterleavedBufferAttribute(buf, 3, 3));
    g.setAttribute('wireR', new THREE.InterleavedBufferAttribute(buf, 1, 6));
    g.instanceCount = ends.length / 7;
    g.boundingSphere = box.getBoundingSphere(new THREE.Sphere());
    g.boundingSphere.radius += 1;
    add(new THREE.Mesh(g, wire.material), WIRE_VIEW);
  }
  ctx.prepare(group, true);
  ctx.scene.add(group);
  ctx.onUpdate(wire.update);
}

/** A wide, shallow shade with the light under it, origin at the light. */
function shadeGeo(T) {
  return model(T, [
    [cyl(T, 0.05, 0.08, 0.2, 6, 0, 0.34, 0), '#2c3431'],
    [cyl(T, 0.09, 0.3, 0.2, 10, 0, 0.15, 0), '#3d4643'],
    [cyl(T, 0.24, 0.15, 0.09, 8, 0, 0, 0), '#f3ead2'],
  ]);
}

/** A flat lamp at the end of an arm from the pole behind it (+z is over the street), origin at the light. `post`: with a pole of its own. */
function armGeo(T, post = false) {
  const arm = new T.CylinderGeometry(0.03, 0.04, ARM, 6).rotateX(Math.PI / 2).translate(0, 0.16, -ARM / 2);
  return model(T, [
    [arm, '#59645f'],
    [box(T, 0.24, 0.1, 0.62, 0, 0.1, 0.05), '#3d4643'],
    [box(T, 0.18, 0.04, 0.44, 0, 0.03, 0.05), '#f3ead2'],
    ...(post ? [
      [cyl(T, 0.05, 0.08, HEAD + 0.6, 8, 0, 0.2 - (HEAD + 0.6) / 2, -ARM), '#59645f'], // ends below ground, for slopes
      [cyl(T, 0.11, 0.11, 1.4, 8, 0, 0.3 - HEAD, -ARM), '#3b4441'],
    ] : []),
  ]);
}
