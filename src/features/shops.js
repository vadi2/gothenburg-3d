// Shopfronts, name signs, awnings, hanging signs and pavement clutter on real building facades.
// Overture `places` say what kind of business sits where; names are invented (see shops/catalog.js).
import { flatToXZArray, hash01, pointInRing } from '../core/geo.js';
import { Grid } from '../core/spatial.js';
import { TYPES, SHOPPING_STREETS, typeFor } from './shops/catalog.js';
import { buildAtlas, looksOf, SIGN_ASPECT, STRIPES } from './shops/atlas.js';

const TILE = 200;          // metres; one mesh per tile
const DETAIL = 240;        // metres; beyond this only windows, signs and awnings are drawn, without shadows
const VISIBLE = 500;       // metres; tiles further than this from the camera are hidden
const REACH = 32;          // how far a place may be from its facade
const FRONTAGE = 20;       // how far from its centre line a shopping street gets extra shops
const SLOT = 6;            // preferred shop width
const NO_SHOPS = new Set(['house', 'detached', 'semidetached_house', 'terrace', 'allotment_house', 'garage', 'garages', 'shed', 'carport',
  'hut', 'church', 'cathedral', 'chapel', 'mosque', 'synagogue', 'school', 'kindergarten', 'hospital', 'greenhouse', 'roof', 'parking', 'stadium', 'bridge']);
const OPEN_LATE = new Set(['restaurang', 'bar', 'snabbmat', 'hotell', 'gym', 'livs']); // the rest dim their windows at night
// Same lists as in buildings.js, for balconiesOf (kinds that never get shops are left out).
const FLATS = new Set(['apartments', 'residential', 'dormitory']), OFFICES = new Set(['office', 'commercial', 'hotel', 'retail', 'supermarket']);
const WITHOUT_BALCONIES = new Set(['cabin', 'bungalow', 'farm', 'shelter', 'kiosk', 'service', 'toilets', 'boathouse',
  'industrial', 'warehouse', 'transportation', 'hangar', 'manufacture', 'sports_centre']);
const BACK_STREETS = new Set(['service', 'footway', 'path', 'cycleway', 'track']);

export default {
  name: 'shops',
  // Registers early, while the scene is still cheap to draw; the real work waits until every feature is ready,
  // so terrain, building colliders and roads are all in place by then.
  order: 1,
  async init(ctx) {
    const { THREE } = ctx;
    const [{ places }, { buildings }, { segments }] = await Promise.all([ctx.load('places'), ctx.load('buildings'), ctx.load('roads')]);
    // Matching ~10 000 places to facades takes about half a second, so it runs in slices after the game is
    // ready instead of delaying the first ride. The result does not depend on frame rate or position.
    let matching = placeShops(ctx, places, buildings, segments), atlas = null;
    const mat = new THREE.MeshLambertMaterial({ vertexColors: true });
    const tiles = new Map();
    const open = (shops) => {
      const count = {};
      for (const s of shops) {
        const ix = Math.floor(s.x / TILE), iz = Math.floor(s.z / TILE), key = ix + ',' + iz;
        let t = tiles.get(key);
        if (!t) tiles.set(key, (t = { x: (ix + 0.5) * TILE, z: (iz + 0.5) * TILE, shops: [], mesh: null }));
        t.shops.push(s);
        count[s.type] = (count[s.type] || 0) + 1;
      }
      atlas = buildAtlas(THREE, ctx.renderer);
      mat.map = atlas.texture;
      ctx.stats.shops = shops.length;
      ctx.stats.shopTiles = tiles.size;
      ctx.stats.shopTypes = count;
      ctx.shops = shops; // [{x, y, z, nx, nz, w, type, name}] for tests and other features
      ctx.mark('shopsOpen');
    };

    const glow = { value: 0.4 }, closed = { value: 1 }; // closed: how bright shops that are shut stay
    // Per-vertex glow keeps windows and signs readable in shade and lit after dark, without a second texture.
    mat.onBeforeCompile = (sh) => {
      sh.uniforms.shopGlow = glow; sh.uniforms.shopClosed = closed;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float glow;\nuniform float shopClosed;\nvarying float vGlow;\nvarying float vLit;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvLit = glow < 0.0 && glow > -1.5 ? sqrt(shopClosed) : 1.0; // unlit rooms and signs also look darker\nvGlow = glow < 0.0 ? -glow * shopClosed : glow;\nif (glow < -1.5) { vGlow = 0.5; if (shopClosed > 0.6) transformed -= normal * 0.06; }'); // negative: closes in the evening; -2: door sign, behind the glass until then
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float shopGlow;\nvarying float vGlow;\nvarying float vLit;')
        .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= vLit;')
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * vGlow * shopGlow;');
    };
    // Light falling out of the windows onto the pavement: additive, drawn only after dark and close by.
    const spillMat = new THREE.MeshBasicMaterial({ vertexColors: true, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false,
      fog: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
    const group = new THREE.Group();
    group.name = 'shops';
    ctx.scene.add(group);

    // A tile is built the first time the camera comes near (one per frame, nearest first),
    // so shops far away cost neither load time nor memory.
    const build = (t) => {
      const b = new Builder(THREE, atlas.white);
      for (const s of t.shops) buildShop(b, s, atlas);
      t.mesh = new THREE.Mesh(b.geometry(), mat);
      t.mesh.receiveShadow = true;
      t.mesh.userData.coarse = b.idx.length;
      t.mesh.matrixAutoUpdate = false;
      group.add(t.mesh);
      t.spill = new THREE.Mesh(spillGeometry(ctx, t.shops), spillMat);
      t.spill.matrixAutoUpdate = false;
      t.spill.visible = false;
      group.add(t.spill);
    };
    let last = performance.now();
    ctx.onUpdate(() => {
      if (matching) {
        const now = performance.now(), end = now + Math.min(100, Math.max(6, (now - last) * 0.25)); // a quarter of a slow frame
        last = now;
        let step;
        do step = matching.next(); while (!step.done && performance.now() < end);
        if (step.done) { matching = null; open(step.value); }
        return;
      }
      const c = ctx.camera.position, night = ctx.sky?.night ?? 0, hour = ctx.sky?.time ?? 12;
      glow.value = 0.4 + 0.75 * night;
      const shut = hour > 12 ? Math.min(1, Math.max(0, hour - 20.5)) : Math.min(1, Math.max(0, 7.5 - hour)); // fades over an hour
      closed.value = 1 - 0.84 * shut;
      spillMat.color.setScalar(night);
      let next = null, nd = VISIBLE;
      for (const t of tiles.values()) {
        const d = Math.hypot(t.x - c.x, t.z - c.z, c.y);
        if (t.mesh) {
          t.mesh.visible = d < VISIBLE;
          t.mesh.castShadow = d < DETAIL;
          t.spill.visible = night > 0.05 && d < DETAIL;
          t.mesh.geometry.setDrawRange(0, d < DETAIL ? Infinity : t.mesh.userData.coarse);
        } else if (d < nd) { nd = d; next = t; }
      }
      if (next) build(next);
    });
  },
};

/** Match every shop-like place to a free, street-facing stretch of the nearest facade. Yields between places; returns the shops. */
function* placeShops(ctx, places, buildings, segments) {
  const wanted = [];
  for (let i = 0; i < places.length; i++) {
    const [px, py, cat] = places[i];
    const type = typeFor(cat, hash01('t' + i));
    if (type) wanted.push({ i, type, x: px / 10, z: -py / 10 });
  }
  // Real storefronts choose first, offices and clinics take what is left.
  const late = (t) => (['office', 'gym', 'waiting'].includes(TYPES[t].front) ? 1 : 0);
  wanted.sort((a, b) => late(a.type) - late(b.type) || a.i - b.i);

  const index = new Grid(40);
  for (const [bi, b] of buildings.entries()) {
    if (b.mh || b.h < 38 || NO_SHOPS.has(b.c)) continue;
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    const r = b.r[0];
    for (let i = 0; i < r.length; i += 2) { x0 = Math.min(x0, r[i]); x1 = Math.max(x1, r[i]); y0 = Math.min(y0, r[i + 1]); y1 = Math.max(y1, r[i + 1]); }
    index.insert({ b, bi, slots: null, top: null }, x0 / 10, -y1 / 10, x1 / 10, -y0 / 10);
  }

  const byType = {}, shops = [];
  const opened = new Grid(20);
  // Shops on two walls of an inner corner would cut through each other: each stands in front of the other.
  const corner = (s) => {
    for (const o of opened.near(s.x, s.z, 7)) {
      const dx = o.x - s.x, dz = o.z - s.z;
      if (dx * dx + dz * dz < 49 && dx * s.nx + dz * s.nz > 1 && -dx * o.nx - dz * o.nz > 1) return true;
    }
    return false;
  };
  const sameNextDoor = (s, type) => {
    for (const o of opened.near(s.x, s.z, 14)) if (o.type === type && Math.hypot(o.x - s.x, o.z - s.z) < 14) return true;
    return false;
  };
  // Which window drawing: a stable pick, but not one that a shop next door already shows.
  const lookFor = (s, front, seed) => {
    const looks = looksOf(front), start = Math.floor(hash01('l' + seed) * looks.length);
    let pick = looks[start], far = -1;
    for (let k = 0; k < looks.length; k++) {
      const look = looks[(start + k) % looks.length];
      let d = 16;
      for (const o of opened.near(s.x, s.z, 16)) if (o.look === look) d = Math.min(d, Math.hypot(o.x - s.x, o.z - s.z));
      if (d > far) { far = d; pick = look; }
    }
    return pick;
  };
  const open = (best, type, seed) => {
    best.taken = true;
    // Least-repeated name: walk the list from a stable start, skip names already used close by.
    const names = TYPES[type].names, mine = (byType[type] ??= []);
    const start = Math.floor(hash01('n' + seed) * names.length);
    let pickIdx = start, far = -1;
    for (let k = 0; k < names.length; k++) {
      const idx = (start + k) % names.length;
      let dmin = Infinity;
      for (const o of mine) if (o.nameIdx === idx) dmin = Math.min(dmin, Math.hypot(o.x - best.x, o.z - best.z));
      if (dmin > far) { far = dmin; pickIdx = idx; }
      if (dmin > 400) break;
    }
    const shop = { x: best.x, y: best.y, z: best.z, nx: best.nx, nz: best.nz, w: best.w, drop: best.drop, head: best.head, room: best.street.room,
      type, nameIdx: pickIdx, name: names[pickIdx], seed, look: lookFor(best, TYPES[type].front, seed) };
    mine.push(shop); shops.push(shop);
    opened.insert(shop, best.x, best.z, best.x, best.z);
  };
  for (const p of wanted) {
    yield;
    const near = [], seen = new Set();
    for (const e of index.near(p.x, p.z, REACH)) {
      if (seen.has(e)) continue; seen.add(e);
      for (const s of (e.slots ??= facadeSlots(e))) {
        const d = Math.hypot(s.x - p.x, s.z - p.z);
        if (!s.taken && d < REACH) near.push([d, s, e]);
      }
    }
    near.sort((a, b) => a[0] - b[0]);
    // Look at the closest few and prefer the one on a proper street over a back yard.
    let best = null, bc = Infinity, looked = 0;
    for (const [d, s, e] of near) {
      if (d >= bc || looked >= 6) break;
      s.street ??= streetSide(ctx, s, e);
      if (!s.street.ok || corner(s)) { s.taken = true; continue; }
      looked++;
      const cost = d + s.street.penalty;
      if (cost < bc) { bc = cost; best = s; }
    }
    if (!best) continue;
    open(best, p.type, p.i);
  }

  // Fill gaps along the well-known shopping streets.
  let seed = places.length;
  for (const seg of segments) {
    const street = seg.t === 'road' && !seg.tu && !seg.br && SHOPPING_STREETS[seg.n];
    if (!street) continue;
    const [share, mix] = street, l = flatToXZArray(seg.p);
    for (let i = 0; i < l.length - 2; i += 2) {
      const len = Math.hypot(l[i + 2] - l[i], l[i + 3] - l[i + 1]), steps = Math.max(1, Math.ceil(len / 10));
      for (let k = 0; k < steps; k++) {
        yield;
        const x = l[i] + (l[i + 2] - l[i]) * (k + 0.5) / steps, z = l[i + 1] + (l[i + 3] - l[i + 1]) * (k + 0.5) / steps;
        for (const e of new Set(index.near(x, z, FRONTAGE))) for (const s of (e.slots ??= facadeSlots(e))) {
          if (s.taken || s.asked) continue;
          const dx = x - s.x, dz = z - s.z, d = Math.hypot(dx, dz);
          if (d > FRONTAGE || dx * s.nx + dz * s.nz < d * 0.8) continue; // must look straight at the street
          s.asked = true; // one roll of the dice per facade, however many street points see it
          const key = Math.round(s.x * 10) + ',' + Math.round(s.z * 10);
          if (hash01(key) > share) continue;
          s.street ??= streetSide(ctx, s, e);
          if (!s.street.ok || corner(s)) continue;
          let m = Math.floor(hash01('m' + key) * mix.length);
          for (let t = 0; t < mix.length && sameNextDoor(s, mix[m]); t++) m = (m + 1) % mix.length;
          open(s, mix[m], seed++);
        }
      }
    }
  }
  return shops;
}

/** Cut the outer walls of a building into shop-sized slots with outward normals. */
function facadeSlots({ b, bi }) {
  const f = b.r[0], n = f.length / 2, out = [];
  const ring = new Float64Array(f.length);
  for (let i = 0; i < n; i++) { ring[2 * i] = f[2 * i] / 10; ring[2 * i + 1] = -f[2 * i + 1] / 10; }
  const balconies = balconiesOf(b, bi);
  for (let i = 0; i < n; i++) {
    const k = (i + 1) % n;
    const ax = ring[2 * i], az = ring[2 * i + 1], dx = ring[2 * k] - ax, dz = ring[2 * k + 1] - az;
    const len = Math.hypot(dx, dz);
    if (len < 4.4) continue;
    const tx = dx / len, tz = dz / len;
    let nx = tz, nz = -tx;
    if (pointInRing(ax + dx / 2 + nx * 0.2, az + dz / 2 + nz * 0.2, ring)) { nx = -nx; nz = -nz; }
    // Balconies hang at sign height, so shops go in the stretches of wall between them.
    let from = 0;
    for (const [b0, b1] of [...(balconies?.(ax, az, tx, tz, len) ?? []), [len, len]]) {
      const l = b0 - from - 0.6, cnt = Math.max(1, Math.round(l / SLOT)), pitch = l / cnt, w = Math.min(7, pitch - 0.3);
      if (w >= 3.7) for (let j = 0; j < cnt; j++) {
        const s = from + 0.3 + pitch * (j + 0.5), x = ax + tx * s, z = az + tz * s;
        out.push({ x, z, nx, nz, w, y: 0, drop: 0, head: 0, taken: false, street: null });
      }
      from = b1;
    }
  }
  return out;
}

/**
 * Where a post-war block has its balconies: null, or a function giving the [from, to] metres they cover along a wall.
 * Mirrors `classify` and the balcony part of buildings.js, which draws them only near the camera and does not list them.
 */
function balconiesOf(b, bi) {
  const h = b.h / 10, f = b.r[0], j = hash01(bi);
  if (h < 8 || h > 41 || (j * 977) % 1 >= 0.72 || WITHOUT_BALCONIES.has(b.c)) return null;
  let area = 0, best = 0, ccw = true;
  for (const r of b.r) {
    let a = 0;
    for (let i = 0; i < r.length; i += 2) {
      const k = (i + 2) % r.length;
      a += (r[i] * r[k + 1] - r[k] * r[i + 1]) / 200;
      if (r === f) best = Math.max(best, Math.hypot(r[k] - r[i], r[k + 1] - r[i + 1]) / 10);
    }
    if (r === f) ccw = a > 0;
    area += r === f ? Math.abs(a) : -Math.abs(a);
  }
  const dist = Math.hypot(f[0], f[1]) / 10, flats = !b.c || FLATS.has(b.c);
  if (best <= 14 || h > 27 || (OFFICES.has(b.c) && (area > 4000 || dist > 1500))) return null;
  if (flats && h < 8.5 ? area < 260 : (flats && h < 12.6 && area < 2500) || dist < 1700) return null;
  return (ax, az, tx, tz, len) => {
    const side = ccw ? 1 : -1; // buildings.js walks every wall counter-clockwise
    if (len < best * 0.8 || (-tz * 0.6 - tx * 0.8) * side > 0) return [];
    const bays = Math.floor(len / 3.3 + 0.25), bw = len / bays, hw = Math.min(1.45, bw * 0.46) + 0.1, out = [];
    for (let k = 1; k < bays - 1; k += j < 0.5 ? 3 : 4) {
      const u = (k + 0.5) * bw, s = ccw ? u : len - u;
      out.push([s - hw, s + hw]);
    }
    return ccw ? out : out.reverse();
  };
}

/**
 * Lowest possible eaves of a building. Mirrors `base` and `planRoof` in buildings.js, taking the steepest roof the
 * footprint could get, so a sign that fits below this never sticks up past the wall.
 */
function eavesOf(ctx, b) {
  const f = b.r[0], h = b.h / 10;
  let lo = Infinity, hi = -Infinity, area = 0, perim = 0;
  for (const r of b.r) {
    let a = 0;
    for (let i = 0; i < r.length; i += 2) {
      const k = (i + 2) % r.length;
      if (r === f) { const y = ctx.heightAt(r[i] / 10, -r[i + 1] / 10); lo = Math.min(lo, y); hi = Math.max(hi, y); }
      a += (r[i] * r[k + 1] - r[k] * r[i + 1]) / 200;
      perim += Math.hypot(r[k] - r[i], r[k + 1] - r[i + 1]) / 10;
    }
    area += r === f ? Math.abs(a) : -Math.abs(a);
  }
  const drop = hi - lo, base = lo + (drop < 2 ? drop : Math.min(Math.max(2, drop * 0.6), 5));
  if (b.rs === 'flat' || (!b.rs && (h > 27 || area > 6000))) return base + h;
  if (b.g || Math.abs(((b.h - 10) / 31) % 1) < 0.02) return base + h - 0.9; // height counted in floors: the roof comes on top
  return base + Math.max(h - Math.min(1.44 * area / perim, 5), h / 2);
}

/** Is there fairly level open space and a street in front of this slot? Also fills in its height. */
function streetSide(ctx, s, e) {
  const hx = s.nz * s.w / 2, hz = -s.nx * s.w / 2;
  const ha = ctx.heightAt(s.x - hx + s.nx, s.z - hz + s.nz), hb = ctx.heightAt(s.x + hx + s.nx, s.z + hz + s.nz);
  s.y = Math.max(ha, hb); s.drop = Math.abs(ha - hb);
  s.head = (e.top ??= eavesOf(ctx, e.b)) - s.y;
  if (s.drop > 1.2 || s.head < 3.7) return { ok: false }; // too steep, or the sign would stick up past the eaves
  const ox = s.nz * s.w * 0.45, oz = -s.nx * s.w * 0.45;
  for (const [k, d] of [[0, 2.2], [1, 0.7], [-1, 0.7]])
    if (ctx.blockedAt(s.x + s.nx * d + ox * k, s.z + s.nz * d + oz * k)) return { ok: false };
  const r = ctx.nearestRoad(s.x + s.nx * 2, s.z + s.nz * 2, 18, (g) => g.level >= 0 && g.cls !== 'motorway' && g.cls !== 'trunk');
  if (!r) return { ok: false };
  const depth = (r.x - s.x) * s.nx + (r.z - s.z) * s.nz;
  if (depth < 0) return { ok: false };
  const back = BACK_STREETS.has(r.seg.cls) && !r.seg.name;
  return { ok: true, penalty: r.dist * 0.4 + (back ? 9 : 0), room: r.dist + 2 - (r.seg.width || 4) / 2 };
}

/** Collects quads for one tile. Coordinates are in the shop's own frame: u right (seen from the street), y up, d out from the wall. */
class Builder {
  constructor(THREE, white) { this.THREE = THREE; this.white = white; this.pos = []; this.nor = []; this.uv = []; this.col = []; this.glow = []; this.idx = []; this.fine = []; this.coarse = false; this.c = new THREE.Color(); }
  frame(s) { this.s = s; this.rx = s.nz; this.rz = -s.nx; }
  /** Four [u, y, d] corners, counter-clockwise from the visible side. */
  quad(p, color = '#ffffff', uv = this.white, glow = 0) {
    const { s, rx, rz, c } = this, first = this.pos.length / 3;
    const [a, b, , e] = p;
    const u1 = b[0] - a[0], y1 = b[1] - a[1], d1 = b[2] - a[2], u2 = e[0] - a[0], y2 = e[1] - a[1], d2 = e[2] - a[2];
    let nu = y1 * d2 - d1 * y2, ny = d1 * u2 - u1 * d2, nd = u1 * y2 - y1 * u2;
    const l = Math.hypot(nu, ny, nd) || 1; nu /= l; ny /= l; nd /= l;
    c.set(color);
    for (let i = 0; i < 4; i++) {
      const [u, y, d] = p[i];
      this.pos.push(s.x + rx * u + s.nx * d, s.y + y, s.z + rz * u + s.nz * d);
      this.nor.push(rx * nu + s.nx * nd, ny, rz * nu + s.nz * nd);
      this.uv.push(i === 1 || i === 2 ? uv[2] : uv[0], i > 1 ? uv[3] : uv[1]);
      this.col.push(c.r, c.g, c.b);
      this.glow.push(glow);
    }
    // Coarse quads go first in the index, so a far tile can stop drawing after them.
    (this.coarse ? this.idx : this.fine).push(first, first + 1, first + 2, first, first + 2, first + 3);
  }
  box(u0, u1, y0, y1, d0, d1, color, back = false, glow = 0) {
    this.quad([[u0, y0, d1], [u1, y0, d1], [u1, y1, d1], [u0, y1, d1]], color, this.white, glow);
    this.quad([[u1, y0, d1], [u1, y0, d0], [u1, y1, d0], [u1, y1, d1]], color);
    this.quad([[u0, y0, d0], [u0, y0, d1], [u0, y1, d1], [u0, y1, d0]], color);
    this.quad([[u0, y1, d1], [u1, y1, d1], [u1, y1, d0], [u0, y1, d0]], color);
    if (y0 > 1) this.quad([[u0, y0, d0], [u1, y0, d0], [u1, y0, d1], [u0, y0, d1]], color);
    if (back) this.quad([[u1, y0, d0], [u0, y0, d0], [u0, y1, d0], [u1, y1, d0]], color);
  }
  geometry() {
    const T = this.THREE, g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(this.nor, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(this.uv, 2));
    g.setAttribute('color', new T.Float32BufferAttribute(this.col, 3));
    g.setAttribute('glow', new T.Float32BufferAttribute(this.glow, 1));
    g.setIndex(this.idx.concat(this.fine));
    g.computeBoundingSphere();
    return g;
  }
}

/** Warm light in front of each window: brightest at the wall, fading out over the pavement and to both sides. */
function spillGeometry(ctx, shops) {
  const { THREE } = ctx;
  const pos = [], col = [], idx = [];
  for (const s of shops) {
    const rx = s.nz, rz = -s.nx, hw = s.w / 2, first = pos.length / 3, k = OPEN_LATE.has(s.type) ? 1 : 0.1;
    // Columns across the shop: [offset at the wall, offset at the outer edge, brightness].
    for (const [u0, u1, b] of [[-hw, -hw - 1.6, 0], [-hw * 0.6, -hw * 0.8, 1], [hw * 0.6, hw * 0.8, 1], [hw, hw + 1.6, 0]])
      for (const [u, d, f] of [[u0, 0.25, 1], [(u0 + u1) / 2, 1.6, 0.4], [u1, 3.6, 0]]) {
        const x = s.x + rx * u + s.nx * d, z = s.z + rz * u + s.nz * d;
        pos.push(x, ctx.heightAt(x, z) + 0.26, z); // just above kerbs and pavement slabs, following the slope
        const l = b * f * k; col.push(0.3 * l, 0.17 * l, 0.07 * l);
      }
    for (let c = 0; c < 3; c++) for (let r = 0; r < 2; r++) {
      const a = first + c * 3 + r;
      idx.push(a, a + 1, a + 4, a, a + 4, a + 3);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeBoundingSphere();
  return g;
}

const FRAMES = ['#3a3f3a', '#6b5336', '#4a3a2e'];
/** Woodwork in a darker shade of the sign (its lettering colour if the sign is pale), sometimes plain wood or iron. */
function frameFor(c, T, r) {
  if (r < 0.3) return FRAMES[Math.floor(r / 0.3 * FRAMES.length)];
  c.set(T.bg);
  if (c.r + c.g + c.b > 1.5) c.set(T.fg);
  return '#' + c.multiplyScalar(0.45 + 0.35 * r).getHexString();
}
const FLOWERS = ['#d8436a', '#f0b429', '#fbeff0', '#a24fa8', '#e8703a'];

function buildShop(t, s, atlas) {
  const T = TYPES[s.type], h = (k) => hash01(k + s.seed), hw = s.w / 2;
  t.frame(s);
  const late = OPEN_LATE.has(s.type) ? 1 : -1;
  const frame = frameFor(t.c, T, h('f'));

  // Window and door, mirrored half of the time.
  t.coarse = true;
  const f = atlas.fronts[s.look], plain = h('m') < 0.5;
  const lamp = 255 * (0.8 + 0.2 * h('l')), cool = h('l2'); // each shop lit a little brighter, dimmer, warmer or cooler
  const light = `rgb(${lamp | 0},${lamp * (0.93 + 0.07 * cool) | 0},${lamp * (0.84 + 0.16 * cool) | 0})`;
  t.quad([[-hw, 0, 0.07], [hw, 0, 0.07], [hw, 2.8, 0.07], [-hw, 2.8, 0.07]], light, plain ? f : [f[2], f[1], f[0], f[3]], 0.8 * late);
  t.coarse = false;
  if (late < 0) { // the green spot on the door turns red after closing time
    const u = s.w * 0.385 * (plain ? 1 : -1), r = s.w * 0.018;
    t.quad([[u - r, 1.6, 0.085], [u + r, 1.6, 0.085], [u + r, 1.77, 0.085], [u - r, 1.77, 0.085]], '#b3261e', undefined, -2);
  }
  // Pilasters, and a plinth that reaches down to the pavement on a slope.
  t.box(-hw - 0.12, -hw + 0.12, -s.drop - 0.3, 2.85, 0, 0.2, frame);
  t.box(hw - 0.12, hw + 0.12, -s.drop - 0.3, 2.85, 0, 0.2, frame);
  t.box(-hw, hw, -s.drop - 0.3, 0.04, 0, 0.14, '#6d6963');
  // Fascia with the name.
  const signW = Math.min(4.8, s.w - 0.2) / 2, signH = signW / SIGN_ASPECT;
  t.box(-hw - 0.15, hw + 0.15, 2.8, 3.46, 0, 0.27, T.bg, false, late);
  t.coarse = true;
  t.quad([[-signW, 3.13 - signH, 0.29], [signW, 3.13 - signH, 0.29], [signW, 3.13 + signH, 0.29], [-signW, 3.13 + signH, 0.29]], '#ffffff', atlas.signs[s.type][s.nameIdx], late);
  t.coarse = false;

  // Awning below the fascia: sloped cloth (seen from both sides) and a valance.
  if (h('a') < T.awning) {
    const k = Math.floor(h('s') * STRIPES.length), uv = atlas.stripes[k], out = 1.25, yb = 2.32, yt = 2.82, yv = yb - 0.22;
    t.coarse = true;
    t.quad([[-hw, yb, out], [hw, yb, out], [hw, yt, 0.28], [-hw, yt, 0.28]], '#ffffff', uv);
    t.coarse = false;
    t.quad([[hw, yb - 0.01, out], [-hw, yb - 0.01, out], [-hw, yt - 0.01, 0.28], [hw, yt - 0.01, 0.28]], '#a8a8a8', uv);
    t.quad([[-hw, yv, out], [hw, yv, out], [hw, yb, out], [-hw, yb, out]], '#ffffff', uv);
    t.quad([[hw, yv, out - 0.01], [-hw, yv, out - 0.01], [-hw, yb, out - 0.01], [hw, yb, out - 0.01]], '#a8a8a8', uv);
  }

  // Hanging sign, square to the wall so it reads while riding along the street.
  if (h('b') < 0.8) {
    const u = (h('bs') < 0.5 ? -1 : 1) * (hw - 0.1), y0 = 3.55, y1 = 4.25, d0 = 0.25, d1 = 0.95, ic = atlas.icons[T.icon];
    if (s.head > 4.4) {
      t.box(u - 0.02, u + 0.02, y1 + 0.03, y1 + 0.08, 0, d1 + 0.08, '#232323');
      t.quad([[u + 0.03, y0, d1], [u + 0.03, y0, d0], [u + 0.03, y1, d0], [u + 0.03, y1, d1]], '#ffffff', ic, 0.8 * late);
      t.quad([[u - 0.03, y0, d0], [u - 0.03, y0, d1], [u - 0.03, y1, d1], [u - 0.03, y1, d0]], '#ffffff', ic, 0.8 * late);
    }
  }

  // Things on the pavement, only where they stay clear of the roadway and the ground is level.
  if (s.drop > 0.25) return;
  const y = -s.drop / 2;
  const seating = !T.buckets && s.room > 2.6 && s.w > 4.8 && h('c') < T.tables;
  if (s.room > 1.9 && atlas.boards[s.type] && h('p') < 0.55) {
    const list = atlas.boards[s.type], uv = list[Math.floor(h('pt') * list.length)], u = seating ? -0.1 : (h('pu') - 0.5) * (s.w - 1.5), d = 1.45;
    // A-board standing square to the wall, facing riders in both directions.
    t.quad([[u + 0.3, y, d + 0.3], [u + 0.3, y, d - 0.3], [u + 0.04, y + 0.95, d - 0.3], [u + 0.04, y + 0.95, d + 0.3]], '#ffffff', uv, 0.3);
    t.quad([[u - 0.3, y, d - 0.3], [u - 0.3, y, d + 0.3], [u - 0.04, y + 0.95, d + 0.3], [u - 0.04, y + 0.95, d - 0.3]], '#ffffff', uv, 0.3);
  }
  if (T.buckets && s.room > 1.2) {
    for (let i = 0; i < 5; i++) {
      const u = -hw + 0.5 + i * 0.5;
      t.box(u - 0.15, u + 0.15, y, y + 0.35, 0.3, 0.6, '#7d8a8c');
      t.box(u - 0.2, u + 0.2, y + 0.35, y + 0.65, 0.25, 0.65, FLOWERS[(i + s.seed) % FLOWERS.length]);
    }
  } else if (seating) {
    const cloth = STRIPES[Math.floor(h('s') * STRIPES.length)];
    for (const u of [-hw + 1, hw - 1.2]) {
      const d = 1.55;
      t.box(u - 0.3, u + 0.3, y + 0.7, y + 0.74, d - 0.3, d + 0.3, '#d9d2c2');
      t.box(u - 0.03, u + 0.03, y, y + 0.7, d - 0.03, d + 0.03, '#2a2a2a', true);
      for (const side of [-1, 1]) {
        const cu = u + side * 0.62;
        t.box(cu - 0.2, cu + 0.2, y + 0.4, y + 0.46, d - 0.2, d + 0.2, cloth, true);
        t.box(cu + side * 0.2 - 0.02, cu + side * 0.2 + 0.02, y, y + 0.88, d - 0.2, d + 0.2, cloth, true);
      }
    }
  }
}
