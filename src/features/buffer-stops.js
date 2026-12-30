// Buffer stops where a railway track ends (T24): a frame of old rails with a wooden beam across, at the height of the
// buffers. Placed once the city runs; one instanced mesh for all of them.
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { flatToXZArray } from '../core/geo.js';

const BACK = 1.1;    // m from the end of the rails to the beam
const EDGE = 60;     // m: tracks that end this close to the edge of the map go on beyond it
const REACH = 500;   // m to which they are drawn
const WALK = new Set(['footway', 'path', 'pedestrian', 'steps', 'bridleway', 'track', 'cycleway']);
const key = (p, i) => `${Math.round(p[i])},${Math.round(p[i + 1])}`;

export default {
  name: 'buffer-stops',
  order: 53,
  async init(ctx) {
    const { segments } = await ctx.load('roads');
    let placed = false;
    ctx.onUpdate(() => {
      if (placed) return;
      placed = true;
      const items = ends(ctx, segments);
      ctx.stats.bufferStops = items.length;
      if (!items.length) return;
      const { THREE } = ctx, mesh = new THREE.InstancedMesh(shape(THREE), new THREE.MeshLambertMaterial({ vertexColors: true, name: 'buffer-stops' }), items.length);
      const m = new THREE.Matrix4();
      items.forEach((t, i) => mesh.setMatrixAt(i, m.makeRotationY(t.rot).setPosition(t.x, t.y, t.z)));
      mesh.name = 'buffer-stops';
      mesh.castShadow = mesh.receiveShadow = true;
      mesh.computeBoundingSphere();
      mesh.userData.maxDist = REACH;
      ctx.scene.add(mesh);
      ctx.posts.push({ kind: 'buffer-stop', items, parts: [[-1.2, 0, 1.2, 0, 0.2]] });
    });
  },
};

/** Where tracks stop on open ground: { x, z, y, rot }, the track coming from +z. */
function ends(ctx, segments) {
  const tracks = segments.filter((s) => s.t === 'rail' && (s.c === 'standard_gauge' || s.c === 'unknown'));
  const joints = new Map();
  let west = Infinity, east = -Infinity, south = Infinity, north = -Infinity;
  for (const { p } of tracks) for (let i = 0; i < p.length; i += 2) {
    joints.set(key(p, i), (joints.get(key(p, i)) ?? 0) + 1);
    west = Math.min(west, p[i]); east = Math.max(east, p[i]); south = Math.min(south, p[i + 1]); north = Math.max(north, p[i + 1]);
  }
  const ground = ctx.groundAt ?? ctx.heightAt, out = [];
  for (const s of tracks) {
    if (s.tu || s.br) continue;
    for (const first of [true, false]) {
      const { p } = s, i = first ? 0 : p.length - 2;
      if (joints.get(key(p, i)) > 1) continue;
      if (Math.min(p[i] - west, east - p[i], p[i + 1] - south, north - p[i + 1]) < EDGE * 10) continue;
      if (ctx.trackEnds?.some((e) => Math.hypot(p[i] / 10 - e.x, -p[i + 1] / 10 - e.z) < e.r)) continue; // at a turntable, or inside the house behind it
      const line = flatToXZArray(p), at = first ? 0 : line.length - 2, next = first ? 2 : -2;
      const dx = line[at + next] - line[at], dz = line[at + next + 1] - line[at + 1], l = Math.hypot(dx, dz);
      if (l < BACK) continue;
      const x = line[at] + dx / l * BACK, z = line[at + 1] + dz / l * BACK;
      if (ctx.blockedAt(x, z) || ctx.bridges?.trackAt('standard_gauge', x, z)) continue;
      const road = ctx.nearestRoad(x, z, 16, (r) => !(r.level < 0) && !WALK.has(r.cls)), path = ctx.nearestRoad(x, z, 4, (r) => WALK.has(r.cls));
      if ((road && road.dist < road.seg.width / 2 + 1.3) || (path && path.dist < path.seg.width / 2)) continue; // it goes on in the street
      if ([...out, ...(ctx.trainPlatforms?.stops ?? [])].some((o) => Math.hypot(o.x - x, o.z - z) < 2.6)) continue; // two tracks that meet in one end, or train-platforms.js has its own there
      out.push({ x, z, y: ground(x, z) + 0.2, rot: Math.atan2(dx, dz) });
    }
  }
  return out;
}

/** One buffer stop in its own metres: rails at y = 0, trains come from +z. */
function shape(THREE) {
  const parts = [];
  const bar = (color, [ax, ay, az], [bx, by, bz], w, h) => {
    const d = new THREE.Vector3(bx - ax, by - ay, bz - az), g = new THREE.BoxGeometry(w, h, d.length());
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), d.normalize()));
    g.translate((ax + bx) / 2, (ay + by) / 2, (az + bz) / 2);
    const c = new THREE.Color(color), n = g.attributes.position.count;
    g.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: n }, () => [c.r, c.g, c.b]).flat(), 3));
    parts.push(g);
  };
  for (const x of [-0.75, 0.75]) {
    bar('#4a3a30', [x, -0.1, -0.1], [x, 1.25, -0.1], 0.13, 0.13);  // upright, two raking struts
    bar('#4a3a30', [x, 0.05, -1.0], [x, 1.1, -0.12], 0.1, 0.12);
    bar('#4a3a30', [x, 0.03, 1.5], [x, 0.9, -0.05], 0.07, 0.12);
  }
  bar('#6b5a47', [-1.25, 1.05, 0.05], [1.25, 1.05, 0.05], 0.18, 0.32); // the beam, two buffer plates with worn red paint
  for (const x of [-0.88, 0.88]) bar('#8a3a30', [x, 1.05, 0.13], [x, 1.05, 0.2], 0.4, 0.34);
  for (const x of [-0.45, 0, 0.45]) bar('#c9c7bd', [x - 0.1, 1.05, 0.142], [x + 0.1, 1.05, 0.142], 0.012, 0.3); // white fields
  return mergeGeometries(parts);
}
