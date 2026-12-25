// Avenyn's white dome lamps: one row over the middle of the street, on the span wires that hold up the tram wires
// (docs/reference/street-furniture-and-lamps.md). catenary.js says where those pass between the two tracks.
import { flatToXZArray, distSqToSegment } from '../core/geo.js';
import { WIDE } from '../core/street-stone.js';
import { announce } from './sky-hung-lamps.js';
import { domeGeo } from './street-models.js';

const BESIDE = 14;  // m from the tracks to the middle of a carriageway with the street's name
const APART = 12;   // m, at least, between two lamps
const DROP = 0.42;  // m from the wire to the light
const VIEW = 420;   // m

export default {
  name: 'dome-lamps',
  order: 47,
  async init(ctx) {
    const { segments } = await ctx.load('roads');
    let done = false;
    ctx.onUpdate(() => {
      if (done || !ctx.tramSpans || !ctx.lampHeads) return;
      ctx.spare(() => { done = true; hang(ctx, segments); return true; });
    });
  },
};

function hang(ctx, segments) {
  const lines = segments.filter((s) => s.t === 'road' && s.c === 'residential' && WIDE.has(s.n)).map((s) => flatToXZArray(s.p));
  const along = ({ x, z, nx, nz }) => lines.some((p) => {
    for (let i = 0; i + 3 < p.length; i += 2) {
      const dx = p[i + 2] - p[i], dz = p[i + 3] - p[i + 1];
      if (Math.abs(dx * nx + dz * nz) < 0.4 * Math.hypot(dx, dz) && distSqToSegment(x, z, p[i], p[i + 1], p[i + 2], p[i + 3]) < BESIDE * BESIDE) return true;
    }
    return false;
  });
  const lamps = [];
  for (const s of ctx.tramSpans) {
    if (!along(s) || lamps.some((l) => Math.hypot(l.x - s.x, l.z - s.z) < APART)) continue;
    lamps.push({ x: s.x, y: s.y - DROP, z: s.z, up: 0, rot: Math.atan2(s.nx, s.nz) });
  }
  ctx.stats.domeLamps = lamps.length;
  if (!lamps.length) return;
  const { THREE } = ctx, o = new THREE.Object3D();
  const mesh = new THREE.InstancedMesh(domeGeo(THREE), new THREE.MeshLambertMaterial({ vertexColors: true }), lamps.length);
  mesh.name = 'dome-lamps';
  lamps.forEach((l, i) => { o.position.set(l.x, l.y, l.z); o.updateMatrix(); mesh.setMatrixAt(i, o.matrix); });
  mesh.computeBoundingSphere();
  mesh.matrixAutoUpdate = false; mesh.userData.maxDist = VIEW;
  ctx.prepare(mesh, true);
  ctx.scene.add(mesh);
  announce(ctx, lamps);
}
