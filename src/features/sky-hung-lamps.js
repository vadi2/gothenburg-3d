// Lamps that hang on wires between the houses. In the inner city many streets are lit this way, but the
// open data only knows lamps on poles, so those streets were black at night. Wherever a built-up street
// has no mapped lamp nearby and a house on both sides to hold a wire, one is hung over the middle.
// Placed in slices after `ready`, once furniture.js knows where the mapped lamps are.
import { flatToXZArray } from '../core/geo.js';
import { Grid } from '../core/spatial.js';
import { slice } from './street-index.js';
import { model, cyl } from './street-models.js';
import { wireMaterial } from './catenary.js';

const STREETS = new Set(['pedestrian', 'living_street', 'residential', 'unclassified', 'tertiary', 'secondary']);
const APART = 26, STEP = 6;       // m between lamps, m between the places tried
const SIDE = 22, SPAN = 34;       // m from the street's centreline to a house, longest wire
const WALL = 80;                  // dm; lower houses cannot hold a wire
const HOOK = 7.7, LIGHT = 6.7;    // m above the street: end of the wire, and the light (tram wires hang at 5.5)
const TILE = 300, WIRE_VIEW = 260, LAMP_VIEW = 420; // m

export default {
  name: 'hung-lamps',
  order: 46,
  async init(ctx) {
    const { segments } = await ctx.load('roads');
    let work = null, done = false;
    ctx.onUpdate((dt) => {
      if (done || !(work ||= ctx.lampHeads && hang(ctx, segments))) return;
      const t0 = performance.now();
      try {
        while (!done && performance.now() - t0 < slice(dt)) done = work.next().done;
      } catch (err) {
        console.error('[feature hung-lamps]', err);
        done = true;
      }
    });
  },
};

function* hang(ctx, segments) {
  const mapped = ctx.lampHeads, taken = new Grid(APART), lamps = [];
  for (let i = 0; i < mapped.length; i += 3) {
    taken.insert([mapped[i], mapped[i + 2]], mapped[i], mapped[i + 2], mapped[i], mapped[i + 2]);
    if (i % 9000 === 8997) yield;
  }
  const lit = (x, z) => {
    for (const p of taken.near(x, z, APART)) if ((p[0] - x) ** 2 + (p[1] - z) ** 2 < APART * APART) return true;
    return false;
  };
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
        if (lit(x, z)) continue;
        const lamp = between(ctx, x, z, -uz, ux);
        if (!lamp || lit(lamp.x, lamp.z)) continue;
        lamps.push(lamp);
        taken.insert([lamp.x, lamp.z], lamp.x, lamp.z, lamp.x, lamp.z);
      }
      next -= len;
    }
  }
  yield* draw(ctx, lamps);
  // Added at the end: whoever reads these keeps the numbers of the mapped lamps.
  const heads = new Float32Array(mapped.length + lamps.length * 3), dirs = new Float32Array(heads.length / 3);
  heads.set(mapped); dirs.set(ctx.lampDirs);
  lamps.forEach((l, k) => { heads.set([l.x, l.y + LIGHT, l.z], mapped.length + 3 * k); dirs[mapped.length / 3 + k] = l.rot; });
  ctx.lampDirs = dirs; ctx.lampHeads = heads;
  ctx.stats.hungLamps = lamps.length;
}

/** A lamp halfway between the houses on either side of x,z, looking along the unit vector n; null without them. */
function between(ctx, x, z, nx, nz) {
  if (ctx.blockedAt(x, z)) return null;
  const a = wall(ctx, x, z, nx, nz);
  const b = a && wall(ctx, x, z, -nx, -nz);
  if (!b || a + b > SPAN) return null;
  const m = (a - b) / 2, cx = x + nx * m, cz = z + nz * m;
  return { x: cx, z: cz, y: ctx.heightAt(cx, cz), nx, nz, half: (a + b) / 2, rot: Math.atan2(nx, nz) };
}

/** Distance to the first house, 0 if there is none or it is too low. */
function wall(ctx, x, z, nx, nz) {
  const house = (d) => { const c = ctx.blockedAt(x + nx * d, z + nz * d); return c?.kind === 'building' ? c : null; };
  for (let d = 1.5; d <= SIDE; d += 1.5) {
    const c = house(d);
    if (!c) continue;
    if (!(c.data?.h >= WALL) || c.data.mh) return 0;
    let lo = d - 1.5, hi = d;
    for (let k = 0; k < 5; k++) { const m = (lo + hi) / 2; if (house(m)) hi = m; else lo = m; }
    return hi;
  }
  return 0;
}

function* draw(ctx, lamps) {
  const { THREE } = ctx, group = new THREE.Group(), tiles = new Map();
  group.name = 'hung-lamps';
  for (const l of lamps) {
    const k = `${Math.floor(l.x / TILE)},${Math.floor(l.z / TILE)}`;
    if (!tiles.has(k)) tiles.set(k, []);
    tiles.get(k).push(l);
  }
  const wire = wireMaterial(ctx), paint = new THREE.MeshLambertMaterial({ vertexColors: true });
  const shade = shadeGeo(THREE), o = new THREE.Object3D();
  const add = (mesh, reach) => { mesh.matrixAutoUpdate = false; mesh.userData.maxDist = reach; group.add(mesh); };
  for (const list of tiles.values()) {
    yield;
    const shades = new THREE.InstancedMesh(shade, paint, list.length), ends = [], box = new THREE.Box3();
    list.forEach((l, i) => {
      o.position.set(l.x, l.y + LIGHT, l.z); o.updateMatrix();
      shades.setMatrixAt(i, o.matrix);
      for (const k of [-l.half, l.half]) {
        const end = [l.x + l.nx * k, l.y + HOOK, l.z + l.nz * k];
        ends.push(l.x, l.y + LIGHT + 0.42, l.z, ...end, 0.012);
        box.expandByPoint(o.position.set(...end));
      }
    });
    shades.computeBoundingSphere();
    add(shades, LAMP_VIEW);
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
