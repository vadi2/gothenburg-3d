// Bridges and pipes from hall to hall at the car works in Torslanda, on legs, and the gates, doors and windows of its smaller halls: src/yards/works-bridges.js.
import { BRIDGES, FRONTS, SHAFTS } from '../yards/works-bridges.js';
import { model } from './street-models.js';
import { slim } from '../yards/slim.js';

const SUNK = 0.5;                                      // m: how deep a leg goes into the ground, which slopes
const LEG = 0.26, STEEL = '#6f777b', JOINT = 5;        // m: how thick a leg is, and how far apart the joints of a covered bridge are
const PIPES = [[-0.3, 0.34, '#c3c8c9'], [0.06, 0.26, '#a9b0b2'], [0.34, 0.2, '#d5d8d6']]; // how far beside the middle of a rack (as a part of its width), how thick, m, and the colour
const GATE = '#c6cbcb', RIB = '#a4abad', DOOR = '#59656c', FRAME = '#e3e5e2', GLASS = '#2c363c';
const APART = 14;                                      // m from gate to gate in a long wall

export default {
  name: 'works-bridges',
  order: 62, // after the yards
  init(ctx) {
    if (!ctx.outskirtsBuilding) return; // no ground there
    ctx.later('works-bridges', async ({ add, until }) => {
      await until(() => !ctx.outskirtsBuilding);
      if (!ctx.terrain?.drawnAt) throw new Error('no ground beyond the map');
      const { THREE } = ctx, high = ctx.terrain.drawnAt, parts = [], legs = [];
      for (const bridge of BRIDGES) span(THREE, high, bridge, parts, legs);
      for (const [x, z, long, wide, tall, colour] of SHAFTS) {
        parts.push([new THREE.BoxGeometry(long, tall + SUNK, wide).translate(x, high(x, z) + (tall - SUNK) / 2, z), colour]);
        const [l, w] = [long / 2, wide / 2];
        ctx.addCollider(Float64Array.from([x - l, z - w, x + l, z - w, x + l, z + w, x - l, z + w]), 'landmark');
      }
      for (const house of FRONTS) front(THREE, high, house, parts);
      ctx.posts?.push({ kind: 'post', items: legs, parts: () => [[0, 0, 0, 0, LEG / 2]] });
      const mesh = new THREE.Mesh(model(THREE, parts), new THREE.MeshLambertMaterial({ vertexColors: true }));
      mesh.name = 'works-bridges';
      mesh.castShadow = mesh.receiveShadow = true;
      await add(slim(mesh));
      ctx.stats.worksBridges = BRIDGES.length;
    }, { standard: true });
  },
};

/** One bridge or rack: straight pieces from point to point, and legs at the points. */
function span(THREE, high, { wide, tall, colour, line }, parts, legs) {
  const at = line.map(([x, z, up]) => new THREE.Vector3(x, high(x, z) + up, z));
  for (let i = 1; i < at.length; i++) {
    const a = at[i - 1], b = at[i], way = b.clone().sub(a), long = way.length(), turn = Math.atan2(-way.z, way.x), rise = Math.asin(way.y / long), middle = a.clone().add(b).divideScalar(2);
    /** A box along the way: how long, tall and wide, and where its middle is, along, above the underside and across. */
    const put = (l, h, w, u, v, s, hue) => parts.push([new THREE.BoxGeometry(l, h, w).translate(u, v, s).rotateZ(rise).rotateY(turn).translate(middle.x, middle.y, middle.z), hue]);
    const bend = (k) => (k > 0 && k < line.length - 1 ? wide / 2 : 0), before = bend(i - 1), after = bend(i), l = long + before + after, u = (after - before) / 2; // so that two pieces close the corner between them
    if (tall) {
      put(l, tall, wide, u, tall / 2, 0, colour);
      const n = Math.max(1, Math.round(long / JOINT));
      for (let k = 0; k <= n; k++) put(0.12, tall + 0.1, wide + 0.1, (k / n - 0.5) * long, tall / 2, 0, colour);
      for (const s of [-1, 1]) put(l, 0.3, 0.12, u, 0.1, (s * wide) / 2, STEEL);
    } else {
      for (const s of [-1, 1]) for (const v of [0.12, 1]) put(l, v < 1 ? 0.24 : 0.12, 0.12, u, v, s * (wide / 2 - 0.06), STEEL);
      const n = Math.max(1, Math.round(long / 2.5));
      for (let k = 0; k <= n; k++) {
        put(0.12, 0.12, wide, (k / n - 0.5) * long, 0.2, 0, STEEL);
        for (const s of [-1, 1]) put(0.1, 0.9, 0.1, (k / n - 0.5) * long, 0.55, s * (wide / 2 - 0.06), STEEL);
      }
      for (const [s, thick, hue] of PIPES) put(l, thick, thick, u, 0.26 + thick / 2, s * wide, hue);
    }
  }
  line.forEach(([x, z, , stands = 1], i) => {
    if (!stands) return;
    const a = at[Math.max(i - 1, 0)], b = at[Math.min(i + 1, at.length - 1)], turn = Math.atan2(a.z - b.z, b.x - a.x), top = at[i].y, half = wide / 2 - LEG / 2;
    let foot = Infinity;
    for (const s of [-1, 1]) {
      const px = x + Math.sin(turn) * s * half, pz = z + Math.cos(turn) * s * half, low = high(px, pz);
      foot = Math.min(foot, low);
      parts.push([new THREE.BoxGeometry(LEG, top - low + SUNK, LEG).rotateY(turn).translate(px, (top + low - SUNK) / 2, pz), STEEL]);
      legs.push({ x: px, z: pz });
    }
    const tie = (h, slope, y) => parts.push([new THREE.BoxGeometry(0.14, h, 2 * half / Math.cos(slope)).rotateX(slope).rotateY(turn).translate(x, y, z), STEEL]);
    tie(0.3, 0, top - 0.15);
    if (top - foot > 4.4) for (const s of [-1, 1]) tie(0.1, s * Math.atan2(1.4, 2 * half), top - 1.1); // braced, high enough to ride under
  });
}

/** What the walls of one hall have. The hall begins as high on the slope as buildings/extrude.js puts it. */
function front(THREE, high, [tall, walls], parts) {
  const ground = walls.flatMap(([x0, z0, x1, z1]) => [high(x0, z0), high(x1, z1)]), low = Math.min(...ground), drop = Math.max(...ground) - low;
  const eaves = low + (drop < 2 ? drop : Math.min(Math.max(2, 0.6 * drop), 5)) + tall;
  for (const [x0, z0, x1, z1, kind] of walls) {
    const long = Math.hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / long, uz = (z1 - z0) / long, turn = Math.atan2(-uz, ux), under = (s) => high(x0 + ux * s, z0 + uz * s);
    const put = (s, y, w, h, deep, hue) => parts.push([new THREE.BoxGeometry(w, h, deep).translate(0, 0, deep / 2 - 0.02).rotateY(turn).translate(x0 + ux * s, y, z0 + uz * s), hue]);
    const taken = [];
    const room = (s, w) => s - w / 2 > 0.3 && s + w / 2 < long - 0.3 && taken.every(([a, b]) => s + w / 2 < a || s - w / 2 > b);
    /** Something one goes or drives through: its frame, its leaf, and the ribs of a gate. */
    const opening = (s, w, most, hue) => {
      const foot = Math.max(under(s - w / 2), under(s + w / 2)), h = Math.min(most, eaves - foot - 0.45);
      if (h < 2 || !room(s, w)) return;
      taken.push([s - w / 2 - 0.4, s + w / 2 + 0.4]);
      put(s, foot + h / 2 - 0.15, w + 0.24, h + 0.54, 0.07, FRAME);
      put(s, foot + h / 2 - 0.2, w, h + 0.4, 0.1, hue);
      if (hue === GATE) for (let y = 0.5; y < h; y += 0.5) put(s, foot + y, w, 0.04, 0.12, RIB);
    };
    if (kind === 2) {
      const w = Math.min(3.6, long - 0.8), n = Math.max(1, Math.round(long / APART)), aside = n === 1 && long > w + 2.4 ? 0.9 : 0;
      for (let k = 0; k < n; k++) opening(((k + 0.5) / n) * long - aside, w, tall > 3.4 ? 3.6 : 2.4, GATE);
      opening(n === 1 ? long / 2 - aside + w / 2 + 1.2 : long / n, 0.95, 2.1, DOOR);
    } else if (kind === 1) opening(Math.min(long * 0.25, 3), 0.95, 2.1, DOOR);
    const n = Math.floor(long / 3.6), y = Math.min(eaves - 1.1, Math.max(under(0), under(long)) + 2.1); // all windows of a wall at one height
    for (let k = 0; k < n; k++) {
      const s = ((k + 0.5) / n) * long, foot = Math.max(under(s - 0.6), under(s + 0.6));
      if (!room(s, 1.5) || y < foot + 1.2) continue;
      put(s, y, 1.44, 0.94, 0.05, FRAME);
      put(s, y, 1.3, 0.8, 0.07, GLASS);
    }
  }
}
