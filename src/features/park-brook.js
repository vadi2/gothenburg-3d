// The brook across the big lawn in Slottsskogen, from the small pond to its spiral by the lane, and the stones along the short brook west of the big pond.
// The ground is cut open for it (core/low-water.js); here are its water, banks, sills, the steel edges of the channel below, and the slabs that lead over it.
import { SLABS, SILLS, CHANNEL, GRAVEL, SPIRAL, alongBrook, isBrook, outline } from '../bridges/park-brook-plan.js';
import { flatToXZArray, hash01 } from '../core/geo.js';
import { groundSink } from '../core/terrain-mesh.js';

const HEAD = 0.3, FOOT = 0.14; // m that the water lies below the lawn just below a sill, and just above the next
const FLOW = 0.05; // m that the water stands above a sill's notch
const EARTH = '#4a3b2b', BARE = '#77624a', STEEL = '#4a3226', STEEL_WET = '#261a14', MOSS = '#4b4a28', STONE = '#9f998c', GRIT = '#7d7266';
const STILL = [1, 0.2, 0]; // dark and sheltered: the vertex colours of water.js
// Stones: [how the line begins in water.json, m between them, m to each side of its middle, how many lie in a heap where it begins]
const STONY = [['-13505,-25995', 0.42, 1.05, 34], ['-12906,-26034', 0.4, 1.1, 0]];

export default {
  name: 'park-brook',
  order: 16, // after the water, whose material it takes, and before the trees, which look where water is
  async init(ctx) {
    const { water } = await ctx.load('water'), brook = water.find(isBrook);
    const sink = ctx.terrain ? groundSink(ctx.terrain) : () => 0, drawn = (x, z) => ctx.heightAt(x, z) - sink(x, z); // where one sees the lawn, 10 to 40 cm lower than the map has it: landuse.js
    if (brook && ctx.water) build(ctx, alongBrook(brook), drawn);
    stones(ctx, water, sink);
  },
};

function build(ctx, line, high) {
  const { THREE } = ctx, inch = 0.02;
  // The water falls from sill to sill, and never rises.
  let level = Infinity;
  for (const p of line) {
    p.wy = high(p.x + p.nx * p.west, p.z + p.nz * p.west); p.ey = high(p.x - p.nx * p.east, p.z - p.nz * p.east);
    const i = SILLS.findIndex((s) => s > p.s), next = i < 0 ? p.s + 9 : SILLS[i], last = SILLS[i < 0 ? SILLS.length - 1 : i - 1] ?? 0;
    p.level = level = Math.min(level, Math.min(p.wy, p.ey) - FOOT - (HEAD - FOOT) * Math.max(0, Math.min(1, (next - p.s) / Math.max(1, next - last))));
  }
  const near = (s) => line.reduce((a, b) => (Math.abs(b.s - s) < Math.abs(a.s - s) ? b : a));
  const soup = () => ({ pos: [], col: [] }), wet = soup(), solid = soup(), bank = soup(), gravel = soup(), slope = soup(), slabs = soup(), c = new THREE.Color(), rgb = (hex, k = 1) => c.set(hex).multiplyScalar(k).toArray();
  /** A strip along points i to j: of each, the places a and b across it, [m to the west, height, colour]. */
  const strip = (to, from, until, a, b) => {
    for (let i = 1; i < line.length; i++) {
      const p = line[i - 1], q = line[i];
      if (p.s < from || q.s > until) continue;
      const at = (o, [m, y, colour]) => [[o.x + o.nx * m, y, o.z + o.nz * m], colour], [pa, pb, qa, qb] = [at(p, a(p)), at(p, b(p)), at(q, a(q)), at(q, b(q))];
      for (const [v, colour] of [pa, qb, pb, pa, qa, qb]) { to.pos.push(...v); to.col.push(...colour); }
    }
  };
  const box = (p, along, wide, off, y0, y1, colour, to = solid) => { // `off`: m from the middle of the brook to that of the box, to the west
    const u = [-p.nz, p.nx], corner = (i, j) => [p.x + p.nx * (off + (j * wide) / 2) + u[0] * i * along / 2, p.z + p.nz * (off + (j * wide) / 2) + u[1] * i * along / 2];
    const [k, l, m, n] = [corner(-1, -1), corner(1, -1), corner(1, 1), corner(-1, 1)], v = ([x, z], y) => [x, y, z];
    const quad = (e, f, g, h) => { for (const w of [e, f, g, e, g, h]) { to.pos.push(...w); to.col.push(...colour); } };
    quad(v(k, y1), v(n, y1), v(m, y1), v(l, y1));
    for (const [e, f] of [[k, l], [l, m], [m, n], [n, k]]) quad(v(e, y0), v(e, y1), v(f, y1), v(f, y0));
  };

  strip(wet, 0, Infinity, (p) => [p.west + 0.02, p.level, STILL], (p) => [-p.east - 0.02, p.level, STILL]);

  // The wide part: a bank of earth, and bare ground along it that fades into the lawn.
  const earth = rgb(EARTH), dark = rgb(EARTH, 0.6), moss = rgb(MOSS), ragged = (p, k) => 0.55 + 0.7 * hash01(Math.round(p.s * 10) * 3 + k);
  for (const [side, edge, top] of [[1, 'west', 'wy'], [-1, 'east', 'ey']]) {
    const lay = (to) => (from, until, a, b) => (side > 0 ? strip(to, from, until, a, b) : strip(to, from, until, b, a)), facing = lay(solid), bare = lay(bank);
    // Down to the water it is earth in one place, moss in the next, and nowhere quite as steep.
    lay(slope)(0, CHANNEL, (p) => { const k = ragged(p, side + 5) - 0.55; return [side * (p[edge] + 0.06), p[top] + 0.01, earth.map((v, i) => v + (moss[i] - v) * Math.min(1, k * 1.6))]; }, (p) => [side * (p[edge] - 0.05 - 0.4 * ragged(p, side + 9)), p.level - 0.06, dark]);
    const brown = rgb(BARE);
    const beside = (p, m) => high(p.x + p.nx * side * (p[edge] + m), p.z + p.nz * side * (p[edge] + m));
    bare(0, CHANNEL, (p) => { const m = ragged(p, side); return [side * (p[edge] + m), beside(p, m) + inch, [...brown, 0]]; }, (p) => [side * (p[edge] - 0.02), p[top] + inch, [...brown, 0.85]]);
    // The channel: a plate of rusty steel on edge, a hand above the grass.
    const rust = rgb(STEEL), wetRust = rgb(STEEL_WET), UP = 0.06, THICK = 0.05;
    facing(CHANNEL, Infinity, (p) => [side * p[edge], p[top] + UP, rust], (p) => [side * p[edge], p.level - 0.05, wetRust]);
    facing(CHANNEL, Infinity, (p) => [side * (p[edge] + THICK), p[top] + UP, rust], (p) => [side * p[edge], p[top] + UP, rust]);
    facing(CHANNEL, Infinity, (p) => [side * (p[edge] + THICK), p[top] - 0.1, rust], (p) => [side * (p[edge] + THICK), p[top] + UP, rust]);
    // Gravel on both sides of its last metres and between the rounds of the spiral.
    const grit = rgb(GRIT), room = (p) => p[edge] + THICK + (p.s > SPIRAL + 10 ? 0.56 : 0.6);
    lay(gravel)(GRAVEL, Infinity, (p) => [side * room(p), beside(p, 0.4) + 0.03, grit], (p) => [side * p[edge], p[top] + 0.03, grit]);
  }

  // Sills: a block in each bank, and a notch between them that the water runs over.
  const pale = rgb(STONE), damp = rgb(STONE, 0.45);
  for (const s of SILLS) {
    const p = near(s), before = near(s - 1), notch = Math.min(1, (p.west + p.east) * 0.45), top = Math.max(p.wy, p.ey) + 0.05;
    const mid = (p.west - p.east) / 2;
    for (const [end, dir] of [[p.west, 1], [p.east, -1]]) { const inner = mid * dir + notch / 2, outer = end + 0.4; box(p, 0.24 + 0.08 * hash01(s * 7 + dir), outer - inner, dir * (inner + outer) / 2, p.level - 0.5, top + 0.05 * hash01(s * 11 + dir), rgb(STONE, 0.8 + 0.35 * hash01(s * 13 + dir))); }
    box(p, 0.24, notch, mid, p.level - 0.5, before.level - FLOW * 0.2, damp);
  }
  for (const [s, long, wide, path] of SLABS) {
    const p = near(s), across = Math.max(wide, p.west + p.east + 0.9), top = path ? ctx.heightAt(p.x, p.z) - 0.04 : Math.max(p.wy, p.ey) + 0.07;
    box(p, long, across, (p.west - p.east) / 2, top - (path ? 0.45 : 0.2), top, pale, slabs);
  }

  const { materials } = ctx, mesh = (name, { pos, col }, material, size = 3) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, size));
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, material);
    m.name = name; m.receiveShadow = true;
    ctx.scene.add(m);
    return m;
  };
  mesh('park-brook-water', wet, ctx.water.material);
  const edges = materials.cover(new THREE.MeshLambertMaterial({ name: 'brook edges', vertexColors: true, side: THREE.DoubleSide }), 'concrete');
  mesh('park-brook', solid, edges).castShadow = true;
  mesh('park-brook-slabs', slabs, edges).castShadow = true;
  mesh('park-brook-earth', slope, materials.cover(new THREE.MeshLambertMaterial({ name: 'brook banks', vertexColors: true, side: THREE.DoubleSide }), 'soil'));
  mesh('park-brook-gravel', gravel, materials.cover(new THREE.MeshLambertMaterial({ name: 'brook gravel', vertexColors: true, side: THREE.DoubleSide }), 'gravel'));
  mesh('park-brook-bank', bank, materials.cover(new THREE.MeshLambertMaterial({ name: 'bare earth', vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }), 'soil'), 4);

  /** Is the brook within `room` m? For who looks for a dry place on the lawn. */
  ctx.brookAt = (x, z, room) => line.some((p) => Math.hypot(p.x - x, p.z - z) < room + Math.max(p.west, p.east));

  // One rides over the channel, but not through the wide part, except where a path leads over it.
  const paths = SLABS.filter(([s, , , path]) => path && s < CHANNEL), gaps = [...paths.map(([s, long]) => [s - long / 2 - 0.5, s + long / 2 + 0.5]), [CHANNEL - 4, Infinity]];
  let from = 1;
  for (const [a, b] of gaps) {
    const part = line.filter(({ s }) => s >= from && s <= a);
    if (part.length > 1) ctx.addCollider(Float64Array.from(outline(part, -0.15)), 'water', { has: () => true });
    if (b === Infinity) break;
    from = b;
  }
}

/** Boulders of a hand to half a metre along both sides of the small brooks by the big pond, and heaped up where one comes out of the ground. */
function stones(ctx, water, sink) {
  const { THREE } = ctx, spots = [];
  STONY.forEach(([start, gap, off, heap], k) => {
    const w = water.find((o) => o.l && `${o.l[0]},${o.l[1]}` === start);
    if (!w) return;
    const p = flatToXZArray(w.l);
    let n = k * 1000;
    const put = (x, z, big) => { n++; spots.push([x + 0.4 * (hash01(n * 7) - 0.5), z + 0.4 * (hash01(n * 11) - 0.5), big * (0.5 + 0.9 * hash01(n * 13) ** 2), n]); };
    for (let i = 2; i < p.length; i += 2) {
      const dx = p[i] - p[i - 2], dz = p[i + 1] - p[i - 1], l = Math.hypot(dx, dz);
      for (let d = 0; d < l; d += gap) for (const side of [-1, 1]) {
        if (hash01(++n * 3) < 0.2) continue; // the row has gaps
        const x = p[i - 2] + (dx * d) / l, z = p[i - 1] + (dz * d) / l, m = side * (off + 0.35 * (hash01(++n * 5) - 0.3));
        put(x - (dz / l) * m, z + (dx / l) * m, 0.2);
        if (hash01(n * 17) < 0.3) put(x - (dz / l) * m * 0.45, z + (dx / l) * m * 0.45, 0.15); // some lie in the water
        if (hash01(n * 19) < 0.45) put(x - (dz / l) * m * 1.5, z + (dx / l) * m * 1.5, 0.17);
      }
    }
    for (let i = 0; i < heap; i++) { const a = hash01(i * 3 + 1) * 2 * Math.PI, r = 1.5 * Math.sqrt(hash01(i * 5 + 2)); put(p[0] + 0.3 + r * Math.cos(a), p[1] + r * Math.sin(a), 0.24); }
  });
  if (!spots.length) return;
  ctx.materials.near('rock', (x, z) => Math.hypot(x - spots[0][0], z - spots[0][1]) < 150);
  const shape = new THREE.IcosahedronGeometry(1, 1), at = shape.attributes.position;
  for (let i = 0; i < at.count; i++) { // no two sides alike; the same corner moves the same way in all its triangles
    const [x, y, z] = [at.getX(i), at.getY(i), at.getZ(i)], k = 0.8 + 0.35 * hash01(Math.round(x * 50) * 7 + Math.round(y * 50) * 131 + Math.round(z * 50) * 1009);
    at.setXYZ(i, x * k, Math.max(-0.6, Math.min(0.72, y * k)), z * k);
  }
  shape.computeVertexNormals();
  const mesh = new THREE.InstancedMesh(shape, ctx.materials.cover(new THREE.MeshLambertMaterial({ name: 'brook stones' }), 'rock'), spots.length);
  const m = new THREE.Matrix4(), turn = new THREE.Quaternion(), tilt = new THREE.Euler(), tint = new THREE.Color();
  spots.forEach(([x, z, r, n], i) => {
    turn.setFromEuler(tilt.set(0.3 * (hash01(n * 23) - 0.5), hash01(n * 29) * 6.283, 0.3 * (hash01(n * 31) - 0.5)));
    const top = r * (0.45 + 0.35 * hash01(n * 43)), foot = -sink(x, z) - 0.04, tall = (top - foot) / 1.32; // from the ground one sees to a little above the water, which lies as high as the map's lawn; the shape reaches from -0.6 to 0.72
    mesh.setMatrixAt(i, m.compose(new THREE.Vector3(x, ctx.heightAt(x, z) + foot + 0.6 * tall, z), turn, new THREE.Vector3(r * (1 + 0.4 * hash01(n * 37)), tall, r)));
    mesh.setColorAt(i, tint.set('#8a7f70').multiplyScalar(0.5 + 0.6 * hash01(n * 41)));
  });
  mesh.name = 'brook-stones';
  mesh.castShadow = mesh.receiveShadow = true;
  ctx.scene.add(mesh);
}
