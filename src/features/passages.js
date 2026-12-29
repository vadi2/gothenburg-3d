// Gateways: streets that run through buildings (portals, arcades, Nordstan's indoor streets) and courtyards.
//
// findPassages() works out where each street is inside a footprint. buildings.js cuts the walls open there,
// this feature draws the inside of the passage and lets the bike through. Courtyards are open ground.
import { flatToXZArray, pointInRing, distSqToSegment } from '../core/geo.js';
import { Grid } from '../core/spatial.js';
import { isOldHouse } from '../buildings/classify.js';
import { interiorMaterial, floorMaterial, PHOTOS } from '../core/passage-look.js';
import { findPassages, outlineKey, solidAt, unflatten, unpackPassages } from '../core/passage-search.js';
import { inflate } from '../core/unpack.js';

const only = new URLSearchParams(location.search).get('only')?.split(',');
const worker = typeof document === 'undefined'; // worker-buildings.js only wants wallOpenings
const early = worker || only && !only.includes('buildings') && !only.includes('passages') ? null : download();
early?.catch(() => {}); // reported by load

/** The search takes ~140 ms, so `npm run build` does it (vite.config.js) and the page downloads the answer. */
async function download() {
  if (import.meta.env.DEV) throw new Error('not built');
  const r = await fetch(`${import.meta.env.BASE_URL}data/passages.bin`);
  if (!r.ok) throw new Error(`data/passages.bin: ${r.status}`);
  return unpackPassages(await inflate(await r.arrayBuffer()));
}

let cached = null;
/** Memoised for the page: {byBuilding: Map(b -> {pieces, runs})}. */
export function loadPassages(ctx) { return (cached ??= load(ctx)); }

async function load(ctx) {
  const { buildings } = await ctx.load('buildings');
  const t = performance.now();
  let result;
  try {
    result = { byBuilding: match(buildings, await early) };
  } catch (err) {
    if (!import.meta.env.DEV) console.warn(`passages: ${err.message}; searching for them now`);
    result = findPassages(buildings, (await ctx.load('roads')).segments);
  }
  ctx.stats.passageMs = Math.round(performance.now() - t); // waiting for the download included
  return result;
}

/** Landmarks have taken buildings out of the list since, so the built answers are matched by outline, not by index. */
function match(buildings, found) {
  const { keys } = found, at = new Map(), owner = new Array(keys.length);
  keys.forEach((key, i) => { const l = at.get(key); if (l) l.push(i); else at.set(key, [i]); });
  for (const b of buildings) { const l = at.get(outlineKey(b)); if (l?.length) owner[l.shift()] = b; }
  const byBuilding = new Map();
  unflatten(found, (i, e) => { if (owner[i]) byBuilding.set(owner[i], e); });
  return byBuilding;
}

function nearRun(x, z, run, r = run.r) {
  const p = run.p;
  for (let i = 0; i + 3 < p.length; i += 2) if (distSqToSegment(x, z, p[i], p[i + 1], p[i + 2], p[i + 3]) < r * r) return true;
  return false;
}

/** Openings in the wall (ax,az)-(bx,bz): sorted, disjoint [s0, s1, height] with s in 0..1. */
export function wallOpenings(runs, ax, az, bx, bz) {
  const L = Math.hypot(bx - ax, bz - az), out = [];
  if (!runs || L < 0.3) return out;
  for (const run of runs) {
    // The strip is convex around each straight piece, so a coarse walk plus the ends is enough.
    const n = Math.max(2, Math.ceil(L / 0.25));
    let from = -1;
    for (let i = 0; i <= n + 1; i++) {
      const s = i / n, hit = i <= n && nearRun(ax + (bx - ax) * s, az + (bz - az) * s, run, run.r - 0.1);
      if (hit && from < 0) from = s;
      else if (!hit && from >= 0) { if ((s - from) * L > 0.6) out.push([from, Math.min(1, (i - 1) / n), run.h]); from = -1; }
    }
  }
  out.sort((a, b) => a[0] - b[0]);
  const merged = [];
  for (const o of out) {
    const l = merged[merged.length - 1];
    if (l && o[0] <= l[1]) { l[1] = Math.max(l[1], o[1]); l[2] = Math.max(l[2], o[2]); } else merged.push(o);
  }
  return merged;
}

export default {
  name: 'passages',
  order: 21, // after the streets
  async init(ctx) {
    const { byBuilding } = await loadPassages(ctx);
    // A landmark that stands in for a house has no gateway unless one was cut out of it (landmarks/gateways.js); Nordstan's model has its own.
    const standing = new Set((await ctx.load('buildings')).buildings);
    for (const b of byBuilding.keys()) if ((!standing.has(b) || b.modelled && b.n !== 'Nordstan') && !b.carved) byBuilding.delete(b);
    const holes = new Map();
    ctx.addPassRule((x, z, c) => {
      if (c.kind !== 'building' || !c.data) return false;
      const b = c.data;
      if (b.mh) return true; // it hangs over the ground
      if (b.r.length > 1) {
        let hs = holes.get(b);
        if (!hs) holes.set(b, (hs = b.r.slice(1).map(flatToXZArray)));
        for (const h of hs) if (pointInRing(x, z, h)) return true;
      }
      const e = byBuilding.get(b);
      if (!e) return false;
      const q = e.pieces;
      for (let i = 0; i < q.length; i += 5) if (distSqToSegment(x, z, q[i], q[i + 1], q[i + 2], q[i + 3]) < q[i + 4]) return true;
      return false;
    });

    // Nordstan's streets are far wider than these runs, and lit: nordstan-inside.js draws them, and knows their roof.
    const drawn = new Map([...byBuilding].filter(([b]) => b.n !== 'Nordstan'));
    ctx.passages = { byBuilding };
    // The ground may rise under a house, its roof does not: the ceilings wait for the extruder, which works out how high they may reach.
    let tops = new Map();
    const limitOf = (b) => tops.get(b) ?? Infinity; // landmarks have heights of their own
    const draw = () => {
      tops = ctx.buildings?.gateTops ?? tops;
      ctx.scene.add(ctx.passages.mesh = buildInteriors(ctx, drawn, limitOf));
    };
    if (ctx.buildings) ctx.background('passages', ctx.buildings.ready.then(draw)); else draw();

    // The camera keeps below the ceilings, and landings keep out of the houses above.
    const roofs = new Grid(20);
    for (const [b, { runs }] of drawn) for (const { p, r, h } of runs) for (let i = 0; i + 3 < p.length; i += 2) {
      const [ax, az, bx, bz] = [p[i], p[i + 1], p[i + 2], p[i + 3]];
      roofs.insert({ b, ax, az, bx, bz, r2: r * r, h: passageHeight(h, b.h / 10), top: b.h / 10 },
        Math.min(ax, bx) - r, Math.min(az, bz) - r, Math.max(ax, bx) + r, Math.max(az, bz) + r);
    }
    const hanging = [...standing].filter((b) => b.mh).map((b) => ({ b, ring: flatToXZArray(b.r[0]) }));
    ctx.addRoof((x, z) => {
      for (const q of roofs.at(x, z)) if (distSqToSegment(x, z, q.ax, q.az, q.bx, q.bz) < q.r2) {
        const y = ctx.heightAt(x, z);
        return { under: Math.min(y + q.h, limitOf(q.b)), top: y + q.top };
      }
      for (const h of hanging) if (pointInRing(x, z, h.ring)) {
        h.floor ??= h.b.mh / 10 + Math.max(...h.b.r[0].flatMap((_, i, r) => (i % 2 ? [] : [ctx.heightAt(r[i] / 10, -r[i + 1] / 10)]))); // as in extrude.js, over the highest corner
        return { under: h.floor, top: h.floor + (h.b.h - h.b.mh) / 10 };
      }
      return null;
    });
  },
};

const LAMP_EVERY = 7; // m between the ceiling lamps, as in passage-look.js
const HEADROOM = 2; // m, a lower ceiling than this is left without lamps
const FLOOR_Y = 0.2; // clears the streets, see ROAD_Y in roads.js
const UP = [0, 1, 0], DOWN = [0, -1, 0];
const CEILING = 1, SIDE = 2, GLASS = 3, IRON = 4; // what a vertex belongs to, see `bits` in the shaders

/**
 * Side walls, ceiling (not above `limitOf` the house) and lamps of every passage, facing inwards, and a thin layer over the floor that carries its shade
 * and the light of the lamps. The shaders draw the materials from two attributes:
 *   aAt  = m along the passage, and m above the floor (walls) or from the middle (ceiling, floor)
 *   aRun = length, height, half width (cm), bits (kind, 8: open at the start, 16: at the end, 32: modern, 64: left side, seed * 128)
 */
function buildInteriors(ctx, byBuilding, limitOf) {
  const { THREE } = ctx, inside = new Quads(1 << 16), floor = new Quads(1 << 14);
  let count = 0;
  const lamps = []; // x, y, z of each, just under its bowl
  for (const [b, { runs }] of byBuilding) {
    const rings = b.r.map(flatToXZArray);
    const openAir = (x, z) => !solidAt(x, z, rings) && !ctx.blockedAt(x, z); // beside this house, and not in the next one (its own gateways count as open)
    const modern = !isOldHouse(b), limit = limitOf(b);
    for (const run of runs) {
      count++;
      const pts = resample(run.p, 2), m = pts.length;
      const h = passageHeight(run.h, b.h / 10), r = run.r;
      const room = (y) => Math.max(-0.3, Math.min(h, limit - y)); // from the ground at height y to the ceiling
      let length = 0;
      const at = pts.map(([x, z], i) => {
        const a = pts[Math.max(0, i - 1)], c = pts[Math.min(m - 1, i + 1)];
        const l = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1;
        if (i) length += Math.hypot(x - pts[i - 1][0], z - pts[i - 1][1]);
        return { x, z, y: ctx.heightAt(x, z), nx: -(c[1] - a[1]) / l, nz: (c[0] - a[0]) / l, u: length };
      });
      const seed = Math.abs(Math.round(run.p[0] * 7 + run.p[1] * 13)) % 256;
      const bits = (run.open0 ? 8 : 0) + (run.open1 ? 16 : 0) + (modern ? 32 : 0) + seed * 128;
      const cm = [Math.min(65535, Math.round(length * 100)), Math.round(h * 100), Math.round(r * 100)];
      const others = runs.filter((q) => q !== run);
      // Side corners. Where a street meets the wall at an angle, one side starts later than the other.
      const ends = new Map();
      const opens = (i) => (i === 0 && run.open0 ? -1 : i === m - 1 && run.open1 ? 1 : 0);
      const edge = (i, s) => { // s: across the passage, 1 and -1 are its side walls
        const e = at[i], x = e.x + e.nx * r * s, z = e.z + e.nz * r * s, dir = opens(i);
        if (!dir) return [x, z, e.u];
        const k = i + ' ' + s;
        if (!ends.has(k)) {
          const w = toWall(x, z, e.nz * dir, -e.nx * dir, r * 2.5, rings);
          ends.set(k, [w[0], w[1], e.u + (w[0] - x) * e.nz - (w[1] - z) * e.nx]);
        }
        return ends.get(k);
      };
      // One straight piece of ceiling and floor would stick out of the house where the front has a corner within the gateway, or where the street runs half beside the house: strips there.
      const strips = Math.ceil(r / 0.15), STRIPS = Array.from({ length: strips + 1 }, (_, j) => 1 - 2 * j / strips);
      const middle = (i, s) => { const a = edge(i, s), c = edge(i + 1, s); return [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2]; };
      const bent = (i) => {
        if (!opens(i)) return false;
        const [ax, az] = edge(i, 1), [bx, bz] = edge(i, -1);
        return STRIPS.some((s) => { const [x, z] = edge(i, s), t = (1 - s) / 2; return Math.hypot(ax + (bx - ax) * t - x, az + (bz - az) * t - z) > 0.15; });
      };
      // The two corners of a strip at i. Where the front jumps between them both keep to the nearer one, or a thin blade of ceiling would lie along the wall.
      const pair = (i, s, t) => {
        const a = edge(i, s), c = edge(i, t), dir = opens(i), more = (a[2] - c[2]) * dir;
        if (Math.abs(more) < 3 * r * (s - t)) return [a, c];
        const { nx, nz } = at[i], back = ([x, z, u], d) => [x - nz * d, z + nx * d, u - d];
        return more > 0 ? [back(a, a[2] - c[2]), c] : [a, back(c, c[2] - a[2])];
      };
      // What of a strip lies under the house: its corners there, and the places where its sides pass the wall.
      const roofed = (corners) => {
        const open = corners.map(([x, z]) => openAir(x, z));
        return corners.flatMap((c, k) => {
          const n = (k + 1) % corners.length, kept = open[k] ? [] : [c];
          if (open[k] === open[n]) return kept;
          let [under, out] = open[k] ? [corners[n], c] : [c, corners[n]];
          for (let step = 0; step < 10; step++) { const half = under.map((v, j) => (v + out[j]) / 2); if (openAir(half[0], half[1])) out = half; else under = half; }
          return [...kept, under];
        });
      };
      const beside = (i) => [0.9, -0.9].some((s) => openAir(...edge(i, s)) || openAir(...middle(i, s)) || openAir(...edge(i + 1, s)));
      const side = (x0, z0, y0, u0, x1, z1, y1, u1, n, k) => {
        const q = inside.quad(n, cm, bits + k);
        q(x0, y0 - 0.3, z0, u0, -0.3); q(x1, y1 - 0.3, z1, u1, -0.3); q(x1, y1 + room(y1), z1, u1, room(y1)); q(x0, y0 + room(y0), z0, u0, room(y0));
      };
      for (let i = 0; i < m - 1; i++) {
        const p = at[i], q = at[i + 1];
        if (!b.mh) for (const s of [1, -1]) { // a bridge over the street stands on no walls
          const [x0, z0, u0] = edge(i, s), [x1, z1, u1] = edge(i + 1, s);
          // No wall where another passage joins.
          if (others.some((o) => nearRun((x0 + x1) / 2, (z0 + z1) / 2, o, o.r - 0.05))) continue;
          if (openAir(...middle(i, s * 0.9))) continue; // nor where that side of the street is not under the house
          side(x0, z0, p.y, u0, x1, z1, q.y, u1, [-p.nx * s, 0, -p.nz * s], SIDE + (s > 0 ? 64 : 0));
        }
        const cut = bent(i) || bent(i + 1) || beside(i), cuts = cut ? STRIPS : [1, -1];
        for (let j = 0; j + 1 < cuts.length; j++) {
          const s = cuts[j], t = cuts[j + 1], [a0, b0] = pair(i, s, t), [a1, b1] = pair(i + 1, s, t);
          let c = [[...a0, p.y, r * s], [...a1, q.y, r * s], [...b1, q.y, r * t], [...b0, p.y, r * t]];
          if (cut) {
            c = roofed(c);
            if (c.length && openAir((c[0][0] + c[2][0]) / 2, (c[0][1] + c[2][1]) / 2)) continue; // across a notch in the front
          }
          for (let k = 1; k + 1 < c.length; k += 2) { // four corners at a time, a triangle has its last one twice
            const top = inside.quad(DOWN, cm, bits + CEILING), ground = floor.quad(UP, cm, bits);
            for (const [x, z, u, y, v] of [c[0], c[k], c[k + 1], c[k + 2] ?? c[k + 1]]) { top(x, y + room(y), z, u, v); ground(x, ctx.heightAt(x, z) + FLOOR_Y, z, u, v); }
          }
        }
      }
      // Streets that stop inside the building end at a wall.
      for (const [e, open, dir] of [[at[0], run.open0, 1], [at[m - 1], run.open1, -1]]) {
        if (open || others.some((o) => nearRun(e.x, e.z, o, o.r))) continue;
        side(e.x + e.nx * r, e.z + e.nz * r, e.y, e.u - r, e.x - e.nx * r, e.z - e.nz * r, e.y, e.u + r, [e.nz * dir, 0, -e.nx * dir], SIDE);
      }
      // The shader lights the walls from the same places: the middle of every n-th part of the length.
      const n = Math.max(1, Math.round(length / LAMP_EVERY));
      for (let k = 0, i = 0; k < n; k++) {
        const u = (k + 0.5) * length / n;
        while (i < m - 2 && at[i + 1].u < u) i++;
        const p = at[i], q = at[i + 1], t = Math.min(1, (u - p.u) / (q.u - p.u || 1));
        const y = p.y + (q.y - p.y) * t;
        if (room(y) < HEADROOM) continue;
        const x = p.x + (q.x - p.x) * t, z = p.z + (q.z - p.z) * t;
        lamp(inside, x, y + room(y), z, cm, bits);
        lamps.push(x, y + room(y) - 0.1, z);
      }
    }
  }
  const night = ctx.sky?.uniforms?.night ?? { value: 0 };
  const mesh = new THREE.Mesh(inside.geometry(THREE), interiorMaterial(THREE, night, ctx.quality === 'cinematic', ctx.materials.use(PHOTOS)));
  mesh.name = 'passages';
  mesh.receiveShadow = true; // the building around it keeps the sun out, except where it shines in through the gateway
  const ground = new THREE.Mesh(floor.geometry(THREE), floorMaterial(THREE, night));
  ground.name = 'passage-floors';
  ground.raycast = () => {};
  mesh.add(ground);
  ctx.stats.passages = count;
  ctx.stats.passageLamps = lamps.length / 3;
  ctx.ceilingLamps = [...ctx.ceilingLamps ?? [], ...lamps]; // for src/webgpu, whose light does not come from the shader above; always a new list
  ctx.stats.passageTriangles = (inside.n + floor.n) / 2;
  return mesh;
}

/** A round bulkhead lamp under the ceiling, an iron collar and an opal bowl, as [normal, kind, corners x, y, z]. */
const LAMP_FACES = (() => {
  const N = 8, faces = [];
  const face = (n, kind, corners) => faces.push([n, kind, corners.flatMap(([k, r, d]) => [Math.cos(k * 2 * Math.PI / N) * r, -d, Math.sin(k * 2 * Math.PI / N) * r])]);
  for (let k = 0; k < N; k++) {
    const c = (k + 0.5) * 2 * Math.PI / N, n = [Math.cos(c) * 0.7, -0.7, Math.sin(c) * 0.7];
    face(n, IRON, [[k, 0.21, 0], [k + 1, 0.21, 0], [k + 1, 0.18, 0.07], [k, 0.18, 0.07]]);
    face(n, GLASS, [[k, 0.18, 0.07], [k + 1, 0.18, 0.07], [k + 1, 0.1, 0.15], [k, 0.1, 0.15]]);
  }
  for (const f of [[0, 1, 2, 3], [0, 3, 4, 7], [4, 5, 6, 7]]) face(DOWN, GLASS, f.map((k) => [k, 0.1, 0.15]));
  return faces;
})();

function lamp(out, x, y, z, cm, bits) {
  for (const [n, kind, c] of LAMP_FACES) {
    const add = out.quad(n, cm, bits + kind);
    for (let i = 0; i < 12; i += 3) add(x + c[i], y + c[i + 1], z + c[i + 2], 0, 0);
  }
}

/** Growing buffers of quads. */
class Quads {
  constructor(n) { this.n = 0; this.size(n); }
  size(n) {
    const grow = (Type, k, old) => { const a = new Type(n * k); if (old) a.set(old); return a; };
    this.max = n;
    this.pos = grow(Float32Array, 3, this.pos); this.nrm = grow(Int8Array, 4, this.nrm);
    this.at = grow(Float32Array, 2, this.at); this.run = grow(Uint16Array, 4, this.run);
  }
  /** Returns the function that takes its four corners (x, y, z, along, across) one by one, in either direction around, before the next quad. */
  quad(normal, cm, bits) {
    if (this.n + 4 > this.max) this.size(this.max * 2);
    this.normal = normal; this.cm = cm; this.bits = bits;
    return this.corner;
  }
  // One function for all quads, writing number by number: a quarter of a million corners pass through here.
  corner = (x, y, z, u, v) => {
    const { pos, nrm, at, run, normal, cm } = this, i = this.n++, i3 = i * 3, i4 = i * 4;
    pos[i3] = x; pos[i3 + 1] = y; pos[i3 + 2] = z;
    at[i * 2] = u; at[i * 2 + 1] = v;
    for (let k = 0; k < 3; k++) { nrm[i4 + k] = Math.round(normal[k] * 127); run[i4 + k] = cm[k]; }
    run[i4 + 3] = this.bits;
  };
  geometry(THREE) {
    const { n, pos: p, nrm } = this, index = new Uint32Array(n * 1.5);
    for (let q = 0, o = 0; q < n; q += 4, o += 6) {
      // Wind it so that it is seen from the side its normal points to. The diagonals see every quad, narrow ends included.
      const a = q * 3, ux = p[a + 6] - p[a], uy = p[a + 7] - p[a + 1], uz = p[a + 8] - p[a + 2];
      const vx = p[a + 9] - p[a + 3], vy = p[a + 10] - p[a + 4], vz = p[a + 11] - p[a + 5];
      const f = (uy * vz - uz * vy) * nrm[q * 4] + (uz * vx - ux * vz) * nrm[q * 4 + 1] + (ux * vy - uy * vx) * nrm[q * 4 + 2];
      const s = f > 0 ? 0 : 1;
      index[o] = index[o + 3] = q;
      index[o + 1 + s] = q + 1; index[o + 2 - s] = q + 2; index[o + 4 + s] = q + 2; index[o + 5 - s] = q + 3;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(p.slice(0, n * 3), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(nrm.slice(0, n * 4), 4, true));
    g.setAttribute('aAt', new THREE.BufferAttribute(this.at.slice(0, n * 2), 2));
    g.setAttribute('aRun', new THREE.BufferAttribute(this.run.slice(0, n * 4), 4));
    g.setIndex(new THREE.BufferAttribute(index, 1));
    this.pos = this.nrm = this.at = this.run = null; // the room to grow is not needed any more
    return g;
  }
}

/** Move (x, z) along (fx, fz), forwards if it is inside the building and backwards if outside, until it is on the wall. */
function toWall(x, z, fx, fz, max, rings) {
  const inside = solidAt(x, z, rings), d = inside ? 0.1 : -0.1;
  for (let t = d; Math.abs(t) <= max; t += d) {
    if (solidAt(x + fx * t, z + fz * t, rings) === inside) continue;
    // To under a centimetre, or sky shows between the front and the passage. The last point inside, so nothing sticks out of the facade.
    let [under, out] = inside ? [t - d, t] : [t, t - d];
    for (let step = 0; step < 4; step++) { const half = (under + out) / 2; if (solidAt(x + fx * half, z + fz * half, rings)) under = half; else out = half; }
    return [x + fx * under, z + fz * under];
  }
  return [x, z];
}

/** Height of the opening in a building of height h: always some wall left above it. */
export const passageHeight = (want, h) => Math.max(2.2, Math.min(want, h - 0.4));

export function resample(p, step) {
  const out = [[p[0], p[1]]];
  for (let i = 0; i + 3 < p.length; i += 2) {
    const L = Math.hypot(p[i + 2] - p[i], p[i + 3] - p[i + 1]), n = Math.max(1, Math.ceil(L / step));
    if (L < 0.01) continue;
    for (let k = 1; k <= n; k++) out.push([p[i] + (p[i + 2] - p[i]) * k / n, p[i + 1] + (p[i + 3] - p[i + 1]) * k / n]);
  }
  return out;
}
