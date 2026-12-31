// Close-up trees: a real branch skeleton with cards of leaves on it, used for the trees around the camera in Cinematic.
// Plain geometry; the leaves are photographed (pipeline/build_leaf_cards.py). trees.js places, lights and fades them.
import { rng } from '../../core/geo.js';

// Crown per species, in metres: ellipsoid [centre height, radius, half height], where branching starts and ends,
// how steeply limbs climb, and the number and size of the leaf cards. Sized like the models used further away.
const SHAPE = [
  { seed: 11, crown: [6.3, 2.9, 3.5], stem: [0.25, 8.6], limbs: [3.9, 8, 15], rise: 0.75, clusters: 125, card: [1.3, 1.9], bend: 0.12, droop: 0.1 },
  { seed: 29, crown: [6.9, 1.7, 4.2], stem: [0.16, 10.4], limbs: [3.7, 9.8, 17], rise: 0.9, clusters: 105, card: [0.95, 1.5], bend: 0.16, droop: 0.45 },
  null, // spruce, see below
  // A lime that forks low into thick limbs and carries its leaves in layers, with sky between them, as along Avenyn.
  { seed: 57, crown: [6.5, 3.3, 3.7], stem: [0.27, 6.4], limbs: [2.5, 5.4, 9], rise: 1.15, clusters: 128, card: [1.25, 1.95], bend: 0.2, droop: 0.32, limb: 0.62, gaps: 0.3, fork: 0.5 },
  // A tree that had room, in a park or at the edge of a wood: taller than wide, widest low, and leaves down to where the deer reach.
  { seed: 83, crown: [5.45, 3.3, 4.55], stem: [0.26, 8.8], limbs: [1.5, 8.6, 26], rise: 0.62, clusters: 250, card: [1.35, 2.0], bend: 0.14, droop: 0.15, limb: 0.4, gaps: 0.16, fork: 0.2, egg: 0.2, lobes: 13, down: 1.86, tufts: 0.9 },
  // An ash or a maple among others: a high oval of a few steep boughs.
  { seed: 101, crown: [6.2, 2.75, 3.9], stem: [0.23, 9], limbs: [2.4, 8.9, 21], rise: 1.1, clusters: 185, card: [1.3, 1.9], bend: 0.18, droop: 0.12, limb: 0.46, gaps: 0.24, fork: 0.3, egg: 0.05, lobes: 11, down: 1.6 },
  // An old Scots pine: a bare stem, and high up a few crooked boughs that carry loose tufts of needles, with sky between them. leaf: twigs with needles.
  { seed: 131, crown: [7.55, 3.1, 2.35], stem: [0.21, 9.3], limbs: [5.4, 9.1, 13], rise: 0.45, clusters: 150, card: [0.7, 1.15], bend: 0.17, droop: -0.05, limb: 0.42, gaps: 0.36, fork: 0.3, lobes: 7, down: 1.7, tufts: 0.9, leaf: 2 },
  // A maple, an oak or an elm in the middle of a wood: it grew up to the light, so a slim stem that leans, bare to the first steep boughs, and a small high crown.
  { seed: 173, crown: [7.25, 2.6, 2.75], stem: [0.125, 9.3], limbs: [4.3, 9.1, 15], rise: 1.15, clusters: 135, card: [1.2, 1.8], bend: 0.12, lean: 0.075, droop: 0.12, limb: 0.5, gaps: 0.32, fork: 0.35, lobes: 9, down: 1.7, tufts: 0.9 },
];
export const LINDEN = 0, BIRCH = 1, SPRUCE = 2;
export const LIMB = -3, SEAM = -Math.PI / 2; // see closeGeometry(); the bark of a limb meets on its upper side
export const TOP = [9.95, 11.2, 11.6]; // m, height at size 1
export const BIRCHES = 0.26;             // the share of birches among the leafy trees that are filled in
/** How many different trees there are, and the species (colours, and the row of leaves where SHAPE has no leaf) of each. */
export const SPECIES = [0, 1, 2, 0, 0, 0, 0, 0];
export const NAMES = ['linden', 'birch', 'spruce', 'linden-forked', 'linden-full', 'linden-oval', 'pine', 'woodland'];
// Darker and greyer than one expects of leaves: the sun does the rest.
export const LEAF = ['#566b38', '#6f7f49', '#384e37']; // olive: in photos of the city's parks in the sun, leaves have hardly more green than red
/** iKind.x of the lindens that are not the first shape, of a Scots pine, of a tree inside a wood and of a crown without a stem between two clipped trees; all round to 0. */
export const FORKED = 0.25, FULL = -0.25, OVAL = -0.375, WOODLAND = -0.4375, STEMLESS = 0.125, PINE = 0.4; // exact in 32 bits, but for the last
export const shapeOf = (kind) => (kind === FORKED ? 3 : kind === FULL ? 4 : kind === OVAL ? 5 : Math.abs(kind - PINE) < 0.05 ? 6 : kind === WOODLAND ? 7 : Math.round(kind));
export const SHAPE_OF = '(iKind.x < -0.42 ? 7.0 : iKind.x < -0.3 ? 5.0 : iKind.x < -0.1 ? 4.0 : abs(iKind.x - 0.25) < 0.1 ? 3.0 : abs(iKind.x - 0.4) < 0.05 ? 6.0 : floor(iKind.x + 0.5))';

/** GLSL: is it such a crown? It is the first linden without its bark. FOOT_OF, IN_LEAVES: where on a picture its leaves begin, and where they hide the stem, m */
export const IS_STEMLESS = `abs(iKind.x - ${STEMLESS}) < 0.05`, FOOT_OF = 2.9, IN_LEAVES = 5;

/** GLSL: how far the stem is from the tree's axis at height position.y, as stem() below: a stem that bends or leans lies partly beside the axis. Needs a float stemOf, set to SHAPE_OF. */
export const STEM_LINE = (() => {
  const of = SHAPE.map((s) => (s ? `vec3(${s.bend.toFixed(3)}, ${(s.lean ?? 0).toFixed(3)}, ${s.seed}.0)` : 'vec3(0.0)'));
  return `vec3 grown = ${of.slice(0, -1).map((v, i) => `stemOf < ${i}.5 ? ${v} : `).join('')}${of.at(-1)};
        vec2 stemLine = vec2(grown.y * position.y, 0.0) + grown.x * (sin(position.y * vec2(0.55, 0.43) + grown.z * vec2(1.0, 2.0)) - sin(grown.z * vec2(1.0, 2.0)));`;
})();

/** GLSL: the twig that a leaf card hangs on, from aOut, which has it as if the crown were as wide as high and LIFT higher. Needs a float stemOf, as STEM_LINE; not for a spruce. */
const LIFT = 0.25;
export const CARD_MIDDLE = (() => {
  const of = SHAPE.map((s) => (s ? `vec2(${s.crown[0].toFixed(2)}, ${(s.crown[2] / s.crown[1]).toFixed(4)})` : 'vec2(0.0)'));
  return `vec2 crownOf = ${of.slice(0, -1).map((v, i) => `stemOf < ${i}.5 ? ${v} : `).join('')}${of.at(-1)};
        vec3 twig = vec3(aOut.x, crownOf.x + (aOut.y - ${LIFT.toFixed(2)}) * crownOf.y, aOut.z);`;
})();

/**
 * Non-indexed geometry of shape no. shape, see SHAPE and SPECIES. aUv points into public/cinematic/leaves.webp, is (-1, 0) on the bark of a stem,
 * and on a limb (LIMB - metres around it, metres along it): there trees.js lays the bark out by it.
 * aOut is the way from the crown's middle to the middle of a leaf card, see CARD_MIDDLE (of a bough of a spruce only the direction), zero on bark.
 * color holds the baked shade (dark inside and below the crown); trees.js multiplies in the leaf or bark colour.
 */
export function closeGeometry(THREE, shape) {
  const sp = SHAPE[shape]?.leaf ?? SPECIES[shape];
  if (shape === SPRUCE) return spruceGeometry(THREE);
  const { seed, crown: [cy, rx, ry], stem: [thick, top], limbs: [from, to, count], rise, clusters, card, bend, lean = 0, droop, limb = 0.42, gaps = 0, fork = 0, egg = 0, lobes: boughs = 7, down = 1.45, tufts = 0.62 } = SHAPE[shape];
  const rand = rng(seed), pos = [], nor = [], col = [], uv = [], facing = [], V = (x, y, z) => new THREE.Vector3(x, y, z);
  const push = (p, n, shade, u, v, o = null) => { facing.push(o ? o.x : 0, o ? o.y : 0, o ? o.z : 0); pos.push(p.x, p.y, p.z); nor.push(n.x, n.y, n.z); col.push(shade, shade, shade); uv.push(u, v); };

  /** egg: by how much the crown is wider at its foot than in its middle, and narrower at its top. h: -1..1 */
  const girth = (h) => 1 - egg * Math.max(-1, Math.min(1, h));
  const limbs = []; // for growWood(): { from, to, r, along }
  /** Tapering tube through points; radii per point. limb: not the stem. */
  function tube(points, radii, sides, limb = true) {
    const lengths = points.map(() => 0);
    for (let i = 1; i < points.length; i++) {
      lengths[i] = lengths[i - 1] + points[i].distanceTo(points[i - 1]);
      if (limb) limbs.push({ from: points[i - 1], to: points[i], r: radii[0], along: lengths[i - 1] });
    }
    const rings = points.map((p, i) => {
      const along = V(0, 0, 0).subVectors(points[Math.min(i + 1, points.length - 1)], points[Math.max(i - 1, 0)]).normalize();
      const side = Math.abs(along.y) > 0.9 ? V(1, 0, 0) : V(0, 1, 0), a = V(0, 0, 0).crossVectors(along, side).normalize(), b = V(0, 0, 0).crossVectors(along, a);
      return Array.from({ length: sides + 1 }, (_, k) => {
        const t = (k / sides) * Math.PI * 2 + (limb ? SEAM : 0), n = a.clone().multiplyScalar(Math.cos(t)).addScaledVector(b, Math.sin(t));
        return [p.clone().addScaledVector(n, radii[i]), n, ...(limb ? [LIMB - (k / sides) * Math.PI * 2 * radii[0], lengths[i]] : [-1, 0])];
      });
    });
    const shade = (p) => 0.95 - 0.35 * inside(p);
    for (let i = 0; i + 1 < rings.length; i++) for (let k = 0; k < sides; k++) {
      const [a, b, c, d] = [rings[i][k], rings[i + 1][k], rings[i + 1][k + 1], rings[i][k + 1]];
      for (const [p, n, u, v] of [a, b, c, a, c, d]) push(p, n, shade(p), u, v);
    }
  }
  /** 1 in the middle of the crown, 0 at its edge and outside. */
  const inside = (p) => { const r = rx * girth((p.y - cy) / ry); return Math.max(0, 1 - Math.hypot(p.x / r, (p.y - cy) / ry, p.z / r)); };

  // Stem: leans and bends a little, flares at the foot.
  const stem = (y) => V(lean * y + bend * Math.sin(y * 0.55 + seed), y, bend * Math.sin(y * 0.43 + seed * 2)).sub(V(bend * Math.sin(seed), 0, bend * Math.sin(seed * 2)));
  const heights = [0, 0.35, 1.2, 2.6, 4.2, 6, top];
  tube(heights.map(stem), heights.map((y) => (y ? thick * (1 - 0.88 * (y / top) ** 0.9) : thick * 1.45)), 9, false);

  // Limbs spiral up the stem; each forks into twigs. Their ends carry the leaves.
  const ends = [];
  for (let i = 0; i < count; i++) {
    const t = i / (count - 1), y = from + (to - from) * t + (rand() - 0.5) * 0.3, turn = i * 2.4 + rand() * 0.6;
    const start = stem(y), climb = rise * (0.7 + rand() * 0.6);
    // Reach most of the way to the crown's edge in this direction.
    const dir = V(Math.cos(turn), climb, Math.sin(turn)).normalize();
    let reach = 0.3;
    const depth = () => inside(start.clone().addScaledVector(dir, reach));
    while (reach < 3 && start.y < cy - ry * 0.8 && depth() <= 0.14) reach += 0.15; // starts below the crown: first into it
    while (reach < 5 && depth() > 0.14) reach += 0.15;
    reach *= 0.8 + rand() * 0.25;
    const end = start.clone().addScaledVector(dir, reach), mid = start.clone().lerp(end, 0.5).add(V(0, -0.1 * reach, 0));
    const r = thick * limb * (1 - 0.57 * t);
    tube([start, mid, end], [r, r * 0.65, r * 0.25], 4);
    ends.push(end);
    const joint = mid.clone().lerp(end, fork);
    for (let k = 0; k < 3; k++) {
      const a = turn + (k - 1) * 0.9 + (rand() - 0.5) * 0.5, l = reach * (0.35 + rand() * 0.25);
      const tip = joint.clone().add(V(Math.cos(a) * l, l * (climb * 0.8 - droop), Math.sin(a) * l));
      tube([joint, tip], [r * 0.4, r * 0.12], 3);
      if (tip.y > cy - ry * tufts) ends.push(tip); // no tufts around the stem
    }
  }

  // Leafy sprays: first at the twig ends, the rest over an uneven shell but drawn towards the nearest limb,
  // so that the crown falls into boughs with sky between them.
  const centre = V(0, cy, 0), lobes = Array.from({ length: boughs }, () => V(rand() - 0.5, rand() - 0.5, rand() - 0.5).normalize());
  const jitter = (k) => V(rand() - 0.5, rand() - 0.5, rand() - 0.5).multiplyScalar(k);
  for (let i = clusters - 1; i >= 0; i--) { // outer ones first, they hide the rest
    let p;
    if (i < ends.length) p = ends[i].clone();
    else {
      const h = 1 - (down * (i - ends.length + 0.5)) / (clusters - ends.length), // none around the stem below the crown
        a = i * 2.39996 + rand() * 0.5, w = Math.sqrt(1 - h * h);
      const d = V(Math.cos(a) * w, h, Math.sin(a) * w);
      const lobe = Math.max(...lobes.map((l) => l.dot(d)));
      const k = (0.62 - gaps + (0.36 + gaps) * lobe ** 3) * (0.86 + rand() * 0.2);
      p = V(d.x * rx * k * girth(h), cy + d.y * ry * k, d.z * rx * k * girth(h));
      p.lerp(ends.reduce((m, e) => (e.distanceToSquared(p) < m.distanceToSquared(p) ? e : m)), 0.5);
    }
    const out = V(p.x / rx, (p.y - cy) / ry, p.z / rx), far = Math.min(1, out.length());
    const whole = V(p.x, (p.y - cy) * (rx / ry) + LIFT, p.z);
    out.copy(whole).normalize();
    // Two sprays from one twig, spread apart and turned about their stems.
    const size = card[0] + (card[1] - card[0]) * rand(), roll = rand() * Math.PI, bright = 0.88 + rand() * 0.24;
    for (const turn of [0, 1.3]) {
      const v = out.clone().add(jitter(1.5)).add(V(0, 0.15 - droop * 1.6, 0)).normalize();
      const side = V(0, 0, 0).crossVectors(v, Math.abs(v.y) > 0.9 ? V(1, 0, 0) : V(0, 1, 0)).normalize().applyAxisAngle(v, roll + turn);
      const foot = p.clone().addScaledVector(v, -0.4 * size), flip = rand() < 0.5 ? -1 : 1, lean = out.clone().add(jitter(0.9));
      for (const [a, b] of [[-1, 0], [1, 0], [1, 1], [-1, 0], [1, 1], [-1, 1]]) {
        const q = foot.clone().addScaledVector(side, a * size * 0.5).addScaledVector(v, b * size);
        // Round, crown-wide normals, a little different for each spray: the light falls on the crown as a whole.
        const n = q.clone().sub(centre).multiply(V(1, rx / ry, 1)).normalize().lerp(lean, 0.4).normalize();
        const height = Math.max(0, Math.min(1, (q.y - (cy - ry)) / (2 * ry)));
        push(q, n, bright * (0.2 + 0.84 * far ** 1.8) * (0.8 + 0.3 * height), (sp + 0.5 + a * flip * 0.49) / 3, 0.01 + 0.98 * b, whole);
      }
    }
  }
  return Object.assign(build(THREE, { pos, nor, col, uv, facing }), { limbs });
}

/** Lays bark round limbs that came without: gives aUv for a triangle of points on one of them and their normals, see closeGeometry(). */
function barkOn(THREE, limbs) {
  const way = new THREE.Vector3(), side = new THREE.Vector3(), down = new THREE.Vector3(), off = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  const frames = limbs.map(({ from, to, r, along }) => {
    const long = way.subVectors(to, from).length();
    way.normalize(); side.crossVectors(way, up).normalize(); down.crossVectors(way, side);
    return { from, way: way.clone(), side: side.clone(), down: down.clone(), long, r, along };
  });
  return (corners, normals) => {
    const x = (corners[0].x + corners[1].x + corners[2].x) / 3, y = (corners[0].y + corners[1].y + corners[2].y) / 3, z = (corners[0].z + corners[1].z + corners[2].z) / 3;
    let best = Infinity, on;
    for (const f of frames) {
      const dx = x - f.from.x, dy = y - f.from.y, dz = z - f.from.z, t = Math.max(0, Math.min(f.long, dx * f.way.x + dy * f.way.y + dz * f.way.z));
      const d = (dx - t * f.way.x) ** 2 + (dy - t * f.way.y) ** 2 + (dz - t * f.way.z) ** 2;
      if (d < best) { best = d; on = f; }
    }
    let first;
    return corners.map((p, i) => {
      off.subVectors(p, on.from);
      // Sculpted limbs swing beside their straight line, in places by more than they are thick: which side of the wood this is, the wood itself says
      let a = Math.atan2(normals[i].dot(on.down), normals[i].dot(on.side)) - SEAM;
      if (a < 0) a += 2 * Math.PI;
      first ??= a;
      a -= Math.round((a - first) / (2 * Math.PI)) * 2 * Math.PI; // no triangle spans the seam
      return [LIMB - (a + Math.PI) * on.r, on.along + off.dot(on.way)];
    });
  };
}

/**
 * Puts sculpted wood (models/cad/lime-tree, see docs/3d-builds.md) in the place of the tubes. It was grown along the very same stem and
 * limbs, so the leaves still sit on its twigs. Change SHAPE or the order of the dice above, and it no longer fits.
 */
export function growWood(THREE, geometry, shape, gltf) {
  const { crown: [cy, rx, ry], bend, seed, lean = 0 } = SHAPE[shape], old = geometry.attributes, leaves = old.aUv.array.findIndex((u, i) => i % 2 === 0 && u < 0) / 2;
  const barkAt = barkOn(THREE, geometry.limbs), STEM = 0.26, ROOTS = 2; // m from the stem's middle, and up: nearer in and lower down it is the stem
  const beside = ({ x, y, z }) => Math.hypot(x - lean * y - bend * (Math.sin(y * 0.55 + seed) - Math.sin(seed)), z - bend * (Math.sin(y * 0.43 + 2 * seed) - Math.sin(2 * seed)));
  const wood = { position: [], normal: [], color: [], aUv: [], aOut: [] }, v = new THREE.Vector3(), turn = new THREE.Matrix3();
  gltf.scene.updateMatrixWorld(true);
  gltf.scene.getObjectByName('lod0').traverse((o) => {
    if (!o.isMesh) return;
    const { index, attributes: { position, normal } } = o.geometry;
    turn.getNormalMatrix(o.matrixWorld);
    for (let k = 0; k < index.count; k++) {
      const i = index.getX(k), { x, y, z } = v.fromBufferAttribute(position, i).applyMatrix4(o.matrixWorld);
      const shade = 0.95 - 0.35 * Math.max(0, 1 - Math.hypot(x / rx, (y - cy) / ry, z / rx));
      wood.position.push(x, y, z); wood.color.push(shade, shade, shade); wood.aOut.push(0, 0, 0);
      v.fromBufferAttribute(normal, i).applyMatrix3(turn).normalize();
      wood.normal.push(v.x, v.y, v.z);
    }
    for (let k = wood.aUv.length / 2; k < wood.position.length / 3; k += 3) {
      const [corners, normals] = [wood.position, wood.normal].map((a) => [0, 1, 2].map((i) => new THREE.Vector3().fromArray(a, (k + i) * 3)));
      wood.aUv.push(...(corners.every((p) => p.y < ROOTS || beside(p) < STEM) ? [-1, 0, -1, 0, -1, 0] : barkAt(corners, normals).flat()));
    }
  });
  geometry.dispose(); // frees the old buffers; three.js sends the new ones with the next frame
  for (const [name, add] of Object.entries(wood)) {
    const { itemSize } = old[name], from = leaves * itemSize, all = new Float32Array(from + add.length);
    for (let i = 0; i < from; i++) all[i] = old[name].getComponent(Math.floor(i / itemSize), i % itemSize); // may be packed by now (perf.js)
    all.set(add, from);
    geometry.setAttribute(name, new THREE.BufferAttribute(all, itemSize));
  }
}

/** Spruce: a straight stem with whorls of boughs, each a drooping, slightly folded card. ~12 m. */
function spruceGeometry(THREE) {
  const rand = rng(47), pos = [], nor = [], col = [], uv = [], facing = [];
  const push = (p, n, shade, u, v, o) => { pos.push(...p); nor.push(...n); col.push(shade, shade, shade); uv.push(u, v); facing.push(...o); };
  const TOP = 11.9, FOOT = 0.9;
  for (let y = TOP - 0.45, i = 0; y > FOOT; i++) {
    const down = (TOP - y) / (TOP - FOOT), reach = 0.3 + 2.15 * down ** 0.8; // 0..1 from the top, bough length
    const boughs = 5 + Math.round(down * 3);
    for (let k = 0; k < boughs; k++) {
      const a = (k / boughs) * Math.PI * 2 + i * 2.4 + rand() * 0.4, l = reach * (0.82 + rand() * 0.3), w = 0.14 + l * 0.3;
      const x = Math.cos(a), z = Math.sin(a), y0 = y + (rand() - 0.5) * 0.25;
      // Young boughs at the top reach up, old ones hang and turn up again at the tip.
      const slope = 0.75 - 1.25 * down ** 0.5 + (rand() - 0.5) * 0.15;
      const at = (t, side) => [x * l * t - z * side * w, y0 + l * (slope * t + 0.22 * t * t) - Math.abs(side) * w * 0.55, z * l * t + x * side * w];
      const out = [x, 0.15, z], tone = rand();
      // Twigs hanging below the bough, so that it has body from the side.
      const hang = l * (0.18 + 0.16 * down);
      for (const [t, h] of [[0.12, 0], [1, 0], [1, 1], [0.12, 0], [1, 1], [0.12, 1]]) {
        const p = at(t, 0);
        push([p[0], p[1] - h * hang * (1 - 0.6 * t), p[2]], [x * 0.8, 0.6, z * 0.8], (0.4 + 0.5 * t) * (0.8 + 0.3 * tone), (2.5 + h * 0.48) / 3, 0.02 + 0.96 * t, out);
      }
      for (const side of [-1, 1]) for (const [t0, t1] of [[0, 0.5], [0.5, 1]])
        for (const [t, s] of [[t0, 0], [t1, 0], [t1, side], [t0, 0], [t1, side], [t0, side]]) {
          const n = [x * 0.75 - z * s * 0.35, 0.55, z * 0.75 + x * s * 0.35], len = Math.hypot(...n);
          push(at(t, s), n.map((c) => c / len), (0.5 + 0.7 * t) * (1.1 - 0.2 * down) * (0.85 + 0.3 * tone), (2.5 + s * 0.48) / 3, 0.02 + 0.96 * t, out);
        }
    }
    y -= 0.28 + 0.24 * down;
  }
  const ring = (y, r) => Array.from({ length: 8 }, (_, k) => { const t = (k / 7) * Math.PI * 2; return [[Math.cos(t) * r, y, Math.sin(t) * r], [Math.cos(t), 0, Math.sin(t)]]; });
  const rings = [ring(0, 0.3), ring(0.4, 0.21), ring(2, 0.18), ring(TOP, 0.01)];
  for (let i = 0; i < 3; i++) for (let k = 0; k < 7; k++) {
    const [a, b, c, d] = [rings[i][k], rings[i + 1][k], rings[i + 1][k + 1], rings[i][k + 1]];
    for (const [p, n] of [a, b, c, a, c, d]) push(p, n, i < 2 ? 0.85 : 0.5, -1, 0, [0, 0, 0]);
  }
  return build(THREE, { pos, nor, col, uv, facing });
}

function build(THREE, { pos, nor, col, uv, facing }) {
  // Leaves before bark: most limbs are hidden, and hidden pixels are then skipped.
  const bark = uv[0] < 0 ? uv.findIndex((u, i) => i % 2 === 0 && u >= 0) / 2 : 0;
  for (const [a, n] of [[pos, 3], [nor, 3], [col, 3], [uv, 2], [facing, 3]]) a.push(...a.splice(0, bark * n));
  const g = new THREE.BufferGeometry();
  const set = (name, a, n) => g.setAttribute(name, new THREE.Float32BufferAttribute(a, n));
  set('position', pos, 3); set('normal', nor, 3); set('color', col, 3); set('aUv', uv, 2); set('aOut', facing, 3);
  return g;
}
