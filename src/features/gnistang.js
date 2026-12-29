// Västerleden at Gnistängstunneln: the concrete fronts of its two mouths, the long covers over the carriageway beside each, and the footbridge over the motorway south of it.
// Where they stand, their colours and the ribs of the covers are off the city's photo from above of 2025 (only looked at), the ground is its scan (pipeline/far_cuttings.py).
// What the photo does not show is a guess: how high covers and mouths are, the posts under the covers, the railings and the columns of the bridge.
import * as THREE from 'three';
import { createSites, paint } from '../core/landmark-kit.js';
import { beam, edges, facade, wall } from './landmarks/facade.js';
import { slim } from '../yards/slim.js';

const O = [-4400, 4200], local = ([x, z]) => [x - O[0], z - O[1]]; // x to the east, z to the south from there; heights are the game's own
const CONCRETE = paint('#b3aea2', 0), COPING = paint('#c6c1b4', 0), SHADE = paint('#6d6a63', 0), DARK = paint('#232322', 0), BLACK = paint('#070707', 0), ASPHALT = paint('#4b4a49', 0);
const STEEL = paint('#8f9694', 0), WALKED = paint('#8b857f', 'paving');
const DEEP = 6, BACK = 9;      // m from a front to the end of what one sees of the tunnel, and to where the rock has closed over it
const HIGH = 6;                // m, a mouth
// left, right: the ends of the front for who drives in. mouths: [from, to], m from its left end. top: its height.
// cover: the two edges of the roof before it, from the front outwards.
export const FRONTS = [
  { left: [-4270.4, 3579.3], right: [-4238, 3584.3], top: 40.5, mouths: [[6.4, 18.2], [19.4, 30.4]], colour: paint('#464845', 0), rib: paint('#6a6c67', 0),
    cover: [[[-4263.2, 3580], [-4258.6, 3538.6], [-4255.4, 3510], [-4253.3, 3488]], [[-4253.1, 3581.5], [-4247.8, 3538.6], [-4244.3, 3510], [-4241.1, 3488]]] },
  { left: [-4525.9, 4234.7], right: [-4557.3, 4216.9], top: 40, mouths: [[8, 19], [20.2, 30.6]], colour: paint('#7f867b', 0), rib: paint('#a3a99c', 0),
    cover: [[[-4533.9, 4230.9], [-4553.7, 4280], [-4563.6, 4309.3]], [[-4543.5, 4225.5], [-4566.6, 4280], [-4574.3, 4305.7]]] },
];
const OVER = 6.2, THICK = 0.45, FIELD = 5.7; // m from the road up to a cover, how thick it is, and from rib to rib
export const DECK = { from: [-4586, 4827.1], to: [-4516.8, 4807.5], half: 2.35, rise: 0.5, columns: [0.2, 0.585, 0.86] }; // columns: beside the lanes and between them
const SLAB = 0.7, RAIL = 1.15; // m
const SEEN = 1800;             // m from which it is drawn

const long = DECK.to.map((v, i) => v - DECK.from[i]), LENGTH = Math.hypot(...long), ux = long[0] / LENGTH, uz = long[1] / LENGTH;
/** Along the bridge from 0 to 1, and m to its side; null beside it. */
function onDeck(x, z) {
  const dx = x - DECK.from[0], dz = z - DECK.from[1], t = (dx * ux + dz * uz) / LENGTH, side = dz * ux - dx * uz;
  return t < 0 || t > 1 || Math.abs(side) > DECK.half ? null : t;
}
const strip = ([ax, az], [bx, bz], half) => { const l = Math.hypot(bx - ax, bz - az), u = (-(bz - az) / l) * half, v = ((bx - ax) / l) * half; return [[ax + u, az + v], [bx + u, bz + v], [bx - u, bz - v], [ax - u, az - v]]; };
const deckPoint = (t, side = 0) => [DECK.from[0] + long[0] * t - uz * side, DECK.from[1] + long[1] * t + ux * side];

/** A front's own measure: s m from its left end, d m into the hill. */
function measure({ left: [ax, az], right: [bx, bz] }) {
  const l = Math.hypot(bx - ax, bz - az), x = (bx - ax) / l, z = (bz - az) / l;
  return { wide: l, at: (s, d) => [ax + x * s - z * d, az + z * s + x * d] };
}

/** The fields of a cover from the front outwards: corners [left, right] at each rib. */
function ribs({ cover: [left, right] }) {
  const whole = (line) => line.slice(1).reduce((sum, p, i) => sum + Math.hypot(p[0] - line[i][0], p[1] - line[i][1]), 0);
  const at = (line, t) => {
    let rest = t * whole(line);
    for (let i = 1; ; i++) {
      const [a, b] = [line[i - 1], line[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (rest <= l || i === line.length - 1) return a.map((v, k) => v + (b[k] - v) * rest / l);
      rest -= l;
    }
  };
  const n = Math.round(whole(left) / FIELD);
  return Array.from({ length: n + 1 }, (_, i) => [at(left, i / n), at(right, i / n)]);
}

export default {
  name: 'gnistang',
  order: 13, // before trees are planted, as molndal-station.js
  async init(ctx) {
    if (!ctx.outskirtsComing) return; // no ground there
    const flat = (ring) => Float64Array.from(ring.flat());
    for (const front of FRONTS) {
      const { wide, at } = measure(front);
      ctx.addCollider(flat([at(0, 0), at(wide, 0), at(wide, 2), at(0, 2)]), 'landmark');
      for (const [a, b] of ribs(front)) for (const p of [a, b]) ctx.addCollider(flat(strip([p[0] - 0.25, p[1]], [p[0] + 0.25, p[1]], 0.25)), 'landmark');
      const line = ribs(front);
      ctx.addCollider(flat([line[0][0], line[0][1], line.at(-1)[1], line.at(-1)[0]]), 'canopy'); // canopies.js: keeps the trees out, and lets the rider in
    }
    ctx.addCollider(flat(strip(DECK.from, DECK.to, DECK.half)), 'canopy');
    const { kit, mat } = await createSites(ctx, 'gnistang');
    ctx.later('gnistang', async ({ add, until }) => {
      await until(() => !ctx.outskirtsBuilding);
      if (!ctx.terrain?.beyond) throw new Error('no ground beyond the map');
      const p = kit.parts(), f = facade(p, 17), ground = ctx.farGround;
      const covers = FRONTS.map((front) => { drawFront(f, front, ground); return drawCover(p, f, front, ground); });
      const ends = [DECK.from, DECK.to].map((q) => ground(...q) + 0.06), deckY = (t) => ends[0] + (ends[1] - ends[0]) * t + DECK.rise * 4 * t * (1 - t);
      drawBridge(p, f, deckY, ground);
      f.done();
      const mesh = new THREE.Mesh(p.merge(), mat);
      mesh.name = 'gnistang';
      mesh.position.set(O[0], 0, O[1]);
      mesh.castShadow = mesh.receiveShadow = true;
      mesh.userData.maxDist = SEEN;
      await add(slim(mesh));

      // One rides on the bridge as on any other: up there on it, below it on the ground. Its railings stop who is up there.
      const under = ctx.terrain.beyond;
      ctx.terrain.beyond = (x, z, y) => {
        const h = under(x, z, y), t = onDeck(x, z);
        if (t === null) return h;
        const top = deckY(t);
        return top < (y ?? Infinity) + 1.5 ? Math.max(h, top) : h;
      };
      for (const side of [-1, 1]) ctx.addCollider(flat(strip(deckPoint(0, side * (DECK.half - 0.1)), deckPoint(1, side * (DECK.half - 0.1)), 0.1)), 'screen', Math.min(...ends) - 1);
      ctx.addRoof((x, z) => {
        const t = onDeck(x, z);
        if (t !== null) return ctx.player.position.y > deckY(t) - 1.5 ? null : { under: deckY(t) - SLAB, top: deckY(t) };
        for (const roof of covers) if (inQuads(roof.quads, x, z)) return { under: roof.y(x, z) - THICK, top: roof.y(x, z) };
        return null;
      });
    }, { standard: true });
  },
};

const inside = (ring, x, z) => {
  let hit = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) if (ring[i][1] > z !== ring[j][1] > z && x < ((ring[j][0] - ring[i][0]) * (z - ring[i][1])) / (ring[j][1] - ring[i][1]) + ring[i][0]) hit = !hit;
  return hit;
};
const inQuads = (quads, x, z) => quads.some((q) => inside(q, x, z));
const UP = [0, 1, 0], DOWN = [0, -1, 0];

/** The wall across the cutting with its openings, the first piece of the tunnel behind each, and the top of it back to the rock. */
function drawFront(f, front, ground) {
  const { wide, at } = measure(front), P = (s, d, y) => { const [x, z] = local(at(s, d)); return [x, y, z]; };
  const [ox, oz] = at(0, -1).map((v, i) => v - front.left[i]), out = [ox, 0, oz], along = [-oz, 0, ox];
  const road = front.mouths.map(([a, b]) => ground(...at((a + b) / 2, -4))), foot = Math.min(...road) - 1.5, { top, mouths } = front;
  const face = (s0, s1, y0, y1) => f.quad(CONCRETE, P(s0, 0, y0), P(s1, 0, y0), P(s1, 0, y1), P(s0, 0, y1), out);
  let from = 0;
  mouths.forEach(([a, b], i) => {
    const y = road[i], lintel = y + HIGH;
    face(from, a, foot, top);
    face(a, b, lintel, top);
    from = b;
    for (const [d0, d1, side, lid] of [[0, 1.6, CONCRETE, SHADE], [1.6, DEEP, SHADE, DARK]]) { // it gets darker towards its end
      f.quad(side, P(a, d0, foot), P(a, d1, foot), P(a, d1, lintel), P(a, d0, lintel), along);
      f.quad(side, P(b, d0, foot), P(b, d1, foot), P(b, d1, lintel), P(b, d0, lintel), along.map((v) => -v));
      f.quad(lid, P(a, d0, lintel), P(b, d0, lintel), P(b, d1, lintel), P(a, d1, lintel), DOWN);
    }
    f.quad(ASPHALT, P(a, -0.5, y + 0.12), P(b, -0.5, y + 0.12), P(b, DEEP, y + 0.12), P(a, DEEP, y + 0.12), UP);
    f.quad(BLACK, P(a, DEEP, foot), P(b, DEEP, foot), P(b, DEEP, lintel), P(a, DEEP, lintel), out);
  });
  face(from, wide, foot, top);
  for (const [s, way] of [[0, -1], [wide, 1]]) f.quad(CONCRETE, P(s, 0, foot), P(s, BACK, foot), P(s, BACK, top), P(s, 0, top), along.map((v) => v * way));
  f.quad(CONCRETE, P(0, 0, top), P(wide, 0, top), P(wide, BACK, top), P(0, BACK, top), UP);
  // the coping, a little out over the wall
  const ring = [at(-0.3, -0.25), at(wide + 0.3, -0.25), at(wide + 0.3, 0.6), at(-0.3, 0.6)].map(local);
  for (const e of edges(ring)) wall(f, e, top - 0.35, top + 0.35, COPING);
  f.quad(COPING, ...ring.map(([x, z]) => [x, top + 0.35, z]), UP);
  f.quad(COPING, ...ring.map(([x, z]) => [x, top - 0.35, z]), DOWN);
}

/** The roof over one carriageway: a slab from rib to rib, a rib on it, and a post at both ends of each. */
function drawCover(p, f, front, ground) {
  const lines = ribs(front), tops = lines.map(([a, b]) => ground((a[0] + b[0]) / 2, (a[1] + b[1]) / 2) + OVER);
  const P = ([x, z], y) => [x - O[0], y, z - O[1]], quads = [];
  for (let i = 1; i < lines.length; i++) {
    const [a, b] = lines[i - 1], [d, c] = lines[i], y0 = tops[i - 1], y1 = tops[i], side = [b[0] - a[0], 0, b[1] - a[1]];
    quads.push([a, b, c, d]);
    f.quad(front.colour, P(a, y0), P(b, y0), P(c, y1), P(d, y1), UP);
    f.quad(SHADE, P(a, y0 - THICK), P(b, y0 - THICK), P(c, y1 - THICK), P(d, y1 - THICK), DOWN);
    f.quad(CONCRETE, P(b, y0 - THICK), P(c, y1 - THICK), P(c, y1), P(b, y0), side);
    f.quad(CONCRETE, P(a, y0 - THICK), P(d, y1 - THICK), P(d, y1), P(a, y0), side.map((v) => -v));
  }
  lines.forEach(([a, b], i) => {
    beam(p, P(a, tops[i] + 0.02), P(b, tops[i] + 0.02), 0.16, front.rib);
    beam(p, P(a, tops[i] - THICK - 0.15), P(b, tops[i] - THICK - 0.15), 0.6, SHADE);
    for (const q of [a, b]) { const y = ground(...q) - 0.5, h = tops[i] - THICK - y; p.box(0.45, h, 0.45, CONCRETE, q[0] - O[0], y + h / 2, q[1] - O[1]); }
  });
  const [a, b] = lines.at(-1), [c] = lines.at(-2), last = tops.at(-1);
  f.quad(CONCRETE, P(a, last - THICK), P(b, last - THICK), P(b, last), P(a, last), [a[0] - c[0], 0, a[1] - c[1]]);
  const mean = (x, z) => tops[Math.max(0, quads.findIndex((q) => inside(q, x, z)))];
  return { quads, y: mean };
}

/** Its slab as a flat arch, an edge beam and a railing along each side, and columns beside and between the lanes. */
function drawBridge(p, f, deckY, ground) {
  const n = Math.ceil(LENGTH / 3), P = (t, side, up) => { const [x, z] = local(deckPoint(t, side)); return [x, deckY(t) + up, z]; };
  const across = [-uz, 0, ux], { half } = DECK, edge = half - 0.3;
  for (let i = 0; i < n; i++) {
    const a = i / n, b = (i + 1) / n;
    f.quad(WALKED, P(a, -edge, 0), P(a, edge, 0), P(b, edge, 0), P(b, -edge, 0), UP);
    f.quad(SHADE, P(a, -half, -SLAB), P(a, half, -SLAB), P(b, half, -SLAB), P(b, -half, -SLAB), DOWN);
    for (const s of [-1, 1]) {
      f.quad(CONCRETE, P(a, s * half, -SLAB), P(b, s * half, -SLAB), P(b, s * half, 0.2), P(a, s * half, 0.2), across.map((v) => v * s));
      f.quad(CONCRETE, P(a, s * edge, 0), P(b, s * edge, 0), P(b, s * edge, 0.2), P(a, s * edge, 0.2), across.map((v) => -v * s));
      f.quad(COPING, P(a, s * edge, 0.2), P(b, s * edge, 0.2), P(b, s * half, 0.2), P(a, s * half, 0.2), UP);
      const r = s * (half - 0.15);
      for (const h of [0.5, 0.8]) beam(p, P(a, r, h), P(b, r, h), 0.05, STEEL);
      beam(p, P(a, r, RAIL), P(b, r, RAIL), 0.09, STEEL);
      for (const t of [a, (a + b) / 2]) beam(p, P(t, r, 0.1), P(t, r, RAIL), 0.06, STEEL);
    }
  }
  for (const t of DECK.columns) for (const s of [-1.1, 1.1]) {
    const [x, z] = deckPoint(t, s), foot = ground(x, z) - 0.6, top = deckY(t) - SLAB + 0.05;
    p.cyl(0.36, 0.36, top - foot, 14, CONCRETE, x - O[0], (top + foot) / 2, z - O[1]);
  }
  for (const [t, way] of [[0, 1], [1, -1]]) { // what it rests on at the banks
    const ring = strip(deckPoint(t - way * 0.5 / LENGTH), deckPoint(t + way * 1.6 / LENGTH), half - 0.05), foot = Math.min(...ring.map((q) => ground(...q))) - 1;
    for (const e of edges(ring.map(local))) wall(f, e, foot, deckY(t) - 0.06, CONCRETE);
  }
}
