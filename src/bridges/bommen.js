// Residensbron, once Stora Bommens bro, where Stora Hamnkanalen meets the river: Gothenburg's first swing bridge, of 1862. The
// bridge of today no longer turns, but it wears the old one's parts: green girders of steel that grow deeper towards the
// middle, a railing of crosses below a strip of mesh, and the wide drum with its wheels that the bridge turned on
// (docs/reference/water-and-quays.md). Which decks are part of it: bommen-place.js.
import { lowWater } from '../core/low-water.js';
import { box, model } from '../features/street-models.js';
import { lineOf } from './stone.js';

export const GREEN = '#4f6355';
const DEEP = 1.05, SHALLOW = 0.66, FLAT = 0.13, OVER = 0.6; // m: the girder over the drum and at its ends; shares of the length: how far to either side it stays deep, and where the drum is
const DRUM = 4.3, RING = 4.65, APRON = 5;     // m: radius of the drum, of the stone it stands on, and of the timber round that
const PANEL = 1.1, TOP = 1.12, MESH = 0.2;      // m: a panel of the railing, its height, the strip of mesh at its top
const BRANCH = 15;                              // m: a shorter edge belongs to the street that leaves the bridge

const inTo = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, z: a.z + (b.z - a.z) * t });

/**
 * Draws it between its outer edges, [{ d, side, pts: [{ x, y, z }] }]. Steel, stone and timber go into the Soup; returns where
 * the panels of the railing and the wheels of the drum stand, [{ x, y, z, n: which way they face }], of a panel also its length and ends, and
 * stand(), which draws what stands in the water.
 */
export function drawBommen(sides, structure, inWater) {
  const panels = [], wheels = [], foot = lowWater(0.1) - 0.5, water = lowWater(0.1);
  const edges = sides.map((e) => ({ ...e, line: lineOf(e.pts) })), main = edges.filter((e) => e.line.length > BRANCH);
  if (main.length !== 2) return { panels, wheels, stand: () => {} };
  const at = (p, n, o, y) => [p.x + n.x * o, p.y + y, p.z + n.z * o];
  const plate = (a, b, n, o, ya, yb, o2, ya2, yb2, colour) => structure.quad(...at(a, n, o, ya), ...at(b, n, o, yb), ...at(b, n, o2, yb2), ...at(a, n, o2, ya2), colour);
  const depth = (u) => SHALLOW + (DEEP - SHALLOW) * Math.max(0, Math.min(1, u / (OVER - FLAT), (1 - u) / (1 - OVER - FLAT)));
  main.forEach((e, k) => { // n: out over the water
    const a = e.line.at(0), b = e.line.at(1), o = main[1 - k].line.at(0.5), l = Math.hypot(b.x - a.x, b.z - a.z);
    const x = (b.z - a.z) / l, z = (a.x - b.x) / l, s = Math.sign((a.x - o.x) * x + (a.z - o.z) * z);
    e.n = { x: x * s, z: z * s };
  });

  for (const { line, n } of main) {
    const m = Math.round(line.length / PANEL);
    for (let i = 0; i < m; i++) {
      const u = i / m, v = (i + 1) / m, a = line.at(u), b = line.at(v), da = -depth(u), db = -depth(v);
      plate(a, b, n, 0.04, da, db, 0.04, 0.04, 0.04, 'bommen');
      plate(a, b, n, 0.04, 0.04, 0.04, -0.3, 0.04, 0.04, 'concrete');
      // The angle iron along its upper edge, and the flange along the lower one with a plate riveted on above.
      for (const [o, la, lb, ha, hb] of [[0.09, -0.07, -0.07, 0.01, 0.01], [0.16, da, db, da + 0.035, db + 0.035], [0.065, da + 0.035, db + 0.035, da + 0.15, db + 0.15]]) {
        plate(a, b, n, o, la, lb, o, ha, hb, 'bommen');
        plate(a, b, n, o, ha, hb, 0.04, ha, hb, 'bommen');
        plate(a, b, n, o, la, lb, 0.04, la, lb, 'bommen');
      }
      plate(a, b, n, 0.16, da, db, -0.3, da, db, 'bommen');
      const c = line.at((u + v) / 2), long = Math.hypot(b.x - a.x, b.z - a.z);
      panels.push({ first: !i, last: i === m - 1, x: c.x - n.x * 0.05, y: c.y + 0.04, z: c.z - n.z * 0.05, n, long, a: at(a, n, -0.05, 0.04), b: at(b, n, -0.05, 0.04) });
    }
  }

  // From one side to the other: the floor and the girders under it. The drum stands under the side with the street that leaves the bridge.
  const [near, far] = main[0].d.s.n ? main : [main[1], main[0]], d = near.d, last = d.pts[d.pts.length - 1], end = near.pts[near.pts.length - 1];
  const o = near.side * Math.hypot(near.pts[0].x - d.pts[0].x, near.pts[0].z - d.pts[0].z), tip = { x: last.x + last.nx * o, y: near.pts[0].y, z: last.z + last.nz * o };
  const whole = lineOf([...near.pts, tip]), turned = (whole.at(1).x - whole.at(0).x) * (far.line.at(1).x - far.line.at(0).x) + (whole.at(1).z - whole.at(0).z) * (far.line.at(1).z - far.line.at(0).z) < 0;
  const past = whole.length / near.line.length; // it goes on below the street that leaves the bridge
  const away = (u) => far.line.at(turned ? 1 - u : u), N = 12;
  for (let i = 0; i < N; i++) {
    const u = i / N, v = (i + 1) / N, c = [whole.at(u), whole.at(v), away(v), away(u)];
    structure.quad(...c.flatMap((p) => [p.x, p.y - 0.45, p.z]), 'concrete');
    for (let t = 1; t < 7; t++) {
      const g = inTo(c[0], c[3], t / 7), h = inTo(c[1], c[2], t / 7);
      structure.quad(g.x, g.y - depth(u * past), g.z, h.x, h.y - depth(v * past), h.z, h.x, h.y - 0.44, h.z, g.x, g.y - 0.44, g.z, 'bommen');
    }
  }

  const { n } = near, m = near.line.at(OVER), c = { x: m.x - n.x * (DRUM + 0.1), z: m.z - n.z * (DRUM + 0.1) }, roof = m.y - DEEP + 0.02, base = water + 0.34;
  const belt = base + 0.52, many = Math.round((2 * Math.PI * DRUM) / 1.15);
  for (let i = 0; i < many; i++) {
    const a = ((i + 0.5) / many) * 2 * Math.PI, w = { x: Math.cos(a), z: Math.sin(a) };
    wheels.push({ x: c.x + w.x * DRUM, y: (base + 0.09 + belt) / 2, z: c.z + w.z * DRUM, n: w });
  }

  // What stands in the water. Drawn after the bridge, with the quays: the water would mirror the drum as wide as the whole bridge (mirrored.js).
  const stand = () => {
    for (const { line, n } of main) {
      // The blocks of granite it lies on; where the street leaves it, the girder ends inside one, clear of the asphalt.
      const l = 0.55 / line.length;
      for (const [s, t] of [[0.2 * l, -2 * l], line === near.line ? [1 - 2 * l, 1 + 0.5 * l] : [1 - 0.2 * l, 1 + 2 * l]]) {
        const a = inTo(line.at(0), line.at(1), s), b = inTo(line.at(0), line.at(1), t);
        a.y = b.y = line.at(Math.round(s)).y;
        plate(a, b, n, 0.4, foot - a.y, foot - b.y, 0.4, -0.02, -0.02, 'granite');
        plate(a, b, n, 0.4, -0.02, -0.02, -0.3, -0.02, -0.02, 'dressed');
        for (const c of [a, b]) structure.quad(...at(c, n, -0.6, foot - c.y), ...at(c, n, 0.4, foot - c.y), ...at(c, n, 0.4, -0.02), ...at(c, n, -0.6, -0.02), 'granite');
      }
    }
    const round = (r0, y0, r1, y1, colour) => {
      for (let i = 0; i < 48; i++) {
        const [p, q] = [i, i + 1].map((k) => [Math.cos((k / 48) * 2 * Math.PI), Math.sin((k / 48) * 2 * Math.PI)]);
        structure.quad(c.x + p[0] * r0, y0, c.z + p[1] * r0, c.x + q[0] * r0, y0, c.z + q[1] * r0, c.x + q[0] * r1, y1, c.z + q[1] * r1, c.x + p[0] * r1, y1, c.z + p[1] * r1, colour);
      }
    };
    round(DRUM - 0.12, belt, DRUM - 0.12, roof, 'bommen'); round(DRUM - 0.12, roof, 0, roof, 'bommen');  // it carries the girders
    round(DRUM + 0.05, belt, DRUM - 0.12, belt, 'bommen'); round(DRUM + 0.05, belt - 0.05, DRUM + 0.05, belt, 'bommen');
    round(DRUM, base + 0.09, DRUM, belt - 0.05, 'bommen');                                       // here the wheels ran
    round(DRUM + 0.14, base, DRUM + 0.14, base + 0.09, 'bommen'); round(DRUM + 0.14, base + 0.09, DRUM, base + 0.09, 'bommen');
    round(RING, foot, RING, base, 'granite'); round(RING, base, DRUM, base, 'dressed');
    round(APRON, foot, APRON, water + 0.1, 'wet-gneiss'); round(APRON, water + 0.1, RING, water + 0.1, 'wet-gneiss');
    // Old piles beside the drum, joined by two timbers: they keep the boats off it, which pass on the north side.
    const way = { x: (near.pts[0].x - end.x) / near.line.length, z: (near.pts[0].z - end.z) / near.line.length };
    const pile = (i) => { const s = APRON + 0.1, t = 1.2 + i * 0.85; return [c.x + way.x * s + n.x * t, c.z + way.z * s + n.z * t]; };
    for (let i = 0; i < 8; i++) {
      const [x, z] = pile(i), top = water + 0.95 + 0.12 * Math.sin(i * 2.4);
      structure.beam([x, foot, z], [x, top, z], 0.15, 0.15, 'pile');
      structure.quad(x - 0.15, top, z - 0.15, x + 0.15, top, z - 0.15, x + 0.15, top, z + 0.15, x - 0.15, top, z + 0.15, 'moss');
      if (i) for (const y of [0.3, 0.72]) { const [px, pz] = pile(i - 1); structure.beam([px, water + y, pz], [x, water + y, z], 0.07, 0.1, 'pile'); }
    }

    // Where the street leaves the bridge, over the corner of the water: solid stone below it, and a railing of plain pipe.
    for (const { line, pts } of edges) if (line.length <= BRANCH) {
      const from = pts[0], to = pts[pts.length - 1];
      if (Math.hypot(from.x - end.x, from.z - end.z) > 2) { // its other side: asphalt as far as the bridge, where the map has a slit of water
        const back = inTo(from, to, -2.5 / line.length); // in the notch between the two
        structure.quad(...[back, tip, to, to].flatMap((p) => [p.x, p.y, p.z]), 'asphalt');
        continue;
      }
      const edge = [end, ...pts.slice(1)], out = (p) => { // on from the last corner as far as the quay
        const l = Math.hypot(p.x - end.x, p.z - end.z), q = { x: p.x, y: p.y, z: p.z };
        for (let i = 0; i < 40 && inWater(q.x, q.z); i++) { q.x += ((p.x - end.x) / l) * 0.1; q.z += ((p.z - end.z) / l) * 0.1; }
        return q;
      };
      for (const w of [[...edge, out(to)], [end, out(tip)]]) for (let i = 1; i < w.length; i++) {
        const [p, q] = [w[i - 1], w[i]];
        structure.quad(p.x, foot, p.z, q.x, foot, q.z, q.x, q.y, q.z, p.x, p.y, p.z, 'granite');
      }
      structure.quad(...[end, edge[1], from, from].flatMap((p) => [p.x, p.y - 0.01, p.z]), 'asphalt'); // the deck begins a little inside that corner
      const run = lineOf(edge), bays = Math.max(1, Math.round(run.length / 1.5));
      for (let i = 0; i <= bays; i++) {
        const p = run.at(i / bays), up = (y) => [p.x, p.y + y, p.z];
        structure.beam(up(-0.1), up(1.05), 0.024, 0.024, 'alu');
        if (i) for (const y of [0.55, 1.05]) { const q = run.at((i - 1) / bays); structure.beam([q.x, q.y + y, q.z], up(y), 0.024, 0.024, 'alu'); }
      }
    }
  };
  return { panels, wheels, stand };
}

/** The railing and the wheels, each in one mesh, and the mesh at the top of the railing, which one sees through. */
export function addBommen(ctx, group, { panels, wheels }) {
  if (!panels.length) return;
  const { THREE } = ctx, parts = [], net = [], Y = new THREE.Vector3(0, 1, 0), m = new THREE.Matrix4();
  const put = (list, { x, y, z, n }, own, slope = 0) => {
    const Z = new THREE.Vector3(n.x, 0, n.z), X = new THREE.Vector3().crossVectors(Y, Z);
    m.makeBasis(X.addScaledVector(Y, slope), Y, Z).setPosition(x, y, z);
    for (const g of own) list.push([g.applyMatrix4(m), GREEN]);
  };
  for (const p of panels) {
    const l = p.long, high = TOP - MESH, slant = Math.atan2(high - 0.14, l - 0.1), cross = Math.hypot(high - 0.14, l - 0.1);
    const X = { x: p.n.z, z: -p.n.x }, run = (p.b[0] - p.a[0]) * X.x + (p.b[2] - p.a[2]) * X.z, slope = (p.b[1] - p.a[1]) / run;
    const own = [-1, 1].filter((s) => s < 0 || (run > 0 ? p.last : p.first)).map((s) => box(THREE, 0.05, TOP, 0.06, (s * l) / 2, TOP / 2, 0));
    for (const [y, h, w] of [[TOP - 0.02, 0.04, 0.07], [high, 0.035, 0.03], [0.12, 0.035, 0.03]]) own.push(box(THREE, l, h, w, 0, y, 0));
    for (const s of [-1, 1]) own.push(new THREE.BoxGeometry(cross, 0.03, 0.012).rotateZ(s * slant).translate(0, (high + 0.12) / 2, s * 0.008));
    put(parts, p, own, slope);
    put(net, p, [new THREE.PlaneGeometry(l, MESH).translate(0, TOP - MESH / 2, 0)], slope);
  }
  const disc = (r, t, z) => new THREE.CylinderGeometry(r, r, t, 16).rotateX(Math.PI / 2).translate(0, 0, z);
  for (const w of wheels) put(parts, w, [disc(0.19, 0.12, 0.05), disc(0.13, 0.04, 0.12), disc(0.05, 0.1, 0.16)]);
  const add = (name, list, more) => {
    const look = { vertexColors: true, name, ...more };
    const mesh = new THREE.Mesh(model(THREE, list), ctx.quality === 'cinematic' ? new THREE.MeshStandardMaterial({ ...look, roughness: 0.5 }) : new THREE.MeshLambertMaterial(look));
    mesh.name = name; mesh.castShadow = !more; mesh.receiveShadow = true;
    group.add(mesh);
  };
  add('bommen-rail', parts);
  add('bommen-net', net, { transparent: true, opacity: 0.6, depthWrite: false, side: THREE.DoubleSide });
}
