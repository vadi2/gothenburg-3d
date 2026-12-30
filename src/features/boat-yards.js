// The boats that stand on land in the western harbours and beside Hisingsbron: Långedrag's northern yard, Hinsholmskilen's big yard, the row along its road and two boats at the beach, and Fiskebäck.
// Where each one stands, how long it is and what covers it is read off the aerial photo of April 2025 (pipeline/boat_yards.py).
// Four models, each an InstancedMesh, which core/perf.js cuts into squares and leaves out far away.
import { mergeGeometries, toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import boats from '../yards/boat-yards.json';
import { boatMaterial, kit } from './boats.js';

const KEEL = 7.6;    // m; a longer boat is a sailing boat with a keel (as SAIL in the pipeline)
const COVERED = 1;
const WOOD = '#8b7350', STEEL = '#5d6468', RED_LEAD = '#7a3a33', DARK = '#26384f';

export default {
  name: 'boat-yards',
  order: 62, // after the ground beyond the map, as far-paving.js
  init(ctx) {
    if (!ctx.outskirtsBuilding) return; // no ground there
    ctx.boatsOnLand = null; // terrain-yards.js waits for them: it puts its containers and heaps where nothing stands
    ctx.later('boat-yards', async ({ add, until }) => {
      try {
        await until(() => !ctx.outskirtsBuilding);
        if (!ctx.terrain?.drawnAt) throw new Error('no ground beyond the map');
        const { THREE } = ctx, high = ctx.terrain.drawnAt, still = { value: 0 };
        const models = [smallBoat(THREE, false), smallBoat(THREE, true), keelBoat(THREE, false), keelBoat(THREE, true)];
        const material = boatMaterial(THREE, still, still, 0);
        const group = new THREE.Group(), at = new THREE.Object3D(), tint = new THREE.Color();
        group.name = 'boat-yards';
        models.forEach(({ geometry, length }, m) => {
          const list = boats.filter(([, , , size, kind]) => (size > KEEL ? 2 : 0) + (kind === COVERED ? 1 : 0) === m);
          const mesh = new THREE.InstancedMesh(geometry, material, list.length);
          list.forEach(([x, z, heading, size, , colour], i) => {
            const s = size / length;
            at.position.set(x, high(x, z), z);
            at.rotation.y = heading;
            at.scale.set(m < 2 ? 0.9 * s : s, 0.4 + 0.6 * s, s); // small ones as slim as their rows are tight; a longer boat is not as much higher
            at.updateMatrix();
            mesh.setMatrixAt(i, at.matrix);
            mesh.setColorAt(i, tint.set(colour));
          });
          mesh.name = 'boats-on-land';
          mesh.castShadow = mesh.receiveShadow = true;
          group.add(mesh);
        });
        ctx.posts.push({ kind: 'boat-yard', items: boats.map(([x, z, rot, size]) => ({ x, z, rot, size })), parts: ({ size }) => [[0, -0.36 * size, 0, 0.36 * size, 0.14 * size]] });
        ctx.boatsOnLand = boats;
        await add(group);
        ctx.stats.boatsOnLand = boats.length;
      } finally { ctx.boatsOnLand ??= []; } // without them, too, or the yards would stay empty
    }, { standard: true });
  },
};

/** The hull's outline from above and its height, for a tent over it: [z, half width, gunwale]. */
const SMALL = faired([[-3.1, 1.02, 0.8], [-1, 1.2, 0.84], [1.0, 1.1, 0.94], [2.4, 0.66, 1.06], [3.4, 0.04, 1.18]]);
const LONG = faired([[-4.9, 0.95, 0.98], [-2.6, 1.42, 0.95], [0.4, 1.56, 1.0], [2.9, 0.98, 1.14], [5, 0.04, 1.34]]);

/** Four frames for each one, on a curve through them all: hulls have no corners. */
function faired(st) {
  const at = (k) => st[Math.max(0, Math.min(st.length - 1, k))], out = [];
  for (let i = 0; i < st.length - 1; i++) for (let q = 0; q < 4; q++) {
    const u = q / 4, [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    out.push(b.map((v, n) => v + 0.5 * u * (c[n] - a[n] + u * (2 * a[n] - 5 * v + 4 * c[n] - d[n] + u * (3 * (v - c[n]) + d[n] - a[n])))));
  }
  return [...out, st.at(-1)];
}

/** How far the stem and the cloth over it lie back at height y. */
const rake = (outline, y, z) => Math.max(0, (outline.at(-1)[2] - y) * 0.6 * (z / outline.at(-1)[0] - 0.4));

/** The hull of `outline`, its bottom rising towards both ends and its stem raked, with round shading. */
function hull(THREE, outline, options) {
  const k = kit(THREE), end = outline.at(-1)[0];
  k.hull(outline, { tint: 0, ...options });
  const g = k.done(), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i), z = p.getZ(i), f = z / end;
    if (y < 0) p.setY(i, y * (1 - 0.8 * f * f * f * f));
    p.setZ(i, z - rake(outline, y, z));
  }
  return toCreasedNormals(g, 0.6);
}

/** A motor boat of 6.8 m on trestles. */
function smallBoat(THREE, covered) {
  const k = kit(THREE);
  const body = hull(THREE, SMALL, { below: 0.42, flare: 0.6, band: '#f4f2ec', deckHex: '#d9d4c8', bottom: [0.02, DARK] });
  k.box(0.1, 0.16, 4.6, 0, -0.56, -0.3, DARK);
  if (!covered) {
    k.box(1.5, 0.36, 1.9, 0, 0.88, 0.9, '#f4f2ec');
    k.box(1.6, 0.46, 0.08, 0, 1.2, 0, '#3a4a55');
    for (const s of [-1, 1]) k.box(0.05, 0.36, 0.9, s * 0.8, 1.2, -0.4, '#3a4a55');
    k.box(1.7, 0.3, 0.5, 0, 0.8, -2.3, '#5c6a78');
    k.box(0.38, 0.9, 0.46, 0, 0.35, -3.25, '#23282c'); // outboard
  }
  for (const z of [-1.9, 1.1]) {
    k.box(1.9, 0.14, 0.16, 0, -0.98, z, WOOD);
    k.box(0.24, 0.3, 0.24, 0, -0.84, z, WOOD);
    for (const s of [-1, 1]) k.pole(0.05, [s * 0.9, -0.95, z], [s * 0.72, -0.05, z], WOOD);
  }
  return stood(k, body, covered && tent(THREE, SMALL, 0.3, 0.75), 0.98, 6.8);
}

/** A sailing boat of 10 m on its keel, held by a steel cradle, its mast laid by. */
function keelBoat(THREE, covered) {
  const k = kit(THREE);
  const paint = covered ? DARK : RED_LEAD, body = hull(THREE, LONG, { below: 0.62, flare: 0.45, band: '#e9e8e2', deckHex: '#dcd8cd', bottom: [0.06, paint] });
  k.box(0.18, 0.95, 1.9, 0, -1.42, 0.2, paint); // keel
  k.box(0.09, 1.1, 0.5, 0, -1.1, -4, paint);    // rudder
  if (!covered) {
    k.box(1.5, 0.36, 3.6, 0, 0.96, 0.5, '#f1efe8');
    for (const s of [-1, 1]) k.box(0.04, 0.15, 2.5, s * 0.75, 1.08, 0.4, '#2a3b47');
    k.box(1.2, 0.05, 1.9, 0, 0.98, -3, '#7a6a55'); // cockpit
    k.box(0.6, 0.05, 0.6, 0, 1.0, 3.1, '#3a4a55'); // hatch
    for (const s of [-1, 1]) for (const [z, w] of [[-4.6, 0.9], [-2, 1.4], [0.6, 1.5], [3, 0.92]]) k.pole(0.018, [s * w, 1, z], [s * w, 1.6, z], '#c9ced0');
  }
  for (const z of [-1.7, 1.7]) {
    k.box(2.3, 0.1, 0.12, 0, -1.47, z, STEEL);
    for (const s of [-1, 1]) k.pole(0.045, [s * 1.1, -1.45, z], [s * 0.95, 0.1, z], STEEL);
  }
  for (const s of [-1, 1]) k.box(0.1, 0.1, 3.5, s * 1.1, -1.47, 0, STEEL);
  return stood(k, body, covered && tent(THREE, LONG, 0.2, 0.85), 1.47, 10);
}

/** A cover over the whole boat: a ridge from stern to bow, the cloth down over the gunwale to `hem`. It takes the colour of the boat. */
function tent(THREE, outline, hem, rise) {
  const o = [], quad = (a, b, c, d) => o.push(...a, ...b, ...c, ...c, ...b, ...d);
  const section = ([z, w, y], i, all) => {
    const up = Math.min(1, 0.6 + 0.1 * i, 0.12 + 0.11 * (all.length - 1 - i)), side = w + 0.05;
    return [[side * 0.94, hem, z], [side, y + 0.04, z], [side * 0.5, y + rise * 0.62 * up, z], [0, y + rise * up, z]];
  };
  const st = outline.map(section);
  for (const p of st[0]) p[2] -= 0.08; // clear of the stern
  for (const p of st.flat()) p[2] -= rake(outline, p[1], p[2]);
  for (const s of [-1, 1]) {
    const P = ([x, y, z]) => [s * x, y, z];
    for (let i = 0; i < st.length - 1; i++) for (let j = 0; j < 3; j++) {
      const a = P(st[i][j]), b = P(st[i + 1][j]), c = P(st[i][j + 1]), d = P(st[i + 1][j + 1]);
      if (s > 0) quad(b, a, d, c); else quad(a, b, c, d);
    }
    for (let j = 0; j < 3; j++) { // the stern
      const a = P(st[0][j]), b = P(st[0][j + 1]), c = [0, a[1], a[2]], d = [0, b[1], b[2]];
      if (s > 0) quad(a, c, b, d); else quad(c, a, d, b);
    }
  }
  const g = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(o, 3)), n = o.length / 3;
  g.computeVertexNormals();
  g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(3 * n).fill(1), 3));
  g.setAttribute('aTint', new THREE.BufferAttribute(new Float32Array(n).fill(1), 1));
  return toCreasedNormals(g, 0.5);
}

const stood = (k, body, cover, up, length) => ({ geometry: mergeGeometries([body, k.done(), ...(cover ? [cover] : [])]).translate(0, up, 0), length });
