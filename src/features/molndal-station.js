// The station of Mölndal, 2001 to 2003 by Wingårdhs: up on Mölndalsbron, with the trams, the slip road and the motorway passing below. See docs/reference/molndal-centre.md.
// Outlines, stairs, footbridge and what lies on which level are OpenStreetMap's; the shapes and colours are off photos of 2003 (only looked at). All heights, and where the columns stand, are guesses.
// The bridge itself (outskirts.js) rises over the tracks, to a little above the floor of the hall: the forecourt slopes up to it.
import * as THREE from 'three';
import { createSites, paint } from '../core/landmark-kit.js';
import { pointInRing } from '../core/geo.js';
import { LIT, ROOM, UNLIT, at, beam, edges, facade, rect, wall } from './landmarks/facade.js';
import { piece } from './landmarks/lyckholms.js';
import { slim } from '../yards/slim.js';

const O = [3021, 5752], local = (ring) => ring.map(([x, z]) => [x - O[0], z - O[1]]); // x to the east, z to the south from there; heights are the game's own
const STEEL = paint('#46534e', 0), DARK = paint('#2f3534', 0), EDGE = paint('#3b4245', 0), ROOF = paint('#7d8486', 'copper'), PALE = paint('#c9cbc4', 0), CONCRETE = paint('#b5b3ab', 0), FLOOR = paint('#96938c', 'paving');
const WOOD = paint('#b58a5c', 'wood'), SLATE = paint('#4b4844', 'slate'), GLASS = paint('#7f969b', 0), LAMP = paint('#ece3c4', 0);
const TINTS = ['#c9782f', '#c9a437', '#a8484c', '#7fa6b8', '#8fae86'].map((c) => paint(c, 'paneLit')); // orange, yellow, red, pale blue and pale green panes among the clear ones

const HIGH = 10.1, THICK = 0.5; // m: the floor of the hall, and what carries it
// The deck: [x, z, height], and its triangles. It ends just under the edge of the bridge.
const DECK = local([[3005.4, 5751.7], [3018.6, 5749.8], [3050.5, 5746], [3049.4, 5751.7], [3036, 5759.5], [3019.3, 5769.3], [3007.3, 5779.1], [3006.8, 5793.1], [3013.5, 5790.1], [3028.9, 5783.1], [3036, 5779.9]])
  .map((q, i) => [...q, [HIGH, HIGH, HIGH, HIGH, HIGH, HIGH, HIGH, 9.8, 10.05, 10.55, 10.75][i]]);
const DECK_PARTS = [[0, 1, 5], [1, 2, 3], [1, 3, 5], [4, 10, 9], [4, 9, 5], [5, 9, 8], [5, 8, 6], [6, 8, 7], [0, 5, 6]];
const DECK_RIM = [0, 1, 2, 3, 4, 10, 9, 8, 7, 6];
const DECK_RAILS = [[0, 6], [6, 7], [3, 4], [4, 10]]; // open edges
// The open roof over the bus stops: two long points, the southern one rises.
const COVER = local([[3005.4, 5751.7], [3018.6, 5749.8], [3050.5, 5746], [3049.4, 5751.7], [3019.3, 5769.3], [3007.3, 5779.1], [3014.5, 5757]]).map((q, i) => [...q, [14.3, 13.9, 13.5, 13.5, 13.2, 16.6, 13.4][i]]);
const COVER_PARTS = [0, 1, 2, 3, 4, 5].map((i) => [i, (i + 1) % 6, 6]);
const COVER_POSTS = local([[3012.2, 5757.5], [3012.4, 5766.5], [3009, 5774], [3020.5, 5762.5], [3033, 5756.5]]);
// The tram hall: its floor is shorter than its roof, for the north end leans out like the bow of a ferry.
const HALL = local([[3009, 5730.8], [3017.5, 5730.3], [3018.6, 5749.8], [3009.7, 5751.7]]), LEAN = 6, BOW = 17.4, STERN = 14.3; // m: how far it leans, and the roof at its two ends
const UNDER = local([[3010.2, 5739.3], [3017.1, 5738.2], [3011.1, 5748.5], [3017.3, 5749], [3012.3, 5762], [3020.8, 5764], [3013.6, 5778], [3021.5, 5779], [3034.5, 5752.5], [3034.3, 5765], [3034.3, 5778], [3047.3, 5749.3]]); // columns under hall and deck, clear of tracks and lanes
const LIFT = local(rect(3015.6, 3018.4, 5740.6, 5746.2)), STAIR = local([[3020.1, 5732.6], [3021.3, 5749.3]]); // the glass box down to the trams; from the foot of the stairs to their head
// The footbridge over the motorway, and its columns between the lanes
const WALK = local([[3050, 5748.9], [3095.4, 5725.8]]), WALK_HALF = 2.2, WALK_END = 11.9, WALK_POSTS = local([[3063, 5742.3], [3079.4, 5733.9]]);
// The hall over the railway platform, along its own axis: [m from its north end, m to the east of the middle]
const TRAIN = local([[3086.05, 5688.2]])[0], TURN = [0.1775, 0.984], TRAIN_LONG = 37, TRAIN_HALF = 2.75;
const SHELTERS = [[[3077.1, 5629.2], [3079.5, 5644.6], [3076.3, 5645.1], [3073.9, 5629.7]], [[3080.2, 5648.8], [3082.6, 5664.2], [3079.4, 5664.7], [3077, 5649.3]], [[3083.6, 5667], [3086, 5682.4], [3082.9, 5682.9], [3080.4, 5667.5]]].map(local);

const along = (s, d) => [TRAIN[0] + TURN[0] * s + TURN[1] * d, TRAIN[1] + TURN[1] * s - TURN[0] * d];
const trainRing = (s0, s1, half = TRAIN_HALF) => [along(s0, -half), along(s0, half), along(s1, half), along(s1, -half)];
const TRAIN_POSTS = [along(1.6, -1.9), along(1.6, 1.9), along(34, -1.9), along(34, 1.9)]; // under its two ends
const round = ([x, z], r) => Array.from({ length: 8 }, (_, i) => [x + Math.sin(i * Math.PI / 4) * r, z + Math.cos(i * Math.PI / 4) * r]);
const strip = ([ax, az], [bx, bz], half) => { const l = Math.hypot(bx - ax, bz - az), u = -((bz - az) / l) * half, v = ((bx - ax) / l) * half; return [[ax + u, az + v], [bx + u, bz + v], [bx - u, bz - v], [ax - u, az - v]]; };
/** The height at x, z of a surface of triangles over corners [x, z, height]; null beside it. */
function heightOn(corners, parts, x, z) {
  for (const part of parts) {
    const [a, b, c] = part.map((i) => corners[i]), all = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]);
    const v = ((x - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (z - a[1])) / all, w = ((b[0] - a[0]) * (z - a[1]) - (x - a[0]) * (b[1] - a[1])) / all;
    if (v >= -1e-3 && w >= -1e-3 && v + w <= 1.001) return a[2] + (b[2] - a[2]) * v + (c[2] - a[2]) * w;
  }
  return null;
}
const walkFloor = (x, z) => { const [[ax, az], [bx, bz]] = WALK, l = (bx - ax) ** 2 + (bz - az) ** 2; return HIGH + (WALK_END - HIGH) * Math.min(1, Math.max(0, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / l)); };

export default {
  name: 'molndal-station',
  order: 13, // after eastern-estates.js has set out its houses, before trees are planted
  async init(ctx) {
    if (!ctx.outskirtsComing || !ctx.farHouses) return; // no ground there
    const world = (ring) => Float64Array.from(ring.flatMap(([x, z]) => [x + O[0], z + O[1]]));
    const low = new Set(), walkRing = strip(...WALK, WALK_HALF), TOPS = HIGH - 1; // what stands on the ground below is not in the way up on the deck
    let stands = false;
    ctx.addPassRule((x, z, c) => low.has(c.data) && (!stands || ctx.player.position.y > TOPS - 1.5));
    const solid = (ring, h) => { const data = { r: [ring.flatMap(([x, z]) => [Math.round((x + O[0]) * 10), Math.round(-(z + O[1]) * 10)])], h }; low.add(data); ctx.addCollider(world(ring), 'building', data); };
    for (const q of [...UNDER, ...WALK_POSTS, ...TRAIN_POSTS]) solid(round(q, 0.5), 50);
    solid(LIFT, 45); solid(strip(...STAIR, 1.2), 45); solid(trainRing(6, 26.5), 90);
    for (const [a, b, c, d] of SHELTERS) solid(strip([(a[0] + d[0]) / 2, (a[1] + d[1]) / 2], [(b[0] + c[0]) / 2, (b[1] + c[1]) / 2], 0.25), 27);
    for (const ring of [HALL, DECK, walkRing, trainRing(0, TRAIN_LONG), ...SHELTERS]) ctx.addCollider(world(ring), 'canopy'); // canopies.js: keeps the trees out, and lets the rider in

    const { kit, mat } = await createSites(ctx, 'molndal-station');
    ctx.stationDeckComing = true; // until one can ride on it: far-bridges.js leaves its railing open there
    ctx.later('molndal-station', async ({ add, until }) => {
      await until(() => !ctx.outskirtsBuilding);
      const p = kit.parts(), f = facade(p, 55), under = ctx.terrain?.beyond, box = { x0: 3005, x1: 3051, z0: 5745, z1: 5797 };
      const deckAt = (x, z) => (x < box.x0 || x > box.x1 || z < box.z0 || z > box.z1 ? null : heightOn(DECK, DECK_PARTS, x - O[0], z - O[1]));
      try {
        if (!under) throw new Error('no ground beyond the map');
        build(p, f, (x, z) => ctx.farGround(x + O[0], z + O[1]));
        f.done();
        // On the deck one rides as on a bridge: up there on it, below it on the ground.
        ctx.terrain.beyond = (x, z, y) => { const h = under(x, z, y), top = deckAt(x, z); return top !== null && top < (y ?? Infinity) + 1.5 ? Math.max(h, top) : h; };
      } finally { ctx.stationDeckComing = false; }
      const mesh = new THREE.Mesh(p.merge(), mat);
      mesh.name = 'molndal-station';
      mesh.position.set(O[0], 0, O[1]);
      mesh.castShadow = mesh.receiveShadow = true;
      mesh.userData.farVersion = true;
      await add(slim(mesh));
      stands = true;
      // Its edges and what stands on it stop who is up there, `screen` in canopies.js.
      const screen = (ring) => ctx.addCollider(world(ring), 'screen', TOPS);
      for (const [a, b] of DECK_RAILS) screen(strip(DECK[a], DECK[b], 0.1));
      screen(strip(DECK[1], DECK[2], 0.15)); screen(strip(DECK[2], DECK[3], 0.15)); screen(HALL); screen(walkRing);
      for (const q of COVER_POSTS) screen(round(q, 0.35));
      const hall = world(HALL), walk = world(walkRing);
      ctx.addRoof((x, z) => {
        if (x < 3004 || x > 3098 || z < 5723 || z > 5798) return null;
        const deck = deckAt(x, z), above = ctx.player.position.y > TOPS - 1.5, lid = above ? heightOn(COVER, COVER_PARTS, x - O[0], z - O[1]) : null;
        if (lid !== null) return { under: lid - 0.3, top: lid };
        if (deck !== null) return above ? null : { under: deck - THICK, top: deck };
        if (pointInRing(x, z, hall)) return { under: HIGH - THICK, top: STERN };
        const floor = pointInRing(x, z, walk) ? walkFloor(x - O[0], z - O[1]) : null;
        return floor === null ? null : { under: floor - THICK, top: floor + 3 };
      });
    }, { standard: true });
  },
};

const UP = [0, 1, 0], DOWN = [0, -1, 0], SQUARE = [[0, 1, 2], [0, 2, 3]], CORNERS = [0, 1, 2, 3];
/** A slab over corners [x, z, height]: top, underside `thick` lower, and its edge along the corners of `rim`. */
function slab(f, corners, parts, thick, rim, top, under, edge) {
  const P = (i, d = 0) => { const [x, z, y] = corners[i]; return [x, y - d, z]; };
  for (const part of parts) { f.tri(top, ...part.map((i) => P(i)), UP); f.tri(under, ...part.map((i) => P(i, thick)), DOWN); }
  for (const { a, b, n: [x, z] } of edges(rim.map((i) => corners[i]))) f.quad(edge, [a[0], a[2] - thick, a[1]], [b[0], b[2] - thick, b[1]], [b[0], b[2], b[1]], [a[0], a[2], a[1]], [x, 0, z]);
}

/** Glass from y0 to y1 (heights, or of x and z) between posts about `step` apart, with a rail across every `rows` and here and there a pane of another colour. */
function glazed(p, f, e, y0, y1, { step = 1.7, rows = 2, tint = 0.14, glass = [LIT, LIT, LIT, LIT, ROOM, UNLIT], seed = 0 } = {}) {
  const n = Math.max(1, Math.round(e.len / step)), y = (h, q) => (typeof h === 'function' ? h(...q) : h);
  const pick = (i, k) => { const v = Math.sin((i + 1) * 12.99 + k * 78.2 + seed * 37.7) * 43758.5; return v - Math.floor(v); };
  for (let i = 0; i <= n; i++) {
    const q = at(e, (e.len * i) / n), r = at(e, (e.len * Math.min(n, i + 1)) / n), h = (v, s) => y(y0, v) + (y(y1, v) - y(y0, v)) * s;
    const [x, z] = at(e, (e.len * i) / n, 0.04);
    beam(p, [x, h(q, 0), z], [x, h(q, 1), z], 0.13, STEEL);
    if (i === n) break;
    for (let k = 0; k < rows; k++) {
      const v = pick(i, k), hex = v < tint ? TINTS[Math.floor((v / tint) * TINTS.length)] : glass[Math.floor(pick(i, k + 9) * glass.length)];
      wall(f, { ...e, a: q, b: r }, (...w) => h(w, k / rows), (...w) => h(w, (k + 1) / rows), hex);
      const a = at(e, (e.len * i) / n, 0.04), b = at(e, (e.len * (i + 1)) / n, 0.04);
      if (k) beam(p, [a[0], h(q, k / rows), a[1]], [b[0], h(r, k / rows), b[1]], 0.08, STEEL);
    }
  }
}

function railing(p, [ax, az, ay], [bx, bz, by]) {
  const n = Math.max(1, Math.round(Math.hypot(bx - ax, bz - az) / 1.8)), q = (t, h) => [ax + (bx - ax) * t, ay + (by - ay) * t + h, az + (bz - az) * t];
  for (const h of [0.45, 0.8, 1.15]) beam(p, q(0, h), q(1, h), h > 1 ? 0.08 : 0.04, STEEL);
  for (let i = 0; i <= n; i++) beam(p, q(i / n, -0.1), q(i / n, 1.15), 0.06, STEEL);
}

function column(p, ground, [x, z], top, r = 0.42) { const y = ground(x, z) - 0.6; p.cyl(r, r, top - y, 16, CONCRETE, x, (top + y) / 2, z); }

function build(p, f, ground) {
  slab(f, DECK, DECK_PARTS, THICK, DECK_RIM, FLOOR, PALE, CONCRETE);
  for (const [a, b] of DECK_RAILS) railing(p, DECK[a], DECK[b]);
  for (const q of UNDER) column(p, ground, q, (heightOn(DECK, DECK_PARTS, ...q) ?? HIGH) - THICK + 0.05);
  cover(p, f);
  tramHall(p, f, ground);
  stairs(p, f, ground);
  footbridge(p, f, ground);
  trainHall(p, f, ground);
  for (const ring of SHELTERS) shelter(p, f, ground, ring);
}

function cover(p, f) {
  slab(f, COVER, COVER_PARTS, 0.3, [0, 1, 2, 3, 4, 5], ROOF, WOOD, EDGE);
  for (const [x, z] of COVER_POSTS) {
    const y0 = heightOn(DECK, DECK_PARTS, x, z), y1 = heightOn(COVER, COVER_PARTS, x, z) - 0.25;
    p.box(0.5, y1 - y0, 0.5, WOOD, x, (y0 + y1) / 2, z);
    p.box(0.62, 0.35, 0.62, DARK, x, y0 + 0.17, z);
  }
  for (const [x, z] of local([[3014.5, 5754.5], [3015, 5762], [3011, 5769], [3025, 5752.5], [3027, 5760], [3040, 5751.5]])) { // lamps between the slats
    const y = heightOn(COVER, COVER_PARTS, x, z) - 0.33;
    p.box(1.3, 0.06, 0.16, LAMP, x, y, z);
  }
  const north = edges([DECK[1], DECK[2], DECK[3]].map(([x, z]) => [x, z]))[0], screen = { ...north, a: at(north, 4.2), len: north.len - 4.2 }; // a wind screen along the way to the footbridge, from beside the head of the stairs. From the deck one sees through it: its panes face north
  railing(p, DECK[1], [...at(north, 1.5), HIGH]);
  glazed(p, f, screen, HIGH, (x, z) => heightOn(COVER, COVER_PARTS, x, z) ?? 13.4, { step: 2, tint: 0.2, seed: 3 });
}

function tramHall(p, f, ground) {
  const [nw, ne, se, sw] = HALL, back = ([x, z], [u, v]) => { const l = Math.hypot(u - x, v - z); return [x + ((u - x) * LEAN) / l, z + ((v - z) * LEAN) / l]; };
  const fw = back(nw, sw), fe = back(ne, se), floor = [fw, fe, se, sw]; // the floor begins there, the roof at nw and ne
  const top = (x, z) => BOW + ((STERN - BOW) * (z - nw[1])) / (sw[1] - nw[1]);
  p.prism(floor, HIGH - THICK, HIGH, PALE, FLOOR);
  const roof = [nw, ne, se, sw].map((q) => [...q, top(...q) + 0.35]);
  slab(f, p.grow([nw, ne, se, sw], 0.25).map((q, i) => [...q, roof[i][2]]), SQUARE, 0.4, CORNERS, ROOF, WOOD, EDGE);
  // The sides: straight glass above the floor, and a wedge of it before that, up to where the end leans out
  for (const [i, near, far, foot] of [[1, ne, se, fe], [3, nw, sw, fw]]) {
    const n = edges(HALL)[i].n, len = Math.hypot(far[0] - foot[0], far[1] - foot[1]), e = i === 1 ? { a: foot, b: far, n, len } : { a: far, b: foot, n, len };
    glazed(p, f, e, HIGH, (x, z) => top(x, z), { rows: 3, tint: 0.2, seed: i });
    wall(f, { n, a: at(e, i === 1 ? len * 0.45 : 0, 0.03), b: at(e, i === 1 ? len : len * 0.55, 0.03) }, HIGH, HIGH + 1.4, SLATE); // slate, low down in the south
    f.tri(LIT, [foot[0], HIGH, foot[1]], [near[0], top(...near), near[1]], [foot[0], top(...foot), foot[1]], [n[0], 0, n[1]]);
    for (const t of [0.35, 0.7]) { const x = foot[0] + (near[0] - foot[0]) * t, z = foot[1] + (near[1] - foot[1]) * t; beam(p, [x + n[0] * 0.04, HIGH + (top(...near) - HIGH) * t, z + n[1] * 0.04], [x + n[0] * 0.04, top(x, z), z + n[1] * 0.04], 0.13, STEEL); }
    beam(p, [foot[0], HIGH - 0.2, foot[1]], [near[0], top(...near), near[1]], 0.3, EDGE);
  }
  // The end: dark metal slats, and between them four bands of windows
  const y1 = top(...nw), P = (t, h) => { const w = [fw[0] + (nw[0] - fw[0]) * h, fw[1] + (nw[1] - fw[1]) * h], e = [fe[0] + (ne[0] - fe[0]) * h, fe[1] + (ne[1] - fe[1]) * h]; return [w[0] + (e[0] - w[0]) * t, HIGH - THICK + (y1 - HIGH + THICK) * h, w[1] + (e[1] - w[1]) * t]; };
  const out = [0, -0.6, -1], from = [0.06, 0.28, 0.5, 0.72], high = 0.12;
  let h = 0;
  for (const y of from) {
    f.quad(DARK, P(0, h), P(1, h), P(1, y), P(0, y), out);
    for (let i = 0; i < 6; i++) f.quad((i * 3 + y * 100) % 7 < 1 ? TINTS[0] : LIT, P(0.05 + i * 0.15, y), P(0.05 + (i + 1) * 0.15, y), P(0.05 + (i + 1) * 0.15, y + high), P(0.05 + i * 0.15, y + high), out);
    for (const [a, b] of [[0, 0.05], [0.95, 1]]) f.quad(DARK, P(a, y), P(b, y), P(b, y + high), P(a, y + high), out);
    h = y + high;
  }
  f.quad(DARK, P(0, h), P(1, h), P(1, 1), P(0, 1), out);
  const off = ([x, y, z]) => [x, y - 0.06, z - 0.08];
  for (let i = 1; i < 40; i++) beam(p, off(P(0.01, i / 40)), off(P(0.99, i / 40)), 0.06, STEEL);
  for (let i = 0; i <= 8; i++) beam(p, off(P(i / 8, 0)), off(P(i / 8, 1)), 0.08, DARK);
  // Its south end, over the deck: glass with a door
  glazed(p, f, edges(HALL)[2], HIGH, (x, z) => heightOn(COVER, COVER_PARTS, x, z) ?? 14, { rows: 3, seed: 6 });
  // Down to the trams: a glass box with a little roof of its own
  const foot = Math.min(...LIFT.map((q) => ground(...q))), eaves = foot + 3;
  for (const [i, e] of edges(LIFT).entries()) glazed(p, f, e, foot - 0.3, HIGH - THICK, { step: 1.4, rows: 3, tint: 0.1, seed: 20 + i });
  p.prism(p.grow(LIFT, 0.5), eaves, eaves + 0.2, PALE, ROOF);
}

function stairs(p, f, ground) {
  const [[ax, az], [bx, bz]] = STAIR, long = Math.hypot(bx - ax, bz - az), y0 = ground(ax, az), steps = Math.round((HIGH - y0) / 0.168), REST = 2, tread = (long - 2 * REST) / steps, rise = (HIGH - y0) / steps;
  let d = 0;
  const e = { a: [ax, az], b: [bx, bz], len: long, n: [1, 0] }, tops = [[0, y0]];
  for (let i = 0; i < steps; i++) {
    const wide = tread + (i === Math.round(steps / 3) || i === Math.round((2 * steps) / 3) ? REST : 0), y = y0 + rise * (i + 1);
    piece(p, e, d, d + wide, y - (i ? 0.4 : 0.6), y, 1.15, 1.15, CONCRETE);
    d += wide;
    tops.push([d, y]);
  }
  for (const side of [-1.12, 1.12]) for (let i = 1; i < tops.length; i += 3) { // a pale parapet on both sides
    const [s, y] = tops[i - 1], [t, w] = tops[Math.min(tops.length - 1, i + 2)], a = at(e, s, side), b = at(e, t, side), n = [Math.sign(side), 0, 0];
    for (const dir of [n, n.map((v) => -v)]) f.quad(PALE, [a[0], y - 0.35, a[1]], [b[0], w - 0.35, b[1]], [b[0], w + 1.05, b[1]], [a[0], y + 1.05, a[1]], dir);
    beam(p, [a[0], y + 1.08, a[1]], [b[0], w + 1.08, b[1]], 0.08, STEEL);
  }
}

function footbridge(p, f, ground) {
  const ring = strip(...WALK, WALK_HALF), e = edges(ring), wide = strip(...WALK, WALK_HALF + 0.35);
  const lift = (r, h) => r.map((q) => [...q, walkFloor(...q) + h]);
  slab(f, lift(ring, 0), SQUARE, THICK, CORNERS, FLOOR, PALE, CONCRETE);
  const south = ring[0][1] > ring[3][1] ? ring[0] : ring[3]; // of its doors: they stand askew to the end of the deck, so the floor goes on to there
  slab(f, [DECK[2], DECK[3], [...south, HIGH]].map(([x, z, y]) => [x, z, y - 0.01]), [[0, 1, 2]], THICK, [0, 1, 2], FLOOR, PALE, CONCRETE);
  slab(f, lift(wide, 3.05), SQUARE, 0.2, CORNERS, ROOF, WOOD, EDGE);
  for (const i of [0, 2]) {
    glazed(p, f, e[i], walkFloor, (x, z) => walkFloor(x, z) + 2.85, { step: 2.1, tint: 0.16, seed: 30 + i });
    const n = Math.round(e[i].len / 4.2); // brackets of steel outside
    for (let k = 1; k < n; k++) { const s = (e[i].len * k) / n, a = at(e[i], s, 0.05), b = at(e[i], s, 0.5), y = walkFloor(...a); beam(p, [a[0], y - 0.45, a[1]], [b[0], y - 0.1, b[1]], 0.14, STEEL); beam(p, [b[0], y - 0.1, b[1]], [a[0], y + 2.9, a[1]], 0.1, STEEL); }
  }
  for (const i of [1, 3]) glazed(p, f, e[i], walkFloor, (x, z) => walkFloor(x, z) + 2.85, { rows: 1, step: 1.1, tint: 0, seed: 30 + i }); // doors
  for (const q of WALK_POSTS) column(p, ground, q, walkFloor(...q) - THICK + 0.05);
}

function trainHall(p, f, ground) {
  const HEAD = 10, GLASS_FROM = 6, SOFFIT = 10.7, roofAt = (s) => 17.4 - (2.2 * s) / TRAIN_LONG, s = (x, z) => (x - TRAIN[0]) * TURN[0] + (z - TRAIN[1]) * TURN[1];
  const foot = Math.min(ground(...along(GLASS_FROM, 0)), ground(...along(21, 0))) - 0.3;
  const roof = trainRing(0, TRAIN_LONG, TRAIN_HALF + 0.2);
  slab(f, roof.map((q) => [...q, roofAt(s(...q)) + 0.3]), SQUARE, 0.35, CORNERS, ROOF, WOOD, EDGE);
  // The stairs come down inside: straight up from the platform in the north, the underside climbs to the footbridge in the south
  const under = (d) => foot + (WALK_END - THICK - foot) * Math.min(1, Math.max(0, (d - 21) / 12));
  const face = (s0, s1, y0, y1, side, o) => glazed(p, f, { a: along(s0, side * TRAIN_HALF), b: along(s1, side * TRAIN_HALF), len: s1 - s0, n: [side * TURN[1], -side * TURN[0]] }, (x, z) => y0(s(x, z)), (x, z) => y1(s(x, z)), o);
  for (const side of [-1, 1]) {
    face(GLASS_FROM, HEAD, () => foot, () => SOFFIT, side, { rows: 3, seed: 40 + side });
    face(HEAD, 21, () => foot, roofAt, side, { rows: 5, seed: 42 + side });
    face(21, TRAIN_LONG, under, roofAt, side, { rows: 3, seed: 44 + side });
    const e = { a: along(0, side * (TRAIN_HALF + 0.02)), b: along(HEAD, side * (TRAIN_HALF + 0.02)), len: HEAD, n: [side * TURN[1], -side * TURN[0]] }; // the head: sheet, with a band of windows
    wall(f, e, SOFFIT, 13, DARK); wall(f, e, 15, (x, z) => roofAt(s(x, z)), DARK); glazed(p, f, e, 13, 15, { rows: 1, step: 1.25, seed: 46 + side });
  }
  const north = { a: along(0, -TRAIN_HALF), b: along(0, TRAIN_HALF), len: 2 * TRAIN_HALF, n: [-TURN[0], -TURN[1]] };
  wall(f, north, SOFFIT, 13, DARK); wall(f, north, 15, roofAt(0), DARK); glazed(p, f, north, 13, 15, { rows: 1, step: 0.9, seed: 48 });
  for (let y = SOFFIT + 0.2; y < 17.2; y += 0.24) if (y < 12.9 || y > 15.1) { const a = at(north, 0.05, 0.05), b = at(north, north.len - 0.05, 0.05); beam(p, [a[0], y, a[1]], [b[0], y, b[1]], 0.06, STEEL); }
  const plate = trainRing(0, GLASS_FROM + 0.1), P = (q, y) => [q[0], y, q[1]];
  f.quad(PALE, ...plate.map((q) => P(q, SOFFIT)), DOWN);
  const [a, b] = [along(21, -TRAIN_HALF), along(21, TRAIN_HALF)], [c, d] = [along(33, TRAIN_HALF), along(33, -TRAIN_HALF)], [g, h] = [along(TRAIN_LONG, TRAIN_HALF), along(TRAIN_LONG, -TRAIN_HALF)];
  f.quad(PALE, P(a, foot), P(b, foot), P(c, under(33)), P(d, under(33)), DOWN); f.quad(PALE, P(d, under(33)), P(c, under(33)), P(g, under(33)), P(h, under(33)), DOWN);
  const way = { ...north, a: along(GLASS_FROM, -TRAIN_HALF), b: along(GLASS_FROM, TRAIN_HALF) }, back = { a: h, b: g, len: 2 * TRAIN_HALF, n: TURN };
  glazed(p, f, way, foot, SOFFIT, { rows: 3, tint: 0, seed: 50 }); glazed(p, f, back, WALK_END + 2.8, roofAt(TRAIN_LONG), { rows: 1, tint: 0, seed: 51 });
  for (const [i, q] of TRAIN_POSTS.entries()) column(p, ground, q, (i < 2 ? SOFFIT : under(34)) + 0.05, 0.3);
}

/** A roof on posts over the platform, with a wall of glass down the middle. */
function shelter(p, f, ground, ring) {
  const [a, b, c, d] = ring, m = [(a[0] + d[0]) / 2, (a[1] + d[1]) / 2], n = [(b[0] + c[0]) / 2, (b[1] + c[1]) / 2], len = Math.hypot(n[0] - m[0], n[1] - m[1]);
  const y = Math.max(...ring.map((q) => ground(...q))), e = { a: m, b: n, len, n: [(n[1] - m[1]) / len, -(n[0] - m[0]) / len] };
  p.prism(ring, y + 2.7, y + 2.88, PALE, ROOF);
  for (let i = 0; i <= 6; i++) { const [x, z] = at(e, 0.4 + ((len - 0.8) * i) / 6); p.box(0.14, 3.2, 0.14, STEEL, x, y + 1.15, z); }
  piece(p, e, 0.5, len - 0.5, y + 0.35, y + 2.2, 0.02, 0.02, GLASS);
}
