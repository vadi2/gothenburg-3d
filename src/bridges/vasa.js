// Vasabron over the moat, 1907: riveted girders in two spans that grow deeper towards a pier of granite, railings of wrought
// iron with green plaques, a tall mast over the pier on either side and round-topped stones at the ends. Rebuilt in 2019 behind
// its old sides (docs/reference/water-and-quays.md).
import { lowWater } from '../core/low-water.js';
import { announce } from '../features/sky-hung-lamps.js';
import { shining } from '../features/furniture-fine.js';
import { box, model } from '../features/street-models.js';
import { lineOf, pierNose } from './stone.js';

const VASA = { x: -59.5, z: 594.5, r: 14 }; // m
const LAND = 2.9, HALF = 0.95;               // m: how far the stone at the ends reaches out along the bridge, half the pier's thickness
const FASCIA = 0.3, COVE = 0.46, DEEP = 0.9, HAUNCH = 0.95, IN = 0.36; // m below the deck: the plate at its edge, the coving under that, the girder and what it gains at the pier; how far it stands in
const SPREAD = 0.66;                         // share of a span over which the girder grows
const PANEL = 2.2, RAILS = [0.13, 0.34, 0.55, 0.76, 0.95], TOP = 1.13, SET = 0.1; // m: between two posts; heights of the rails; from the edge of the deck
const BRACKET = 0.55, BLOCK = 0.62;          // m: between two brackets; height of the stone at the ends
const MAST = 7.6, LAMP = 6.1;                // m above the deck
const SAGE = '#717b72', PLAQUE = '#8fb39d';

/** Is this deck part of the bridge? The map has it as four lanes and two pavements. */
export function isVasa(d) {
  if (d.land || d.rail || !d.wet) return false;
  const m = d.pts[d.pts.length >> 1];
  return Math.hypot(m.x - VASA.x, m.z - VASA.z) < VASA.r;
}

/**
 * Draws it between its outer edges, [{ d, side, pts: [{ x, y, z }] }]. Plates and stone go into the Soup; returns where the small
 * parts stand, flat [x, y, z, 1, ...], the direction of the railing, the walls' outlines, and the places of masts and ends.
 */
export function drawVasa(sides, structure) {
  const out = { posts: [], plaques: [], rounds: [], brackets: [], rivets: [], turn: 0, places: [], walls: [], tops: [] };
  if (sides.length !== 2) return out;
  const [p, q] = sides.map((e) => e.pts), end = (l) => l[l.length - 1];
  // Both the same way round, so that what lies below runs straight across.
  if ((end(p).x - p[0].x) * (end(q).x - q[0].x) + (end(p).z - p[0].z) * (end(q).z - q[0].z) < 0) q.reverse();
  const lines = [p, q].map(lineOf), foot = lowWater(0.1) - 0.5, N = 48, inner = [];
  const depth = (u) => DEEP + HAUNCH * Math.max(0, 1 - Math.abs(u - 0.5) * 2 / SPREAD) ** 1.8;
  const at = (m, n, o) => [m.x + n.x * o, m.z + n.z * o];
  lines.forEach((line, k) => {
    const a0 = line.at(0.5), b0 = lines[1 - k].at(0.5), w = Math.hypot(a0.x - b0.x, a0.z - b0.z);
    const n = { x: (a0.x - b0.x) / w, z: (a0.z - b0.z) / w }, land = LAND / line.length; // n: out over the water
    // A plate from (o, y) to (o2, y2), both over the edge of the deck, along a piece of the line.
    const plate = (a, b, o, ya, yb, o2, ya2, yb2, colour) => {
      const [ax, az] = at(a, n, o), [bx, bz] = at(b, n, o), [cx, cz] = at(b, n, o2), [dx, dz] = at(a, n, o2);
      structure.quad(ax, a.y + ya, az, bx, b.y + yb, bz, cx, b.y + yb2, cz, dx, a.y + ya2, dz, colour);
    };
    const bar = (a, b, o, y, half, h) => { // a rail with a roof on it
      for (const s of [-1, 1]) plate(a, b, o + s * half, y - h, y - h, o + s * half, y, y, 'sage');
      plate(a, b, o - half, y, y, o + half, y, y, 'sage'); plate(a, b, o - half, y - h, y - h, o + half, y - h, y - h, 'sage');
    };
    for (let i = 0; i < N; i++) {
      const u = i / N, v = (i + 1) / N, a = line.at(u), b = line.at(v), da = -depth(u), db = -depth(v);
      plate(a, b, 0.05, -FASCIA, -FASCIA, 0.05, 0.05, 0.05, 'sage');
      plate(a, b, 0.05, 0.05, 0.05, -0.3, 0.05, 0.05, 'sage');
      plate(a, b, 0.05, -FASCIA, -FASCIA, -IN, -COVE, -COVE, 'sage');
      plate(a, b, -IN, da, db, -IN, -COVE + 0.02, -COVE + 0.02, 'sage');
      // Angle irons where the girder meets the coving, and the flange it stands on.
      plate(a, b, -IN + 0.02, -COVE - 0.11, -COVE - 0.11, -IN + 0.02, -COVE, -COVE, 'sage');
      plate(a, b, -IN + 0.02, da, db, -IN + 0.02, da + 0.11, db + 0.11, 'sage');
      plate(a, b, -IN - 0.16, da, db, -IN + 0.15, da, db, 'sage');
      plate(a, b, -IN + 0.15, da, db, -IN + 0.15, da + 0.03, db + 0.03, 'sage');
    }
    // Flat bars that stiffen the web.
    const L = line.length, webs = Math.round(L / 2.1);
    for (let i = 1; i < webs; i++) {
      const c = line.at(i / webs), e = line.at(i / webs + 0.09 / L), d = -depth(i / webs);
      plate(c, e, -IN + 0.035, d, d, -IN + 0.035, -COVE, -COVE, 'sage');
      for (const s of [c, e]) structure.quad(...low(s, -IN, d), ...low(s, -IN + 0.035, d), ...low(s, -IN + 0.035, -COVE), ...low(s, -IN, -COVE), 'sage');
    }
    function low(s, o, y) { const [x, z] = at(s, n, o); return [x, s.y + y, z]; }
    const stand = (list, m, o, y) => { const c = line.at(m / L); list.push(...low(c, o, y), 1); };
    for (let m = LAND + 0.3, c = Math.floor((L - 2 * LAND) / BRACKET); c-- > 0; m += BRACKET) stand(out.brackets, m, 0.05, -FASCIA);
    for (let m = LAND; m < L - LAND; m += 0.14) { stand(out.rivets, m, -IN + 0.02, -COVE - 0.055); stand(out.rivets, m, -IN + 0.02, 0.055 - depth(m / L)); }
    // The railing between the stones: posts, rails, and in the middle of every panel a pair of plaques.
    const span = L - 2 * LAND, m = 2 * Math.round(span / PANEL / 2), step = span / m;
    for (let i = 0; i < m; i++) {
      const a = line.at((LAND + i * step) / L), b = line.at((LAND + (i + 1) * step) / L);
      for (const y of RAILS) bar(a, b, -SET, y, 0.011, 0.022);
      bar(a, b, -SET, TOP, 0.027, 0.045);
      if (i) stand(out.posts, LAND + i * step, -SET, 0);
      stand((Math.min(i, m - 1 - i) % 4 === 2) ? out.rounds : out.plaques, LAND + (i + 0.5) * step, -SET, 0);
    }
    // Stone at the ends: a low wall with a coping. What stands on it comes from addVasa().
    for (const s of [0, 1]) {
      const from = s ? 1 : 0, to = s ? 1 - land : land, a = line.at(from), b = line.at(to), deep = -1.9;
      for (const [o, lo, hi] of [[0.12, deep, BLOCK - 0.16], [-0.42, -0.1, BLOCK - 0.16], [0.18, BLOCK - 0.16, BLOCK], [-0.48, BLOCK - 0.16, BLOCK]]) plate(a, b, o, lo, lo, o, hi, hi, hi === BLOCK ? 'dressed' : 'granite');
      plate(a, b, -0.48, BLOCK, BLOCK, 0.18, BLOCK, BLOCK, 'dressed'); plate(a, b, 0.12, BLOCK - 0.16, BLOCK - 0.16, 0.18, BLOCK - 0.16, BLOCK - 0.16, 'dressed');
      for (const e of [a, b]) structure.quad(...low(e, -0.48, -0.1), ...low(e, 0.18, e === b ? deep : -0.1), ...low(e, 0.18, BLOCK), ...low(e, -0.48, BLOCK), 'granite');
      out.walls.push(Float64Array.of(...at(a, n, 0.2), ...at(b, n, 0.2), ...at(b, n, -0.45), ...at(a, n, -0.45)));
      const l = Math.hypot(b.x - a.x, b.z - a.z), way = { x: (b.x - a.x) / l, z: (b.z - a.z) / l };
      // The stone with a round top at the street's end.
      const t = 0.42 / l, g = { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, z: a.z + (b.z - a.z) * t }, [gx, gz] = at(g, n, -0.15);
      const ring = (h) => [[-h, -h], [h, -h], [h, h], [-h, h]].map(([i, o]) => [gx + way.x * i + n.x * o, gz + way.z * i + n.z * o]);
      for (const [h, lo, hi] of [[0.36, -0.15, BLOCK + 0.5], [0.4, BLOCK + 0.5, BLOCK + 0.62]]) {
        const c = ring(h);
        c.forEach(([x0, z0], i) => { const [x1, z1] = c[(i + 1) % 4]; structure.quad(x0, g.y + lo, z0, x1, g.y + lo, z1, x1, g.y + hi, z1, x0, g.y + hi, z0, h < 0.4 ? 'granite' : 'dressed'); });
        for (const y of [lo, hi]) structure.quad(...c.flatMap(([x, z]) => [x, g.y + y, z]), 'dressed');
      }
      out.tops.push(gx, g.y + BLOCK + 0.62, gz, 1);
      out.places.push({ x: low(b, -0.15, 0)[0], y: b.y, z: low(b, -0.15, 0)[2], n, way, drop: b.y - a.y });
    }
    const c = line.at(0.5), [mx, mz] = at(c, n, -0.12), inside = { x: c.x - n.x * 0.3, y: c.y, z: c.z - n.z * 0.3 };
    out.places.push({ x: mx, y: c.y, z: mz, n, mast: true, w });
    inner.push({ ...inside, n });
    pierNose(structure, inside, n, HALF, foot, c.y - depth(0.5) - 0.01, 0);
    pierNose(structure, inside, n, HALF + 0.12, foot, foot + 0.7, 0.1); // the ledge at the water
  });
  const [e, f] = lines, a = e.at(0), b = e.at(1);
  out.turn = -Math.atan2(b.z - a.z, b.x - a.x);
  // From one side to the other: the floor, the inner girders and the pier.
  const mix = (g, h, t) => ({ x: g.x + (h.x - g.x) * t, y: g.y + (h.y - g.y) * t, z: g.z + (h.z - g.z) * t });
  for (let i = 0; i < N; i++) {
    const u = i / N, v = (i + 1) / N, c = [e.at(u), e.at(v), f.at(v), f.at(u)], y = -COVE + 0.01;
    structure.quad(...c.flatMap((s) => [s.x, s.y + y, s.z]), 'concrete');
    for (let t = 1; t < 6; t++) {
      const g = mix(c[0], c[3], t / 6), h = mix(c[1], c[2], t / 6);
      structure.quad(g.x, g.y - depth(u), g.z, h.x, h.y - depth(v), h.z, h.x, h.y + y, h.z, g.x, g.y + y, g.z, 'concrete');
    }
  }
  for (const [half, top] of [[HALF, null], [HALF + 0.12, foot + 0.7]]) {
    const y = top ?? e.at(0.5).y - depth(0.5) - 0.01, c = inner.flatMap(({ x, z, n }) => [-half, half].map((t) => ({ x: x - n.z * t, z: z + n.x * t })));
    for (const [g, h] of [[c[1], c[2]], [c[3], c[0]]]) structure.quad(g.x, foot, g.z, h.x, foot, h.z, h.x, y, h.z, g.x, y, g.z, 'granite');
    structure.quad(...c.flatMap((s) => [s.x, y, s.z]), 'dressed');
  }
  return out;
}

/** The small parts that come many times: [geometry, colour, how far they show in m], by name. */
export function vasaGeometries(THREE, turn) {
  const plate = (w, h, t, x, y, z) => box(THREE, w, h, t, x, y, z), disc = (r, t, y, x) => new THREE.CylinderGeometry(r, r, t, 18).rotateX(Math.PI / 2).translate(x, y, 0);
  const posts = model(THREE, [[plate(0.065, TOP, 0.03, 0, TOP / 2, 0), SAGE], [new THREE.SphereGeometry(0.045, 8, 6).translate(0, TOP - 0.02, 0), SAGE]]);
  const middle = [[plate(0.03, 0.95, 0.018, 0, 0.475, 0), SAGE]];
  const plaques = [...middle], rounds = [...middle];
  for (const s of [-1, 1]) {
    plaques.push([plate(0.04, 0.56, 0.02, s * 0.14, 0.56, 0), SAGE], [plate(0.07, 0.4, 0.028, s * 0.062, 0.56, 0), PLAQUE], [disc(0.045, 0.034, 0.56, s * 0.062), SAGE]);
    rounds.push([disc(0.16, 0.03, 0.56, s * 0.21), SAGE], [disc(0.125, 0.044, 0.56, s * 0.21), PLAQUE]);
  }
  const bracket = model(THREE, [[plate(0.035, FASCIA + 0.02, 0.05, 0, FASCIA / 2, 0.02), SAGE], [new THREE.BoxGeometry(0.035, 0.03, 0.36).rotateX(-0.44).translate(0, -0.06, -0.14), SAGE]]);
  const all = { posts, plaques: model(THREE, plaques), rounds: model(THREE, rounds), brackets: bracket, rivets: new THREE.SphereGeometry(0.017, 5, 4) };
  for (const g of Object.values(all)) g.rotateY(turn);
  return all;
}

// The letters of the name in strokes, in a box 1 wide and 1 high.
const LETTERS = { V: [[0, 1, 0.5, 0, 1, 1]], A: [[0, 0, 0.5, 1, 1, 0], [0.22, 0.4, 0.78, 0.4]], S: [[1, 0.92, 0.3, 1, 0, 0.75, 1, 0.3, 0.7, 0, 0, 0.08]],
  B: [[0, 0, 0, 1, 0.8, 0.95, 0.8, 0.6, 0, 0.53], [0.8, 0.55, 1, 0.3, 0.8, 0.03, 0, 0]], R: [[0, 0, 0, 1, 0.85, 0.95, 0.85, 0.55, 0, 0.45], [0.35, 0.47, 1, 0]],
  O: [[0.5, 0, 0.05, 0.25, 0.05, 0.75, 0.5, 1, 0.95, 0.75, 0.95, 0.25, 0.5, 0]], N: [[0, 0, 0, 1, 1, 0, 1, 1]] };

/** The round top of the stones at the ends. */
export const stoneTop = (THREE) => new THREE.LatheGeometry([[0.33, 0], [0.31, 0.06], [0.3, 0.42], [0.34, 0.47], [0.34, 0.56], [0.3, 0.7], [0.2, 0.83], [0.1, 0.89], [0, 0.905]].map(([r, y]) => new THREE.Vector2(r, y)), 20);

/** The masts with the bridge's name, the wire between them with its lamp, and the medallions and scrolls at the ends. */
export function addVasa(ctx, group, places) {
  if (!places.length) return;
  const { THREE } = ctx, parts = [];
  const tube = (pts, r, n = 14) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((v) => new THREE.Vector3(...v))), n, r, 6);
  const spiral = (x, y, r, s, turns = 1.4) => tube(Array.from({ length: 12 }, (_, i) => { const t = i / 11, a = s * t * turns * Math.PI * 2, k = r * (1 - 0.78 * t); return [x + s * k * Math.cos(a), y + k * Math.sin(a), 0]; }), 0.017, 22);
  const disc = (r, t, x, y) => new THREE.CylinderGeometry(r, r, t, 24).rotateX(Math.PI / 2).translate(x, y, 0);
  const lathe = (pts, n) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), n);
  const m = new THREE.Matrix4(), Y = new THREE.Vector3(0, 1, 0);
  for (const { x, y, z, n, way, mast, w, drop } of places) {
    const Z = new THREE.Vector3(n.x, 0, n.z), X = new THREE.Vector3().crossVectors(Y, Z), own = [];
    if (mast) {
      own.push([lathe([[0.2, -0.95], [0.2, -0.85], [0.15, -0.75], [0.15, 0.1], [0.24, 0.16], [0.24, 0.3], [0.14, 0.42], [0.13, 1.2], [0.17, 1.26], [0.12, 1.34], [0.105, 2.6], [0.14, 2.68], [0.1, 2.78], [0.085, 5], [0.07, MAST], [0.1, MAST + 0.03], [0.06, MAST + 0.12], [0, MAST + 0.3]], 14), SAGE]);
      own.push([box(THREE, 0.5, 0.5, 0.3, 0, -0.3, -0.12), SAGE]);
      // Ironwork on both sides of its foot, and the plate with the name.
      for (const s of [-1, 1]) {
        own.push([tube([[s * 0.95, 0.12, 0], [s * 0.6, 0.35, 0], [s * 0.35, 0.9, 0], [s * 0.16, 1.7, 0]], 0.026), SAGE], [tube([[s * 0.7, 1.12, 0], [s * 0.42, 1.3, 0], [s * 0.3, 1.65, 0], [s * 0.14, 2.15, 0]], 0.02), SAGE]);
        own.push([spiral(s * 0.52, 0.86, 0.17, s), SAGE], [spiral(s * 0.34, 2.22, 0.12, s), SAGE], [spiral(s * 0.68, 0.38, 0.13, -s), SAGE]);
        const face = s * 0.17;
        own.push([box(THREE, 1.3, 0.26, 0.02, 0, 1.86, s * 0.15), SAGE]);
        for (const e of [-1, 1]) own.push([box(THREE, 1.34, 0.03, 0.035, 0, 1.86 + e * 0.13, s * 0.155), SAGE]);
        [...'VASABRON'].forEach((ch, i) => {
          for (const line of LETTERS[ch]) for (let k = 0; k + 3 < line.length; k += 2) {
            const at = (j) => [((i - 3.5) * 0.15 + (line[j] - 0.5) * 0.095) * s, 1.86 + (line[j + 1] - 0.5) * 0.15];
            const [ax, ay] = at(k), [bx, by] = at(k + 2), l = Math.hypot(bx - ax, by - ay);
            own.push([new THREE.BoxGeometry(l + 0.018, 0.024, 0.012).rotateZ(Math.atan2(by - ay, bx - ax)).translate((ax + bx) / 2, (ay + by) / 2, face), PLAQUE]);
          }
        });
      }
      // Half of the wire: the other mast brings the rest.
      own.push([tube([[0, LAMP + 0.75, -0.08], [0, LAMP + 0.5, -w / 4], [0, LAMP + 0.42, -w / 2 - 0.02]], 0.012, 8), '#2b2f2c']);
    } else {
      const s = Math.sign(way.x * X.x + way.z * X.z); // where the water is, seen along X
      const sx = (v) => v * s;
      own.push([disc(0.3, 0.08, sx(-0.2), 0.98), SAGE], [disc(0.235, 0.11, sx(-0.2), 0.98), PLAQUE]);
      for (const o of [0.13, -0.53]) own.push([box(THREE, 0.06, 0.95, 0.04, sx(o), 0.86, 0), SAGE]);
      own.push([box(THREE, 0.7, 0.05, 0.05, sx(-0.2), TOP + 0.2, 0), SAGE]);
      own.push([tube([[sx(-0.53), TOP + 0.12, 0], [sx(-1), 1.16 - drop * 0.2, 0], [sx(-1.5), 0.9 - drop * 0.4, 0], [sx(-2.1), 0.85 - drop * 0.6, 0]], 0.028), SAGE]);
      own.push([spiral(sx(-0.82), 0.86, 0.17, -s), SAGE], [spiral(sx(-1.25), 0.76 - drop * 0.35, 0.12, s), SAGE], [spiral(sx(-1.68), 0.74 - drop * 0.5, 0.09, -s), SAGE]);
    }
    m.makeBasis(X, Y, Z).setPosition(x, y, z);
    for (const [g, c] of own) parts.push([g.applyMatrix4(m), c]);
  }
  // The lamp in the middle of the street, hung from the wire.
  const [a, b] = places.filter((p) => p.mast), lamp = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, z: (a.z + b.z) / 2 };
  parts.push([lathe([[0.03, 0.42], [0.05, 0.3], [0.1, 0.25], [0.12, 0.12], [0.3, 0.02], [0.3, 0]], 16).translate(lamp.x, lamp.y + LAMP, lamp.z), '#3a4640']);
  const glass = '#efeee8';
  parts.push([lathe([[0.2, 0.02], [0.19, -0.05], [0.12, -0.12], [0, -0.14]], 14).translate(lamp.x, lamp.y + LAMP, lamp.z), glass]);
  const geo = model(THREE, parts), c = geo.attributes.color.array;
  for (let i = 0; i < c.length; i += 3) if (c[i] > 0.6) for (let k = 0; k < 3; k++) c[i + k] *= 4; // what shines at night: see shining()
  const look = { vertexColors: true, side: THREE.DoubleSide, name: 'vasa-iron' };
  const mesh = new THREE.Mesh(geo, shining(ctx.quality === 'cinematic' ? new THREE.MeshStandardMaterial({ ...look, roughness: 0.55 }) : new THREE.MeshLambertMaterial(look), ctx.sky?.uniforms?.lamps ?? { value: 0 }));
  mesh.name = 'vasa-iron'; mesh.castShadow = mesh.receiveShadow = true;
  group.add(mesh);
  let told = false; // its glow, once furniture.js has listed the others
  ctx.onUpdate(() => { if (!told && ctx.lampHeads) { told = true; announce(ctx, [{ ...lamp, up: LAMP, rot: Math.atan2(a.x - b.x, a.z - b.z) }]); } });
}
