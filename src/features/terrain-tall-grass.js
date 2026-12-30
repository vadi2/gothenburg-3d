// Tall yellow grass where nobody mows: beside the highways, on the natural banks of the small rivers, on the shores at
// Röda Sten and in Frihamnen, on the unmown meadows of landuse.json, and with heather on the heath in Änggårdsbergen. All of it is invented, but always in the same places. It is placed around the rider only, in one instanced mesh.
import { Grid } from '../core/spatial.js';
import { distSqToSegment, flatToXZArray, pointInRing, ringBounds } from '../core/geo.js';
import { UNMOWN } from '../core/landuse-mesh.js';
import { inParkHarbour } from '../bridges/park-harbour.js';
import { HEATHS } from '../yards/park-ground.js';
import { toWild } from '../bridges/frihamnen-shore.js';
import { SANDARNA_MOWN } from '../yards/sandarna-yards.js';
import { likeMesh } from '../core/warm-programs.js';

// reach: m to which it is drawn; tufts: at most this many; blades: in each
const LEVELS = { standard: { reach: 40, tufts: 1000, blades: 13 }, cinematic: { reach: 90, tufts: 5000, blades: 20 } };
const HIGHWAYS = new Set(['motorway', 'motorway_link', 'trunk', 'trunk_link']);
const MOWN = 5, DEEP = 30; // m beside the asphalt that stay short, for the rails and the signs, and where it ends
const BANK = 5;            // m from the water
const TRACK = 2.6;         // m from the middle of a railway or tram track
const CLEAR = 1.1;         // m beside every street, path and track that stay free
const BESIDE = 0.4;        // m beside a garden's stair, wall or fence
const BEFORE_SHOP = 5;     // m out from a shop's front, and 1 m past its ends
const WIDTHS = [[0, 4], [4, 7], [7, 11], [11, 24]].map(([a, b]) => [b, (s) => !s.bridge && (s.width || 3.4) > a && (s.width || 3.4) <= b]);
const BLOCK = 12, STEP = 0.7, MOVE = 4, MAX_ABOVE = 25; // m
/** The rough shore west of the art hall at Röda Sten: along this line, and as far inland; behind it is gravel (yards/majorna-nurseries.js). */
export const RODA_STEN = { line: [[-3908.3, 1976.6], [-3907.2, 1978.8], [-3965.6, 2010.2], [-3972.7, 2010.3]], deep: 4, pier: [-3936, 1994.3] }; // pier: where it leaves the shore, build_city.py

const hash = (a, b, k) => { const v = Math.sin(a * 127.1 + b * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };

export default {
  name: 'terrain-tall-grass',
  order: 97,
  async init(ctx) {
    const { THREE, scene, camera, terrain } = ctx;
    if (!terrain) return;
    const level = LEVELS[ctx.quality] ?? LEVELS.standard, material = grassMaterial(THREE, level.reach);
    const mesh = new THREE.InstancedMesh(tuft(THREE, level.blades), material, level.tufts);
    Object.assign(mesh, { name: 'tall-grass', count: 0, visible: false, frustumCulled: false, receiveShadow: true });
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    mesh.setColorAt(0, new THREE.Color(1, 1, 1)); // makes room for the colours
    mesh.userData.noTile = true;
    scene.add(mesh);
    ctx.prepare(likeMesh(material));
    ctx.sky?.onChange?.((sky) => material.color.setScalar(sky.rain ? 0.75 : 1));

    const banks = new Grid(32), tracks = new Grid(32), squares = new Grid(40), meadows = new Grid(40);
    ctx.load('roads').then(({ segments }) => {
      for (const { t, p } of segments) if (t === 'rail') for (let i = 0; i + 3 < p.length; i += 2) {
        const [ax, az, bx, bz] = [p[i] / 10, -p[i + 1] / 10, p[i + 2] / 10, -p[i + 3] / 10];
        tracks.insert([ax, az, bx, bz], Math.min(ax, bx), Math.min(az, bz), Math.max(ax, bx), Math.max(az, bz));
      }
    });
    const onTrack = (x, z) => { for (const [ax, az, bx, bz] of tracks.near(x, z, TRACK)) if (distSqToSegment(x, z, ax, az, bx, bz) < TRACK * TRACK) return true; return false; };
    ctx.load('landuse').then(({ landuse }) => { // the terrain's map of paved ground is too coarse to know them
      for (const l of landuse) if (l.c === 'plaza' || l.c === 'pedestrian' || (l.c === 'meadow' && l.yard === UNMOWN)) {
        const rings = l.r.map(flatToXZArray), b = ringBounds(rings[0]);
        (l.c === 'meadow' ? meadows : squares).insert(rings, b.minx, b.minz, b.maxx, b.maxz);
      }
    });
    const within = (areas) => (x, z) => areas.at(x, z).some(([ring, ...holes]) => pointInRing(x, z, ring) && !holes.some((h) => pointInRing(x, z, h)));
    const heaths = HEATHS.map((h) => h.flat()), onHeath = (x, z) => heaths.some((r) => pointInRing(x, z, r));
    for (const r of heaths) { const b = ringBounds(r); meadows.insert([r], b.minx, b.minz, b.maxx, b.maxz); }
    const onSquare = within(squares), onMeadow = within(meadows);
    ctx.load('water').then(({ water }) => addBanks(banks, water));
    const highway = (s) => HIGHWAYS.has(s.cls), high = (s) => s.bridge;
    /** 0: none; the larger, the denser. more: m around x,z where there might be some. */
    const wild = (x, z, more) => {
      if (rodaSten(x, z) < RODA_STEN.deep + more) return !more && rodaSten(x, z) < 0.6 ? 0 : 0.75;
      if (toWild(x, z) <= more) return 0.9;
      if (more ? meadows.near(x, z, more).length : onMeadow(x, z)) return 0.1; // in patches, or the nearest use up all the tufts there are
      let near = BANK + more;
      for (const e of banks.near(x, z, near)) {
        const d = Math.sqrt(distSqToSegment(x, z, e[0], e[1], e[2], e[3]));
        // The nearest edge tells which side is land.
        if (d < near) { near = d; if (!more && (x - e[0]) * e[4] + (z - e[1]) * e[5] < 0.9) return 0; }
      }
      if (near < BANK + more) {
        const paved = more ? 0 : terrain.pavedAt(x, z);
        return paved < 0.12 ? 1.25 - 0.18 * Math.min(near, BANK) : paved < 0.35 ? 0.01 : 0; // 0.01: only where a patch is thick
      }
      const h = ctx.nearestRoad(x, z, DEEP + 8 + more, highway), beside = h && !h.seg.bridge && h.dist - h.seg.width / 2;
      return h && !h.seg.bridge && beside > MOWN - more && beside < DEEP + more && (more || terrain.pavedAt(x, z) < 0.35) ? 0.55 : 0;
    };
    const parked = (x, z) => ctx.baysAt && [-0.4, 0.4].some((d) => ctx.baysAt(x + d, z + d) || ctx.baysAt(x + d, z - d)); // car parks, traffic/parked.js
    let edges = null; // ctx.plotEdges: stairs, walls and fences of gardens, which come late
    const listEdges = () => {
      edges = new Grid(16);
      for (const e of ctx.plotEdges) { const r = Math.hypot(e.len, e.wide ?? 0) / 2; edges.insert(e, e.x - r, e.z - r, e.x + r, e.z + r); }
    };
    const onEdge = (x, z) => {
      if (edges) for (const e of edges.near(x, z, BESIDE)) {
        const dx = Math.sin(e.rot), dz = Math.cos(e.rot), a = x - e.x, b = z - e.z;
        if (Math.abs(a * dx + b * dz) < e.len / 2 + BESIDE && Math.abs(a * dz - b * dx) < (e.wide ?? 0) / 2 + BESIDE) return true;
      }
      return false;
    };
    let fronts = null; // ctx.shops, which come late too
    const listFronts = () => {
      fronts = new Grid(16);
      for (const s of ctx.shops) { const r = Math.hypot(s.w / 2 + 1, BEFORE_SHOP); fronts.insert(s, s.x - r, s.z - r, s.x + r, s.z + r); }
    };
    const beforeShop = (x, z) => fronts?.at(x, z).some((s) => {
      const a = x - s.x, b = z - s.z, out = a * s.nx + b * s.nz;
      return out > -0.5 && out < BEFORE_SHOP && Math.abs(a * s.nz - b * s.nx) < s.w / 2 + 1;
    });
    const free = (x, z) => !(terrain.woodAt?.(x, z) > 0.5) && !pointInRing(x, z, SANDARNA_MOWN) && !terrain.rockAt(x, z) && !ctx.blockedAt(x, z) && !ctx.bridges?.inWater(x, z) /* where a pier lies over it */ && !ctx.farPaved?.(x, z) && !ctx.terraceAt?.(x, z) && !parked(x, z) && !onSquare(x, z) && !onTrack(x, z) && !(ctx.trackBedAt?.(x, z) > 0) && !onEdge(x, z) && !beforeShop(x, z) && !ctx.nearestRoad(x, z, 12, high)
      && !(ctx.nearestRoad(x, z, 13.1) && WIDTHS.some(([w, like]) => ctx.nearestRoad(x, z, w / 2 + CLEAR, like))) && !(ctx.streetDetails?.pavedAt?.(x, z) > 0);
    const tuftsIn = (bx, bz) => {
      const out = [], n = Math.round(BLOCK / STEP);
      if (!wild((bx + 0.5) * BLOCK, (bz + 0.5) * BLOCK, BLOCK * 0.75)) return out;
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
        const a = bx * n + i, b = bz * n + j, x = (a + hash(a, b, 1)) * BLOCK / n, z = (b + hash(a, b, 2)) * BLOCK / n, luck = hash(a, b, 3);
        const k = Math.sin(x * 0.31 + 2 * Math.sin(z * 0.17)) * Math.sin(z * 0.27 + 1.5 * Math.sin(x * 0.21)); // it grows in patches
        if (luck > 1.25 + k * 0.6) continue;
        const dense = wild(x, z, 0);
        if (!dense || luck > dense + k * 0.6 || !free(x, z)) continue; // none is none, also in the middle of a patch
        const dead = 0.45 + 0.45 * hash(a, b, 6);
        const heather = hash(a, b, 7) < 0.7 && onHeath(x, z);
        out.push({ x, z, s: (0.55 + 0.6 * hash(a, b, 4) + k * 0.2) * (heather ? 0.55 : 1), rot: 6.283 * hash(a, b, 5), colour: heather ? [0.1 + 0.05 * dead, 0.085 + 0.02 * dead, 0.05] : [0.12 + 0.2 * dead, 0.16 + 0.11 * dead, 0.05 + 0.055 * dead] });
      }
      return out;
    };

    let bays = ctx.baysAt, beds = ctx.trackBedAt, pavements = ctx.streetDetails?.pavedAt;
    const at = new THREE.Vector2(Infinity, 0), blocks = new Map(), to = level.reach + MOVE;
    const m = new THREE.Matrix4(), pos = new THREE.Vector3(), size = new THREE.Vector3(), turn = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), colour = new THREE.Color();
    ctx.onUpdate((dt) => {
      if (!terrain.woodAt || !ctx.trees) return;
      if (bays !== ctx.baysAt || beds !== ctx.trackBedAt || pavements !== ctx.streetDetails?.pavedAt) { // car parks, the ballast between tracks and the pavements are laid out later
        bays = ctx.baysAt; beds = ctx.trackBedAt; pavements = ctx.streetDetails?.pavedAt;
        blocks.clear(); at.x = Infinity;
      }
      if (!fronts && ctx.shops) { listFronts(); blocks.clear(); at.x = Infinity; }
      if (!edges && ctx.plotEdges) { listEdges(); blocks.clear(); at.x = Infinity; }
      const { x, y, z } = camera.position;
      if (y - ctx.heightAt(x, z) > MAX_ABOVE) { mesh.visible = false; at.x = Infinity; return; }
      if (Math.hypot(x - at.x, z - at.y) < MOVE) return;
      const found = [], end = performance.now() + (ctx.loading.active ? 50 : Math.max(1, dt * 60)); // a few new blocks per frame
      for (let bz = Math.floor((z - to) / BLOCK); bz <= (z + to) / BLOCK; bz++) for (let bx = Math.floor((x - to) / BLOCK); bx <= (x + to) / BLOCK; bx++) {
        const key = `${bx},${bz}`;
        let list = blocks.get(key);
        if (!list) {
          if (performance.now() > end) { ctx.loading.more(); return; }
          const was = ctx.placing;
          ctx.placing = true; // walls only: a car that passes would leave a gap, or hide the pavement beside it from streetDetails
          try { blocks.set(key, list = tuftsIn(bx, bz)); } finally { ctx.placing = was; }
        }
        for (const t of list) { const d = Math.hypot(t.x - x, t.z - z); if (d < to) found.push([d, t]); }
      }
      if (blocks.size > 1500) blocks.clear();
      at.set(x, z);
      if (found.length > level.tufts) found.sort((a, b) => a[0] - b[0]).length = level.tufts;
      found.forEach(([, t], i) => {
        mesh.setMatrixAt(i, m.compose(pos.set(t.x, ctx.heightAt(t.x, t.z) - 0.05, t.z), turn.setFromAxisAngle(Y, t.rot), size.setScalar(t.s)));
        mesh.setColorAt(i, colour.setRGB(...t.colour));
      });
      mesh.count = found.length;
      mesh.visible = found.length > 0;
      mesh.instanceMatrix.needsUpdate = mesh.instanceColor.needsUpdate = true;
    });
  },
};

/** m from the shore at Röda Sten, or Infinity on the side of the water. */
function rodaSten(x, z) {
  if (x > RODA_STEN.line[0][0] + 1 || x < RODA_STEN.line.at(-1)[0] || z < 1970 || z > 2060) return Infinity;
  let best = Infinity;
  RODA_STEN.line.forEach(([ax, az], i, all) => {
    const [bx, bz] = all[i + 1] ?? [ax, az], d = Math.sqrt(distSqToSegment(x, z, ax, az, bx, bz));
    if (d < best) best = (bx - ax) * (z - az) - (bz - az) * (x - ax) < 0 ? d : Infinity;
  });
  return best;
}

/** The edges of the small rivers with natural banks: [ax, az, bx, bz, nx, nz], n towards the land. The harbour and the moat have quays (bridges/shore.js). */
function addBanks(grid, water) {
  for (const w of water) {
    if (!w.r || (w.c !== 'river' && w.c !== 'stream')) continue;
    const r = flatToXZArray(w.r[0]);
    let area = 0, x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
    for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) {
      area += (r[j] * r[i + 1] - r[i] * r[j + 1]) / 2;
      x0 = Math.min(x0, r[i]); x1 = Math.max(x1, r[i]); z0 = Math.min(z0, r[i + 1]); z1 = Math.max(z1, r[i + 1]);
    }
    if (Math.abs(area) > 1e6 || Math.hypot((x0 + x1) / 2, (z0 + z1) / 2) < 700) continue;
    for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) {
      const dx = r[i] - r[j], dz = r[i + 1] - r[j + 1], l = Math.hypot(dx, dz) * Math.sign(area);
      if (l && !inParkHarbour((r[i] + r[j]) / 2, (r[i + 1] + r[j + 1]) / 2)) grid.insert([r[j], r[j + 1], r[i], r[i + 1], dz / l, -dx / l], Math.min(r[i], r[j]), Math.min(r[i + 1], r[j + 1]), Math.max(r[i], r[j]), Math.max(r[i + 1], r[j + 1]));
    }
  }
}

/** A tuft of tall grass, 1 m high: blades that bend outwards, some with a seed head. */
function tuft(THREE, blades) {
  const pos = [], nor = [], col = [];
  for (let i = 0; i < blades; i++) {
    const a = i * 2.4, out = 0.12 + 0.3 * hash(i, 1, 9), high = 0.6 + 0.4 * hash(i, 2, 9), w = 0.006 + 0.005 * hash(i, 3, 9), ox = Math.cos(a), oz = Math.sin(a), foot = 0.16 * hash(i, 4, 9);
    const p = (t) => [ox * (foot + out * t * t), high * (t - 0.12 * t * t), oz * (foot + out * t * t)];
    const [b, c, d] = [p(0), p(0.55), p(1)], at = (q, k) => [q[0] - oz * w * k, q[1], q[2] + ox * w * k];
    for (const [q, shade] of [[at(b, 1), 0.45], [at(b, -1), 0.45], [at(c, 0.9), 0.85], [at(b, -1), 0.45], [at(c, -0.9), 0.85], [at(c, 0.9), 0.85], [at(c, 0.9), 0.85], [at(c, -0.9), 0.85], [d, 1.25]]) {
      pos.push(...q); nor.push(ox * 0.3, 0.9, oz * 0.3); col.push(shade, shade, shade);
    }
  }
  const g = new THREE.BufferGeometry();
  for (const [name, list] of Object.entries({ position: pos, normal: nor, color: col })) g.setAttribute(name, new THREE.Float32BufferAttribute(list, 3));
  return g;
}

function grassMaterial(THREE, reach) {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  m.name = 'tall-grass';
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      #ifdef USE_INSTANCING
      float away = distance(instanceMatrix[3].xyz, cameraPosition);
      transformed.xz *= 1.0 + away * 0.08; // thinner than a pixel otherwise
      transformed *= smoothstep(${reach.toFixed(1)}, ${(reach * 0.7).toFixed(1)}, away);
      #endif`);
    s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;');
  };
  return m;
}
