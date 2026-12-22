// Overhead tram wires: contact wire above every surface track, held up by the mapped catenary masts
// (arms, or span wires between opposing masts). Where no mast is mapped, span wires hang between
// facades like in the real inner city, or from a generated mast when there is no facade nearby.
import { flatToXZArray } from '../core/geo.js';
import { Grid } from '../core/spatial.js';

export const CONTACT_H = 5.5;     // contact wire above the ground (m); a pantograph should reach this
const SPAN_CLEAR = 0.4;           // lowest point of a span wire above the contact wire
const MAST_H = 7.6;
const MAX_SPAN = 30;              // longest span wire (m)
const MAX_ARM = 8;                // longest bracket arm (m)
const GAP = { tram: 45, standard_gauge: 70 }; // longest stretch without a support before we add one
const TILE = 400;
const FOOT = new Set(['footway', 'path', 'pedestrian', 'steps', 'bridleway', 'track']);

export default {
  name: 'catenary',
  order: 45,
  init(ctx) {
    // Built after the game is running, a few ms at a time, so the wires never delay `ready`.
    let started = false;
    ctx.onUpdate(() => {
      if (started) return;
      started = true;
      build(ctx).catch((err) => {
        console.error('[feature catenary]', err);
        window.__game?.errors.push(`catenary: ${err.message}`);
      });
    });
  },
};

async function build(ctx) {
  const { THREE } = ctx;
  // Slice length follows the frame time: 5 ms at 60 fps, more on slow machines so it still finishes soon.
  let sliceStart = performance.now(), lastFrame = sliceStart, budget = 5, done = false;
  ctx.onUpdate(() => {
    if (done) return;
    const now = performance.now();
    budget = Math.min(150, Math.max(5, (now - lastFrame) * 0.3));
    lastFrame = now;
  });
  const due = () => performance.now() - sliceStart > budget;
  const pause = () => new Promise((res) => setTimeout(() => { sliceStart = performance.now(); res(); }, 0));
  const [{ segments }, { points }] = await Promise.all([ctx.load('roads'), ctx.load('furniture')]);
  const H = ctx.heightAt;

  // ---------- Tracks, indexed per straight piece
  const tracks = [], trackGrid = new Grid(30);
  for (const s of segments) {
    if (s.t !== 'rail' || !GAP[s.c] || s.tu || s.lv < 0) continue;
    const xz = flatToXZArray(s.p), cum = [0];
    const tr = { xz, cum, cls: s.c, len: 0, sup: [] };
    for (let i = 0; i + 3 < xz.length; i += 2) {
      const ax = xz[i], az = xz[i + 1], bx = xz[i + 2], bz = xz[i + 3];
      const l = Math.hypot(bx - ax, bz - az);
      trackGrid.insert({ tr, ax, az, bx, bz, l, s0: tr.len }, Math.min(ax, bx), Math.min(az, bz), Math.max(ax, bx), Math.max(az, bz));
      cum.push(tr.len += l);
    }
    tracks.push(tr);
  }

  function nearestTrack(x, z, r) {
    let best = null, bd = r;
    for (const p of trackGrid.near(x, z, r)) {
      if (!p.l) continue;
      const dx = (p.bx - p.ax) / p.l, dz = (p.bz - p.az) / p.l;
      const t = Math.max(0, Math.min(p.l, (x - p.ax) * dx + (z - p.az) * dz));
      const px = p.ax + dx * t, pz = p.az + dz * t, d = Math.hypot(px - x, pz - z);
      if (d < bd) { bd = d; best = { d, x: px, z: pz, dx, dz }; }
    }
    return best;
  }

  /** Tracks crossed going from (x, z) along unit (nx, nz) for len metres, nearest first. */
  function crossings(x, z, nx, nz, len) {
    const out = [], seen = new Set();
    for (const p of trackGrid.near(x + nx * len / 2, z + nz * len / 2, len / 2 + 1)) {
      if (seen.has(p) || !p.l) continue;
      seen.add(p);
      const ex = p.bx - p.ax, ez = p.bz - p.az, det = ex * nz - ez * nx;
      if (Math.abs(det) < 0.3 * p.l) continue; // nearly parallel
      const qx = x - p.ax, qz = z - p.az;
      const u = (qx * nz - qz * nx) / det, d = (qx * ez - qz * ex) / det;
      if (u < 0 || u > 1 || d < 0 || d > len) continue;
      out.push({ tr: p.tr, s: p.s0 + u * p.l, d, x: x + nx * d, z: z + nz * d });
    }
    return out.sort((a, b) => a.d - b.d);
  }

  /** Distance to the first facade tall enough to carry a wire; Infinity if none (or a too low one). */
  function facade(x, z, nx, nz, max) {
    for (let d = 1; d <= max; d += 1.6) {
      const c = ctx.blockedAt(x + nx * d, z + nz * d);
      if (c?.kind !== 'building') continue;
      if (!((c.data?.h ?? 0) >= 75) || c.data.mh) return Infinity;
      let lo = d - 1.6, hi = d;
      for (let k = 0; k < 5; k++) { const m = (lo + hi) / 2; if (ctx.blockedAt(x + nx * m, z + nz * m)?.kind === 'building') hi = m; else lo = m; }
      return hi;
    }
    return Infinity;
  }
  const inBuilding = (x, z) => ctx.blockedAt(x, z)?.kind === 'building';
  const clear = (x, z, nx, nz, len) => {
    for (let d = 1; d < len - 0.5; d += 1.5) if (inBuilding(x + nx * d, z + nz * d)) return false;
    return true;
  };

  // ---------- Output buffers
  const tiles = new Map(), masts = [], arms = [];
  function line(ax, ay, az, bx, by, bz) {
    const k = Math.floor(ax / TILE) + ',' + Math.floor(az / TILE);
    let t = tiles.get(k);
    if (!t) tiles.set(k, (t = []));
    t.push(ax, ay, az, bx, by, bz);
  }
  const support = (c) => c.tr.sup.push(c.s);
  let spans = 0;

  /** Sagging wire from (x, z) along n for len, with a dropper to each track it crosses. */
  function span(x, z, nx, nz, len, cs) {
    const sag = len * 0.02;
    let y = -Infinity;
    for (const c of cs) y = Math.max(y, H(c.x, c.z));
    y += CONTACT_H + SPAN_CLEAR + sag;
    const at = (d) => y - 4 * sag * (d / len) * (1 - d / len);
    const N = 6;
    for (let i = 0; i < N; i++) {
      const a = (len * i) / N, b = (len * (i + 1)) / N;
      line(x + nx * a, at(a), z + nz * a, x + nx * b, at(b), z + nz * b);
    }
    for (const c of cs) { line(c.x, at(c.d), c.z, c.x, H(c.x, c.z) + CONTACT_H, c.z); support(c); }
    spans++;
  }

  /** Rigid bracket from a mast over the tracks it carries, with a stay wire from the mast top. */
  function arm(x, z, nx, nz, cs) {
    const last = cs[cs.length - 1], len = last.d + 0.3;
    let y = -Infinity;
    for (const c of cs) y = Math.max(y, H(c.x, c.z));
    y += CONTACT_H + SPAN_CLEAR;
    arms.push({ x, y, z, nx, nz, len });
    line(x, Math.max(H(x, z) + MAST_H - 0.2, y + 0.4), z, last.x, y, last.z);
    for (const c of cs) { line(c.x, y, c.z, c.x, H(c.x, c.z) + CONTACT_H, c.z); support(c); }
  }

  // ---------- Mapped masts
  await pause();
  const mastGrid = new Grid(30), mapped = [];
  const flat = points.catenary_mast || [];
  for (let i = 0; i < flat.length; i += 2) {
    const m = { x: flat[i] / 10, z: -flat[i + 1] / 10, used: false };
    if (inBuilding(m.x, m.z)) continue;
    mapped.push(m); masts.push(m);
    mastGrid.insert(m, m.x, m.z, m.x, m.z);
  }
  for (const m of mapped) {
    if (due()) await pause();
    if (m.used) continue;
    const t = nearestTrack(m.x, m.z, 16);
    if (!t) continue;
    // Across the track, pointing from the mast to it.
    let nx = -t.dz, nz = t.dx;
    if ((t.x - m.x) * nx + (t.z - m.z) * nz < 0) { nx = -nx; nz = -nz; }
    const back = crossings(m.x, m.z, -nx, -nz, 5);
    if (!back.length) {
      // An opposing mast on the far side of the track(s)?
      let best = null, bl = MAX_SPAN;
      for (const o of mastGrid.near(m.x, m.z, MAX_SPAN)) {
        if (o === m || o.used) continue;
        const dx = o.x - m.x, dz = o.z - m.z, along = dx * nx + dz * nz;
        if (along < 5 || Math.abs(dx * nz - dz * nx) > Math.min(5, along * 0.35)) continue;
        const l = Math.hypot(dx, dz);
        if (l >= bl) continue;
        const cs = crossings(m.x, m.z, dx / l, dz / l, l);
        if (!cs.length || !clear(m.x, m.z, dx / l, dz / l, l)) continue;
        bl = l; best = { o, nx: dx / l, nz: dz / l, l, cs };
      }
      if (best) {
        span(m.x, m.z, best.nx, best.nz, best.l, best.cs);
        m.used = best.o.used = true;
        continue;
      }
    }
    const front = crossings(m.x, m.z, nx, nz, MAX_ARM);
    if (front.length && clear(m.x, m.z, nx, nz, front.at(-1).d)) { arm(m.x, m.z, nx, nz, front); m.used = true; }
    if (back.length && clear(m.x, m.z, -nx, -nz, back.at(-1).d)) { arm(m.x, m.z, -nx, -nz, back); m.used = true; }
    if (m.used) continue;
    const f = facade(m.x, m.z, nx, nz, MAX_SPAN);
    const cs = f < Infinity ? crossings(m.x, m.z, nx, nz, f) : [];
    if (cs.length) { span(m.x, m.z, nx, nz, f, cs); m.used = true; }
  }

  // ---------- Fill stretches with no mapped mast
  const drivable = (s) => !FOOT.has(s.cls);
  /** Distance along n to a free spot for a generated mast beyond the outermost track, or null. */
  function mastSpot(x, z, nx, nz) {
    const cs = crossings(x, z, nx, nz, 9);
    const from = cs.length ? cs.at(-1).d : 0;
    for (let d = from + 2; d < from + 9; d += 1.75) {
      const px = x + nx * d, pz = z + nz * d;
      if (ctx.blockedAt(px, pz)) return null;
      if (nearestTrack(px, pz, 1.8)) continue;
      const r = ctx.nearestRoad(px, pz, 8, drivable);
      if (!r || r.dist > (r.seg.width || 4) / 2 + 0.3) return d;
    }
    return null;
  }
  function addMast(x, z) { masts.push({ x, z }); }

  const pt = { x: 0, z: 0, dx: 0, dz: 0 };
  function pointAt(tr, s) {
    let i = 1;
    while (i < tr.cum.length - 1 && tr.cum[i] < s) i++;
    const l = tr.cum[i] - tr.cum[i - 1] || 1, p = tr.xz, k = 2 * i;
    pt.dx = (p[k] - p[k - 2]) / l; pt.dz = (p[k + 1] - p[k - 1]) / l;
    pt.x = p[k - 2] + pt.dx * (s - tr.cum[i - 1]); pt.z = p[k - 1] + pt.dz * (s - tr.cum[i - 1]);
    return pt;
  }
  function fill(tr, s) {
    const { x, z, dx, dz } = pointAt(tr, s);
    const nx = -dz, nz = dx;
    if (inBuilding(x, z)) return; // track under a building/roof: nothing to hang from
    const reach = tr.cls === 'tram' ? 16 : 0; // main-line wires never hang from facades
    let a = facade(x, z, nx, nz, reach), b = facade(x, z, -nx, -nz, reach);
    let ma = false, mb = false;
    if (a === Infinity) { a = mastSpot(x, z, nx, nz); ma = a != null; }
    if (b === Infinity) { b = mastSpot(x, z, -nx, -nz); mb = b != null; }
    if (a != null && b != null && a + b <= MAX_SPAN + 6 && !(ma && mb && Math.min(a, b) < 3.5)) {
      const ox = x - nx * b, oz = z - nz * b;
      const cs = crossings(ox, oz, nx, nz, a + b);
      if (!cs.length) return;
      if (ma) addMast(x + nx * a, z + nz * a);
      if (mb) addMast(ox, oz);
      span(ox, oz, nx, nz, a + b, cs);
      return;
    }
    // One mast with an arm, on whichever side is closer.
    const useA = ma && (!mb || a <= b), d = useA ? a : mb ? b : null;
    if (d == null) return;
    const k = useA ? 1 : -1, px = x + k * nx * d, pz = z + k * nz * d;
    const cs = crossings(px, pz, -k * nx, -k * nz, MAX_ARM);
    if (cs.length) { addMast(px, pz); arm(px, pz, -k * nx, -k * nz, cs); }
  }
  for (const tr of tracks) {
    const max = GAP[tr.cls];
    const sup = [-15, ...tr.sup, tr.len + 15].sort((p, q) => p - q);
    for (let i = 1; i < sup.length; i++) {
      const gap = sup[i] - sup[i - 1];
      if (gap <= max) continue;
      const n = Math.ceil(gap / (max * 0.8));
      for (let k = 1; k < n; k++) {
        const s = sup[i - 1] + (gap * k) / n;
        // A span for the neighbouring track may already have covered this spot.
        if (s < 0 || s > tr.len || tr.sup.some((q) => Math.abs(q - s) < 14)) continue;
        if (due()) await pause();
        fill(tr, s);
      }
    }
  }

  // ---------- Contact wires (plus a sagging messenger wire on main-line rail)
  let wireLen = 0;
  for (const tr of tracks) {
    if (due()) await pause();
    wireLen += tr.len;
    const p = tr.xz;
    for (let i = 0; i + 3 < p.length; i += 2) {
      const l = tr.cum[i / 2 + 1] - tr.cum[i / 2], n = Math.max(1, Math.ceil(l / 5)); // short pieces: follow terrain, clip cleanly overhead
      let px = p[i], pz = p[i + 1], py = H(px, pz) + CONTACT_H;
      for (let k = 1; k <= n; k++) {
        const qx = p[i] + ((p[i + 2] - p[i]) * k) / n, qz = p[i + 1] + ((p[i + 3] - p[i + 1]) * k) / n, qy = H(qx, qz) + CONTACT_H;
        line(px, py, pz, qx, qy, qz);
        px = qx; py = qy; pz = qz;
      }
    }
    if (tr.cls !== 'standard_gauge') continue;
    const sup = tr.sup.sort((a, b) => a - b);
    for (let i = 1; i < sup.length; i++) {
      const gap = sup[i] - sup[i - 1];
      if (gap < 10 || gap > 90) continue;
      const n = Math.max(4, Math.round(gap / 9));
      let prev = null;
      for (let k = 0; k <= n; k++) {
        const t = k / n, q = pointAt(tr, sup[i - 1] + gap * t);
        const cy = H(q.x, q.z) + CONTACT_H, y = cy + 1.3 - 3.6 * t * (1 - t);
        if (prev) line(prev[0], prev[1], prev[2], q.x, y, q.z);
        if (k && k < n) line(q.x, y, q.z, q.x, cy, q.z);
        prev = [q.x, y, q.z];
      }
    }
  }

  // ---------- Meshes
  await pause();
  // Lines are always ~1 px wide, so fade them with distance to look like ~3 cm wires, not black bars.
  const wireMat = new THREE.LineBasicMaterial({ color: '#23262a', transparent: true, depthWrite: false });
  wireMat.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader
      .replace('void main() {', 'varying float vWireDist;\nvoid main() {')
      .replace('#include <fog_vertex>', '#include <fog_vertex>\nvWireDist = -mvPosition.z;');
    sh.fragmentShader = sh.fragmentShader
      .replace('void main() {', 'varying float vWireDist;\nvoid main() {')
      .replace('#include <opaque_fragment>', 'diffuseColor.a *= clamp(55.0 / max(vWireDist, 1.0), 0.0, 0.95);\n#include <opaque_fragment>');
  };
  const group = new THREE.Group();
  group.name = 'catenary';
  let verts = 0;
  for (const t of tiles.values()) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(t, 3));
    g.computeBoundingSphere();
    verts += t.length / 3;
    const wires = new THREE.LineSegments(g, wireMat);
    wires.userData.maxDist = 700; // faded to under a tenth by then
    group.add(wires);
  }

  const steel = new THREE.MeshLambertMaterial({ color: '#4d5a55' });
  const o = new THREE.Object3D();
  const pole = new THREE.CylinderGeometry(0.09, 0.14, MAST_H, 6, 1, true).translate(0, MAST_H / 2, 0);
  const bar = new THREE.CylinderGeometry(0.035, 0.035, 1, 4, 1, true).rotateX(Math.PI / 2).translate(0, 0, 0.5);
  // Instances per tile so they can be frustum-culled (core/perf.js tiles only what exists at boot).
  function instances(geo, items, place, shadow) {
    const byTile = new Map();
    for (const it of items) {
      const k = Math.floor(it.x / TILE) + ',' + Math.floor(it.z / TILE);
      if (!byTile.has(k)) byTile.set(k, []);
      byTile.get(k).push(it);
    }
    for (const list of byTile.values()) {
      const im = new THREE.InstancedMesh(geo, steel, list.length);
      list.forEach((it, i) => { place(it); o.updateMatrix(); im.setMatrixAt(i, o.matrix); });
      im.castShadow = shadow;
      im.computeBoundingSphere();
      group.add(im);
    }
  }
  instances(pole, masts, (m) => o.position.set(m.x, H(m.x, m.z), m.z), true);
  instances(bar, arms, (a) => {
    o.position.set(a.x, a.y, a.z); o.rotation.set(0, Math.atan2(a.nx, a.nz), 0); o.scale.set(1, 1, a.len);
  }, false);
  ctx.scene.add(group);

  ctx.stats.catenary = {
    wireKm: Math.round(wireLen / 100) / 10, mappedMasts: mapped.length, addedMasts: masts.length - mapped.length,
    arms: arms.length, spans, lineVerts: verts,
  };
  done = true;
  ctx.mark('catenaryBuilt');
}
