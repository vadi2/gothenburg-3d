// Stora Bommens bro, "Osthyveln", where Stora Hamnkanalen meets the river: Gothenburg's first swing bridge, of about 1860, for the harbour railway. The
// bridge of today is fixed, for people on foot and bikes, but it wears the old one's parts: green girders of steel that grow deeper towards the
// middle, a railing of crosses below a strip of mesh, and the wide drum with its wheels that the bridge turned on, about its own
// middle (docs/reference/water-and-quays.md). Which deck it is: bommen-place.js.
import { lowWater } from '../core/low-water.js';
import { box, model } from '../features/street-models.js';
import { lineOf } from './stone.js';

export const GREEN = '#5c6f60';
const GALVANISED = '#a3abb0';
const DEEP = 1.05, SHALLOW = 0.62, FLAT = 0.16;  // m: the girder over the drum and at its ends; share of the length: how far to either side of the middle it stays deep
const DRUM = 5.8, RING = 6.15, APRON = 7.7;     // m: radius of the drum, of the stone it stands on, and of the low stone round that
const PANEL = 1.45, TOP = 1.12, MESH = 0.2;     // m: a panel of the railing, its height, the strip of mesh at its top
const LAND = 0.35;                              // m that the girders go on over the quay

const inTo = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, z: a.z + (b.z - a.z) * t });

/** The part of an edge that is over the water, a little longer: the quays run at a slant to the bridge, so it may begin after the deck does, or before. */
export function overWater(pts, inWater) {
  const [a, b] = [pts[0], pts[pts.length - 1]], l = Math.hypot(b.x - a.x, b.z - a.z), x = (b.x - a.x) / l, z = (b.z - a.z) / l, line = lineOf(pts);
  const at = (m) => ({ x: a.x + x * m, y: line.at(Math.min(1, Math.max(0, m / l))).y, z: a.z + z * m }), wet = (m) => inWater(a.x + x * m, a.z + z * m);
  let from = l / 2, to = l / 2;
  while (from > -6 && wet(from)) from -= 0.1;
  while (to < l + 6 && wet(to)) to += 0.1;
  from -= LAND; to += LAND;
  return lineOf(Array.from({ length: 25 }, (_, i) => at(from + ((to - from) * i) / 24)));
}

/**
 * Draws it between its outer edges, [{ d, side, pts: [{ x, y, z }] }]. Steel, stone and timber go into the Soup; returns where
 * the panels of the railing and the wheels of the drum stand, [{ x, y, z, n: which way they face }], of a panel also its length and ends, and
 * stand(), which draws what stands in the water.
 */
export function drawBommen(sides, structure, inWater) {
  const panels = [], wheels = [], foot = lowWater(0.1) - 0.5, water = lowWater(0.1);
  if (sides.length !== 2) return { panels, wheels, stand: () => {} };
  const main = sides.map((e) => ({ pts: e.pts, line: overWater(e.pts, inWater) }));
  const at = (p, n, o, y) => [p.x + n.x * o, p.y + y, p.z + n.z * o];
  const plate = (a, b, n, o, ya, yb, o2, ya2, yb2, colour) => structure.quad(...at(a, n, o, ya), ...at(b, n, o, yb), ...at(b, n, o2, yb2), ...at(a, n, o2, ya2), colour);
  const depth = (u) => SHALLOW + (DEEP - SHALLOW) * Math.max(0, Math.min(1, Math.min(u, 1 - u) / (0.5 - FLAT)));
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

  // From one side to the other: the floor and the girders under it.
  const [p, q] = main.map((e) => e.line), turned = (p.at(1).x - p.at(0).x) * (q.at(1).x - q.at(0).x) + (p.at(1).z - p.at(0).z) * (q.at(1).z - q.at(0).z) < 0;
  const away = (u) => q.at(turned ? 1 - u : u), N = 14;
  for (let i = 0; i < N; i++) {
    const u = i / N, v = (i + 1) / N, c = [p.at(u), p.at(v), away(v), away(u)];
    structure.quad(...c.flatMap((s) => [s.x, s.y - 0.4, s.z]), 'concrete');
    for (let t = 1; t < 7; t++) {
      const g = inTo(c[0], c[3], t / 7), h = inTo(c[1], c[2], t / 7);
      structure.quad(g.x, g.y - depth(u), g.z, h.x, h.y - depth(v), h.z, h.x, h.y - 0.39, h.z, g.x, g.y - 0.39, g.z, 'bommen');
    }
  }
  // The quays run at a slant to it: asphalt from the end of the deck to where the girders end.
  for (const { pts, line } of main) for (const [end, u] of [[pts[0], 0], [pts[pts.length - 1], 1]]) {
    const tip = line.at(u), on = line.at(u ? 0 : 1);
    if (Math.hypot(tip.x - on.x, tip.z - on.z) < Math.hypot(end.x - on.x, end.z - on.z)) continue;
    const far = main.find((e) => e.pts !== pts).pts, over = [far[0], far[far.length - 1]].sort((a, b) => Math.hypot(a.x - end.x, a.z - end.z) - Math.hypot(b.x - end.x, b.z - end.z))[0];
    structure.quad(...[end, tip, over, over].flatMap((s) => [s.x, s.y - 0.012, s.z]), 'asphalt');
  }

  const c = inTo(p.at(0.5), q.at(0.5), 0.5), roof = c.y - DEEP + 0.02, base = water + 0.36;
  const belt = base + 0.52, many = Math.round((2 * Math.PI * DRUM) / 1.75);
  for (let i = 0; i < many; i++) {
    const a = ((i + 0.5) / many) * 2 * Math.PI, w = { x: Math.cos(a), z: Math.sin(a) };
    wheels.push({ x: c.x + w.x * DRUM, y: (base + 0.09 + belt) / 2, z: c.z + w.z * DRUM, n: w });
  }

  // What stands in the water. Drawn after the bridge, with the quays: the water would mirror the drum as wide as the whole bridge (mirrored.js).
  const stand = () => {
    for (const { line, n } of main) for (const s of [0, 1]) { // the blocks of granite it lies on
      const l = s < 0.5 ? [-0.9 / line.length, 0.45 / line.length] : [1 - 0.45 / line.length, 1 + 0.9 / line.length], [a, b] = l.map((k) => inTo(line.at(0), line.at(1), k));
      a.y = b.y = line.at(s < 0.5 ? 0 : 1).y;
      plate(a, b, n, 0.4, foot - a.y, foot - b.y, 0.4, -SHALLOW - 0.04, -SHALLOW - 0.04, 'granite');
      plate(a, b, n, 0.4, -SHALLOW - 0.04, -SHALLOW - 0.04, -0.3, -SHALLOW - 0.04, -SHALLOW - 0.04, 'dressed');
      for (const e of [a, b]) structure.quad(...at(e, n, -0.6, foot - e.y), ...at(e, n, 0.4, foot - e.y), ...at(e, n, 0.4, -SHALLOW - 0.04), ...at(e, n, -0.6, -SHALLOW - 0.04), 'granite');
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
    // Old piles joined by two heavy timbers keep the boats off it: north of the drum, where they pass, and along the side towards the town.
    const [north, town] = guides(p, main, c), fence = (points) => {
      for (const [i, [x, z]] of points.entries()) {
        const top = water + 1.05 + 0.1 * Math.sin(i * 2.4);
        structure.beam([x, foot, z], [x, top, z], 0.17, 0.17, 'pile');
        structure.quad(x - 0.17, top, z - 0.17, x + 0.17, top, z - 0.17, x + 0.17, top, z + 0.17, x - 0.17, top, z + 0.17, 'moss');
        if (i) for (const y of [0.35, 0.8]) structure.beam([points[i - 1][0], water + y, points[i - 1][1]], [x, water + y, z], 0.1, 0.13, 'pile');
      }
    };
    fence(north); fence(town);
  };
  return { panels, wheels, stand };
}

/** Where those piles stand, [x, z]: a row across below the bridge, and one that goes on from it. */
function guides(line, main, c) {
  const [a, b] = [line.at(0), line.at(1)], l = Math.hypot(b.x - a.x, b.z - a.z), s = a.z < b.z ? 1 : -1, way = { x: (s * (a.x - b.x)) / l, z: (s * (a.z - b.z)) / l }; // to the north
  const n = main[0].n.x > main[1].n.x ? main[0].n : main[1].n, at = (e, k) => [c.x + n.x * e + way.x * k, c.z + n.z * e + way.z * k]; // n: to the town
  const row = (count, f) => Array.from({ length: count }, (_, i) => f(i)), first = APRON + 0.4;
  return [row(9, (i) => at(-8 + i * 2, first)), row(7, (i) => at(8.6 + 0.5 * Math.sin((i / 6) * Math.PI), first - i * 2.1))];
}

/** The railing and the wheels, each in one mesh, and the mesh at the top of the railing, which one sees through. */
export function addBommen(ctx, group, { panels, wheels }) {
  if (!panels.length) return;
  const { THREE } = ctx, parts = [], net = [], Y = new THREE.Vector3(0, 1, 0), m = new THREE.Matrix4();
  const put = (list, { x, y, z, n }, own, slope = 0, colour = GREEN) => {
    const Z = new THREE.Vector3(n.x, 0, n.z), X = new THREE.Vector3().crossVectors(Y, Z);
    m.makeBasis(X.addScaledVector(Y, slope), Y, Z).setPosition(x, y, z);
    for (const g of own) list.push([g.applyMatrix4(m), colour]);
  };
  for (const p of panels) {
    const l = p.long, high = TOP - MESH, slant = Math.atan2(high - 0.14, l - 0.1), cross = Math.hypot(high - 0.14, l - 0.1);
    const X = { x: p.n.z, z: -p.n.x }, run = (p.b[0] - p.a[0]) * X.x + (p.b[2] - p.a[2]) * X.z, slope = (p.b[1] - p.a[1]) / run;
    const ends = [-1, 1].filter((s) => s < 0 || (run > 0 ? p.last : p.first)); // the last panel has a post at either end
    const own = ends.map((s) => box(THREE, 0.05, TOP, 0.06, (s * l) / 2, TOP / 2, 0));
    for (const [y, h, w] of [[TOP - 0.02, 0.04, 0.07], [high, 0.035, 0.03], [0.12, 0.035, 0.03]]) own.push(box(THREE, l, h, w, 0, y, 0));
    for (const s of [-1, 1]) own.push(new THREE.BoxGeometry(cross, 0.03, 0.012).rotateZ(s * slant).translate(0, (high + 0.12) / 2, s * 0.008));
    put(parts, p, own, slope);
    // On its inside a railing of our time, galvanised, a little higher.
    const inner = [box(THREE, l, 0.07, 0.09, 0, TOP + 0.1, -0.24), box(THREE, l, 0.04, 0.04, 0, 0.55, -0.24), ...ends.map((s) => box(THREE, 0.06, TOP + 0.1, 0.06, (s * (l - 0.06)) / 2, TOP / 2 + 0.05, -0.24))];
    put(parts, p, inner, slope, GALVANISED);
    put(net, p, [new THREE.PlaneGeometry(l, MESH).translate(0, TOP - MESH / 2, 0)], slope);
  }
  const disc = (r, t, z) => new THREE.CylinderGeometry(r, r, t, 16).rotateX(Math.PI / 2).translate(0, 0, z);
  for (const w of wheels) put(parts, w, [disc(0.21, 0.12, 0.05), disc(0.14, 0.04, 0.12), disc(0.055, 0.1, 0.16)]);
  const add = (name, list, more) => {
    const look = { vertexColors: true, name, ...more };
    const mesh = new THREE.Mesh(model(THREE, list), ctx.quality === 'cinematic' ? new THREE.MeshStandardMaterial({ ...look, roughness: 0.5 }) : new THREE.MeshLambertMaterial(look));
    mesh.name = name; mesh.castShadow = !more; mesh.receiveShadow = true;
    group.add(mesh);
  };
  add('bommen-rail', parts);
  add('bommen-net', net, { transparent: true, opacity: 0.6, depthWrite: false, side: THREE.DoubleSide });
}
