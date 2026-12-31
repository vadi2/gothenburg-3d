// Courtyards where people sit down with their coffee: long tables with benches, small folding tables with chairs, planters
// and a few parasols. Shops only furnish the strip along their own front; these stand out in the yard itself.
// The guests come from people.js, by way of ctx.cafeTables.
import { hash01 } from '../../core/geo.js';
import { boardLook, BARE, PAINTED } from '../../core/board-look.js';
import { guestTables, LEANING_BIKES } from '../landmarks/kville-square.js';
import { ROSENLUND_CANAL as TERRACE_QUAY, TERRACE_TABLES } from '../../landmarks/rosenlund-canal.js';
import { POND_TERRACES } from '../../yards/pond-terraces.js';
import { DELSJON_CAFE } from '../../yards/delsjon-cafe.js';
import { SLATTA_DAMM_CAFE } from '../../yards/slatta-damm-cafe.js';
import { ZOO_CAFE } from '../../yards/zoo-cafe.js';
import { ROSE_CAFE } from '../../yards/rose-cafe.js';
import { HEDEN_GARDEN } from '../../yards/heden-garden.js';
import { LINNEGATAN_CAFES } from '../../yards/linnegatan-cafes.js';
import { GATE_CAFE } from '../../yards/garden-cafe.js';
import { KATRINELUND_TABLES } from '../../yards/katrinelund-yard.js';
import { MARIAGATAN_CAFE } from '../../yards/mariagatan-cafe.js';
import { CAFE_SQUARE } from '../../landmarks/gronsakstorget.js';
import { ALONG_DECK, DECK as MUSEUM_DECK, TABLES as MUSEUM_TABLES } from '../../bridges/museum-decks.js';

/**
 * at: a corner of the yard; along: direction of the wall behind it, in radians as `rot` of the things in it. u runs along that wall, v away from it.
 * size: how far the yard reaches along both; no parking in it. long: [u, v, parasol?] (1, or the colour of its cloth), small: [u, v], planters: [u, v]. paint: of all its long tables.
 * four: [u, v], tables for four, each in one of the yard's `tones` (TERRACE).
 * deck: the tables stand on a wooden deck [along, away] behind a black rail, open at gate. bikes: [u, v, turn from the wall], leaning there.
 */
const YARDS = [
  { // off Magasinsgatan
    at: [-239.5, 452.5], along: 0.281, size: [36, 26],
    long: [[8, 2.7, 1], [11.6, 2.7], [15.2, 2.7, 1], [18.6, 6.2, 1], [22, 6.3], [7.4, 19.6], [11, 19.8, 1]],
    small: [[18.6, 2.3], [20.8, 2.6], [23, 2.2], [25.1, 2.7], [6.2, 6.1], [8.5, 6.4], [10.7, 6], [13, 6.3], [15.3, 6], [25, 6.2], [6.4, 22.6], [8.7, 22.8], [11, 22.7], [13.9, 19.4], [16.2, 19.6]],
    planters: [[5.6, 8.7], [9, 8.7], [12.4, 8.7], [15.8, 8.7], [19.2, 8.7], [22.6, 8.7], [5, 17.9], [8.6, 17.9], [12.2, 17.9], [15.8, 17.9]],
  },
  { // before Eriksbergshallen: tables behind a low hedge, on both sides of the doors
    at: [-3080.7, 706.9], along: 0.2577, size: [32, 8.5],
    long: [], small: [[6.2, 1.9], [8.8, 2.1], [11.4, 1.9], [7.4, 4.4], [10.2, 4.5], [22.2, 1.9], [24.8, 2.1], [23.4, 4.4]],
    planters: [[4.4, 3.6], [5.8, 6.5], [7.5, 6.5], [9.2, 6.5], [10.9, 6.5], [21.8, 6.5], [23.5, 6.5], [25.2, 6.5]],
  },
  { // before the hotel in the old machine hall
    at: [-3133.4, 720.7], along: 0.2458, size: [30, 7.5],
    long: [], small: [[2.6, 2], [5.2, 2.1], [3.9, 4.7], [24.6, 2], [27.2, 2.1], [25.9, 4.6]],
    planters: [[2.2, 6.6], [4, 6.6], [25, 6.6], [26.8, 6.6]],
  },
  { // the art hall at Röda Sten: a full deck along the western half of the front, bicycles leaning on it (landmarks-compared.md)
    at: [-3896.7, 2006.4], along: -2.6767, size: [22, 10.5], deck: [19, 6.6], gate: [13.1, 14.9],
    long: [[1.9, 1.2], [4.7, 1.2], [17.2, 5.3]],
    small: [[7.3, 1.2], [9.6, 1.3], [11.7, 1.2], [16.5, 1.2], [1.6, 3.3], [3.9, 3.2], [6.2, 3.3], [8.5, 3.2], [10.8, 3.3], [16.4, 3.2], [1.6, 5.3], [3.9, 5.4], [6.2, 5.3], [8.5, 5.4], [10.9, 5.3]],
    planters: [[1.2, 7.05], [4.9, 7.05], [8.6, 7.05], [12.1, 7.05], [15.9, 7.05], [17.8, 7.05]],
    bikes: [[3.05, 7, 0], [6.8, 6.95, 0], [6.9, 7.75, 0.12], [10.4, 7, 3.14], [0.9, 8, 0.5], [2.7, 8.5, 0.75], [9.2, 8.2, 0.35], [11.5, 8.2, 2.7], [16.4, 8.2, 0.6], [19.5, 2, 1.62], [19.55, 4.1, 1.5]],
  },
  ...POND_TERRACES,
  ...DELSJON_CAFE,
  CAFE_SQUARE, ZOO_CAFE,
  ...LINNEGATAN_CAFES,
  ...ROSE_CAFE,
  SLATTA_DAMM_CAFE, HEDEN_GARDEN, MARIAGATAN_CAFE, GATE_CAFE, KATRINELUND_TABLES,
];
/** Is this in one of the yards? */
export const inYard = (x, z) => YARDS.some(({ at, along, size }) => {
  const dx = x - at[0], dz = z - at[1], u = dz * Math.sin(along) - dx * Math.cos(along), v = dx * Math.sin(along) + dz * Math.cos(along);
  return u > -1 && u < size[0] && v > -1 && v < size[1];
});
export const TOP = 0.742, SEAT = 0.46, FAR = 220; // m: table tops, seats, and how far away the furniture is still drawn
export const LONG = [[-1, 0, 1, 0, 0.36], [-0.95, -0.62, 0.95, -0.62, 0.17], [-0.95, 0.62, 0.95, 0.62, 0.17]];
const SMALL = [[-0.66, 0, 0.66, 0, 0.22], [0, 0, 0, 0, 0.32]], CROSS = [[-0.75, 0, 0.75, 0, 0.25], [0, -0.75, 0, 0.75, 0.25]], BOX = [[-0.6, 0, 0.6, 0, 0.24]];
// Two who come together face each other. [across, back, which way they look from the table's own direction]
export const SIX = [0, 0.66, -0.66].flatMap((x) => [[x, 0.64, 0], [x, -0.64, Math.PI]]);
const FOUR = SIX.filter(([x]) => x);
const WOODS = ['#a9855a', '#9c7a52', '#b08f66', '#8f7350'], CHAIRS = ['#b58c5c', '#3c4a44', '#8d9a94', '#c9b48e'], CLOTHS = ['#e2dccb', '#d9cfb8', '#5f6d63'];
/** Tables for four: colour of the top, of the chairs. */
const TERRACE = { white: ['#e4e2db', '#3d3a37'], allWhite: ['#e4e2db', '#dcdad3'], teak: ['#8f7350', '#3d3a37'] };
const DECK = ['#6f675c', '#645c52', '#7a7166'], RAIL = '#232527', RAIL_HIGH = 1.12, PAVING = 0.21; // paving lies up to 0.18 above ctx.heightAt
const GRAIN = new Map([...WOODS, ...DECK, CHAIRS[0], CHAIRS[3]].map((c) => [c, BARE]).concat([CHAIRS[1], CHAIRS[2]].map((c) => [c, PAINTED])));
const LEAVES = ['#4d6b36', '#5d7d40', '#3f5a2f', '#71894a'];

/** For the furniture of the yards. Call in init: that is when photos can be asked for. */
export function yardMaterial({ THREE, quality, materials }) {
  const mat = quality === 'cinematic' ? new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75 }) : new THREE.MeshLambertMaterial({ vertexColors: true });
  mat.name = 'yard-furniture'; mat.side = THREE.DoubleSide;
  return boardLook({ materials }, mat);
}

/**
 * Puts out what fits, adds the tables to ctx.cafeTables and draws each yard as one mesh. Call once ctx.cafeTables is there.
 * Yields after every thing, as all of it takes 80 ms. Whoever needs the tables or bicycles waits for ctx.seating.done.
 */
export function* furnishYards(ctx, mat) {
  const { THREE } = ctx, room = ctx.furniture?.room, solid = [], deck = builder(THREE);
  for (const [n, yard] of YARDS.entries()) {
    const sin = Math.sin(yard.along), cos = Math.cos(yard.along), shape = builder(THREE), before = solid.length;
    const floor = yard.deck && layDeck(ctx, shape, yard);
    yield;
    const list = [...yard.long.map((p) => ['long', ...p]), ...yard.small.map((p) => ['small', ...p]), ...(yard.four ?? []).map((p) => ['four', ...p]), ...yard.planters.map((p) => ['planter', ...p])];
    for (const [i, [sort, u, v, parasol]] of list.entries()) {
      yield;
      const r = (k) => hash01(`yard${n},${i}${k}`), loose = sort === 'planter' ? 0 : yard.deck ? 0.4 : 1, raised = yard.deck && sort !== 'planter';
      const a = u + loose * 0.3 * (r('u') - 0.5), b = v + loose * 0.3 * (r('v') - 0.5);
      const it = { x: yard.at[0] - cos * a + sin * b, z: yard.at[1] + sin * a + cos * b, rot: yard.along + loose * (sort === 'long' ? 0.08 : 0.7) * (r('t') - 0.5) };
      const parts = { long: LONG, small: SMALL, four: CROSS, planter: BOX }[sort], s = Math.sin(it.rot), c = Math.cos(it.rot);
      const world = (x, z) => [it.x + x * c + z * s, it.z - x * s + z * c], ground = raised ? () => floor : (x, z) => ctx.heightAt(...world(x, z));
      const under = parts.flatMap(([ax, az, bx, bz]) => [ground(ax, az), ground(bx, bz)]), low = Math.min(...under), high = Math.max(...under);
      if (!raised && (high - low > 0.25 || parts.some(([ax, az, bx, bz]) => [[ax, az], [bx, bz]].some((p) => ctx.blockedAt(...world(...p)))) || room?.fits(it, parts) === false)) continue;
      if (!raised) room?.add(it, parts);
      it.y = low + 0.45 * (high - low);
      it.parts = parts;
      if (!raised) solid.push(it); // the deck is solid as a whole
      shape.at(it, ground);
      if (sort === 'planter') { planter(shape, r); continue; }
      if (sort === 'long') longTable(shape, r, parasol, yard.paint); else if (sort === 'four') tableForFour(shape, ...TERRACE[yard.tones[Math.floor(r('w') * yard.tones.length)]]); else smallTable(shape, r);
      if (!raised || i % 5 !== 3) serve(ctx, it, sort === 'long', raised ? FOUR : SIX);
    }
    for (const [i, [u, v, turn]] of (yard.bikes ?? []).entries()) { // street-details.js draws them with all others
      const [x, z] = spot(yard, u, v);
      if (!ctx.blockedAt(x, z)) (ctx.yardBikes ??= []).push({ x, z, rot: yard.along - Math.PI / 2 + turn, id: `yard${n}bike${i}` });
    }
    if (solid.length > before || yard.deck) show(ctx, shape, mat, n ? `yard-cafes ${n}` : 'yard-cafes');
    yield;
  }
  if (ctx.scene.getObjectByName('Ship museum')) { // the café on the ship museum's floating deck
    const afloat = builder(THREE);
    for (const [i, [e, n]] of MUSEUM_TABLES.entries()) {
      yield;
      const r = (k) => hash01(`museum${i}${k}`), it = { x: e, y: MUSEUM_DECK, z: -n, rot: ALONG_DECK + 0.4 * (r('t') - 0.5), parts: SMALL };
      afloat.at(it, () => it.y);
      smallTable(afloat, r);
      solid.push(it);
      if (i % 3 !== 2) serve(ctx, it, false);
    }
    show(ctx, afloat, mat, 'museum-tables');
  }
  if (solid.length) ctx.posts.push({ kind: 'yard-seat', items: solid, parts: (it) => it.parts });
  ctx.cafeTables.items.push(...guestTables(ctx.heightAt)); // the market at Kvillebäcken, whose model has its own furniture
  (ctx.yardBikes ??= []).push(...LEANING_BIKES);
  // The restaurant on the water by Feskekörka: the level of the water is counted from its quay.
  if (!ctx.scene.getObjectByName('Feskekôrka, floating terrace')) return;
  for (const [i, { e, n, y, turn, long }] of TERRACE_TABLES.entries()) {
    yield;
    const it = { x: e, z: -n, y: y + ctx.heightAt(TERRACE_QUAY.e, -TERRACE_QUAY.n), rot: turn }, r = (k) => hash01(`terrace${i}${k}`);
    deck.at(it, () => it.y);
    if (long) longTable(deck, r); else smallTable(deck, r);
    if (i % 3) serve(ctx, it, long, FOUR); // guests are what costs time to draw: every third table is free
  }
  show(ctx, deck, mat, 'terrace-tables');
}

const spot = ({ at, along }, u, v) => [at[0] - Math.cos(along) * u + Math.sin(along) * v, at[1] + Math.sin(along) * u + Math.cos(along) * v];

/** A wooden deck with a dark skirt, a rail round it and two steps at the gate. Solid as a whole. Returns the height of its floor. */
function layDeck(ctx, t, yard) {
  const [W, D] = yard.deck, [g0, g1] = yard.gate, back = 0.12, steps = [];
  for (let u = 0; u <= W; u += W / 8) for (let v = back; v <= D; v += (D - back) / 3) steps.push(ctx.heightAt(...spot(yard, u, v)));
  const y = Math.max(...steps) + PAVING;
  ctx.addCollider(Float64Array.from([spot(yard, 0, 0), spot(yard, W, 0), spot(yard, W, D), spot(yard, 0, D)].flat()), 'deck');
  t.at({ x: yard.at[0], z: yard.at[1], y, rot: yard.along }, (x, z) => ctx.heightAt(...spot(yard, -x, z)));
  const luck = (k) => hash01(`deck${yard.at[0]},${k}`), box = (u0, u1, y0, y1, v0, v1, tone, bright) => t.box(-u1, -u0, y0, y1, v0, v1, tone, bright);
  const rows = Math.round((D - back) / 0.145), wide = (D - back) / rows;
  for (let i = 0; i < rows; i++) { // boards of about 4.75 m, joints staggered
    const v = back + i * wide;
    for (let u = -4.75 * luck('j' + i), k = 0; u < W; u += 4.75, k++) box(Math.max(0, u), Math.min(W, u + 4.744), -0.03, 0, v, v + wide - 0.008, DECK[Math.floor(luck(i + ',' + k) * 3)], 0.86 + 0.24 * luck('l' + i + ',' + k));
  }
  const fence = (u0, v0, u1, v1) => { // skirt and rail along one edge
    const l = Math.hypot(u1 - u0, v1 - v0), n = Math.max(1, Math.round(l / 1.6)), flat = v0 === v1;
    for (let i = 0; i < n; i++) {
      const a = [u0 + (u1 - u0) * i / n, v0 + (v1 - v0) * i / n], b = [u0 + (u1 - u0) * (i + 1) / n, v0 + (v1 - v0) * (i + 1) / n], w = (r) => (flat ? [a[0], b[0], null, null, a[1] - r, a[1] + r] : [a[0] - r, a[0] + r, null, null, a[1], b[1]]);
      const strip = (y0, y1, r, tone = RAIL, bright = 1) => { const p = w(r); box(p[0], p[1], y0, y1, p[4], p[5], tone, bright); };
      strip(null, -0.03, 0.015, RAIL, 0.75 + 0.3 * luck('s' + u0 + i));
      strip(RAIL_HIGH - 0.05, RAIL_HIGH, 0.035);
      for (const q of [0.1, 0.35, 0.6, 0.85]) strip(q, q + 0.018, 0.009);
    }
    for (let i = 0; i <= n; i++) { const u = u0 + (u1 - u0) * i / n, v = v0 + (v1 - v0) * i / n; box(u - 0.035, u + 0.035, 0, RAIL_HIGH, v - 0.035, v + 0.035, RAIL, 1); }
  };
  fence(0.04, D - 0.04, g0, D - 0.04); fence(g1, D - 0.04, W - 0.04, D - 0.04);
  fence(0.04, back, 0.04, D - 0.04); fence(W - 0.04, back, W - 0.04, D - 0.04);
  const drop = -Math.min(...[g0, g1].map((u) => ctx.heightAt(...spot(yard, u, D)) - y)), n = Math.max(1, Math.round(drop / 0.17) - 1);
  box(g0, g1, null, -0.03, D - 0.05, D - 0.02, RAIL, 0.8);
  for (let i = 1; i <= n; i++) box(g0, g1, null, -drop * i / (n + 1), D + (i - 1) * 0.32, D + i * 0.32, DECK[i % 3], 0.9);
  return y;
}

/** Guests may sit down at this table. */
const serve = (ctx, it, long, bench = SIX) => ctx.cafeTables.items.push(Object.assign(it, { group: 0, shuts: 0, top: TOP, long, seats: long ? bench : [[0.66, 0], [-0.66, 0]] }));

function show(ctx, shape, mat, name) {
  const mesh = new ctx.THREE.Mesh(shape.done(), mat);
  mesh.name = name; mesh.castShadow = mesh.receiveShadow = true;
  ctx.scene.add(mesh);
  const { center, radius } = mesh.geometry.boundingSphere;
  ctx.onUpdate(() => { mesh.visible = ctx.camera.position.distanceTo(center) < FAR + radius; });
}

function longTable(t, r, parasol, paint) {
  const wood = paint ?? WOODS[Math.floor(r('w') * WOODS.length)], plank = (y0, y1, x, z0, z1, k) => t.box(-x, x, y0, y1, z0, z1, wood, 0.86 + 0.26 * r('p' + k));
  for (let i = 0; i < 5; i++) plank(TOP - 0.035, TOP, 1.05, -0.36 + i * 0.145, -0.36 + i * 0.145 + 0.137, i);
  for (const e of [-1, 1]) {
    for (let i = 0; i < 2; i++) plank(SEAT - 0.035, SEAT, 1, e * 0.62 - 0.15 + i * 0.153, e * 0.62 - 0.15 + i * 0.153 + 0.146, 'b' + e + i);
    const x0 = e * 0.82 - 0.03, x1 = e * 0.82 + 0.03;
    t.box(x0, x1, TOP - 0.1, TOP - 0.035, -0.33, 0.33, wood, 0.75);
    for (const f of [-1, 1]) {
      t.box(x0, x1, null, TOP - 0.06, f * 0.27 - 0.035, f * 0.27 + 0.035, wood, 0.8);
      for (const g of [-0.1, 0.1]) t.box(x0, x1, null, SEAT - 0.035, f * 0.62 + g - 0.025, f * 0.62 + g + 0.025, wood, 0.78);
      t.box(x0, x1, SEAT - 0.09, SEAT - 0.035, f * 0.62 - 0.13, f * 0.62 + 0.13, wood, 0.72);
    }
  }
  if (!parasol) return;
  const cloth = parasol === 1 ? CLOTHS[Math.floor(r('c') * CLOTHS.length)] : parasol, R = 1.5, N = 8, rim = (i, y, k = 1) => [R * k * Math.cos((i + 0.5) * 2 * Math.PI / N), y, R * k * Math.sin((i + 0.5) * 2 * Math.PI / N)];
  t.box(-0.022, 0.022, null, 2.72, -0.022, 0.022, '#c8b28a', 1); t.box(-0.28, 0.28, null, 0.09, -0.28, 0.28, '#5a5c5c', 1);
  for (let i = 0; i < N; i++) {
    const k = 0.94 + 0.1 * (i % 2);
    t.quad([[0, 2.68, 0], [0, 2.68, 0], rim(i + 1, 2.2), rim(i, 2.2)], cloth, k);
    t.quad([rim(i, 2.18, 0.99), rim(i + 1, 2.18, 0.99), [0, 2.66, 0], [0, 2.66, 0]], cloth, k * 0.95, [0, 1, 0]); // from below the light comes through
    t.quad([rim(i, 2.2), rim(i + 1, 2.2), rim(i + 1, 2.04, 1.005), rim(i, 2.04, 1.005)], cloth, k * 0.95); // valance
    const [x, , z] = rim(i, 0, 0.97), d = Math.hypot(x, z), wx = -z / d * 0.01, wz = x / d * 0.01; // ribs
    t.quad([[wx, 2.63, wz], [-wx, 2.63, -wz], [x - wx, 2.17, z - wz], [x + wx, 2.17, z + wz]], '#a58f68', 0.8);
  }
}

function smallTable(t, r) {
  const wood = CHAIRS[Math.floor(r('w') * CHAIRS.length)], steel = '#2f3233';
  for (let i = 0; i < 6; i++) t.box(-0.3, 0.3, TOP - 0.02, TOP, -0.3 + i * 0.101, -0.3 + i * 0.101 + 0.094, wood, 0.9 + 0.2 * r('p' + i));
  for (const z of [-0.26, 0.26]) for (const e of [-1, 1]) t.bar([-0.26 * e, null, z], [0.26 * e, TOP - 0.02, z], 0.011, steel);
  for (const e of [-1, 1]) { // folding chair: slats on a crossed frame
    const x = (d) => e * (0.66 + d);
    for (let i = 0; i < 5; i++) t.box(Math.min(x(-0.19 + i * 0.076), x(-0.122 + i * 0.076)), Math.max(x(-0.19 + i * 0.076), x(-0.122 + i * 0.076)), SEAT - 0.018, SEAT, -0.2, 0.2, wood, 0.88 + 0.2 * r('s' + e + i));
    for (const z of [-0.2, 0.2]) { t.bar([x(-0.2), null, z], [x(0.25), 0.86, z], 0.011, steel); t.bar([x(0.2), null, z], [x(-0.17), SEAT - 0.02, z], 0.011, steel); }
    for (const [y, d] of [[0.64, 0.137], [0.77, 0.203]]) t.box(Math.min(x(d - 0.012), x(d + 0.012)), Math.max(x(d - 0.012), x(d + 0.012)), y, y + 0.075, -0.21, 0.21, wood, 1);
  }
}

/** A square table on one leg, an armchair at each side. */
function tableForFour(t, top, seat) {
  t.box(-0.4, 0.4, TOP - 0.03, TOP, -0.4, 0.4, top, 1); t.box(-0.03, 0.03, null, TOP - 0.03, -0.03, 0.03, '#2f3233', 1); t.box(-0.22, 0.22, null, 0.04, -0.22, 0.22, '#2f3233', 1);
  for (const [ax, az] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const part = (a0, a1, y0, y1, d0, d1, bright) => { // a: across the chair, d: away from the table
      const x = [az * a0 + ax * d0, az * a1 + ax * d1], z = [ax * a0 + az * d0, ax * a1 + az * d1];
      t.box(Math.min(...x), Math.max(...x), y0, y1, Math.min(...z), Math.max(...z), seat, bright);
    };
    part(-0.24, 0.24, SEAT - 0.05, SEAT, 0.46, 0.92, 1); part(-0.26, 0.26, SEAT, 0.86, 0.9, 0.95, 0.9);
    for (const e of [-1, 1]) { part(e * 0.27 - 0.02, e * 0.27 + 0.02, 0.62, 0.66, 0.5, 0.95, 1); for (const d of [0.5, 0.89]) part(e * 0.27 - 0.02, e * 0.27 + 0.02, null, 0.62, d, d + 0.04, 0.85); }
  }
}

function planter(t, r) {
  const wood = WOODS[Math.floor(r('w') * WOODS.length)], H = 0.52;
  for (let i = 0; i < 4; i++) for (const e of [-1, 1]) {
    const y0 = i ? i * 0.13 : null, y1 = i * 0.13 + 0.122, k = 0.62 + 0.2 * r('p' + i + e);
    t.box(-0.8, 0.8, y0, y1, e * 0.24 - 0.012, e * 0.24 + 0.012, wood, k); t.box(e * 0.8 - 0.012, e * 0.8 + 0.012, y0, y1, -0.24, 0.24, wood, k);
  }
  t.quad([[-0.79, H - 0.06, 0.23], [0.79, H - 0.06, 0.23], [0.79, H - 0.06, -0.23], [-0.79, H - 0.06, -0.23]], '#3a2d22', 1);
  for (let i = 0; i < 170; i++) { // leaves, in four bushes side by side
    const bush = i % 4, tall = 0.24 + 0.22 * r('h' + bush), a = i * 2.4, q = Math.sqrt(r('q' + i)), up = r('y' + i), out = q * (0.27 - 0.13 * up);
    const x = -0.57 + bush * 0.38 + Math.cos(a) * out, z = Math.sin(a) * out, y = H - 0.05 + up * tall, l = 0.05 + 0.035 * r('l' + i), c = Math.cos(a), s = Math.sin(a), lift = 0.02 + 0.05 * up;
    t.quad([[x, y, z], [x + c * l - s * l * 0.45, y + lift * 0.6, z + s * l + c * l * 0.45], [x + 2 * c * l, y + lift, z + 2 * s * l], [x + c * l + s * l * 0.45, y + lift * 0.6, z + s * l - c * l * 0.45]],
      LEAVES[(bush + i % 2) % LEAVES.length], 0.6 + 0.5 * up, [c * 0.5, 0.75, s * 0.5]);
  }
}

/** Collects boxes, bars and quads in the space of one thing after the other. A height of null: down to the ground there. */
export function builder(THREE) {
  const pos = [], nor = [], col = [], wood = [], color = new THREE.Color();
  let boards = 0, it, sin, cos, ground;
  const floor = (x, z) => ground(x, z) - it.y - 0.01;
  function vertex([x, y, z], n) {
    pos.push(it.x + x * cos + z * sin, it.y + y, it.z - x * sin + z * cos);
    nor.push(n[0] * cos + n[2] * sin, n[1], -n[0] * sin + n[2] * cos);
    col.push(color.r, color.g, color.b);
  }
  function quad(q, tone, bright = 1, normal = null, kind = 0) {
    let n = normal;
    if (!n) {
      const [a, b, c, d] = q, p = [0, 1, 2].map((i) => c[i] - a[i]), o = [0, 1, 2].map((i) => d[i] - b[i]);
      n = [p[1] * o[2] - p[2] * o[1], p[2] * o[0] - p[0] * o[2], p[0] * o[1] - p[1] * o[0]];
    }
    const l = Math.hypot(...n) || 1;
    n = n.map((k) => k / l);
    color.set(tone).multiplyScalar(bright);
    const long = (i) => Math.hypot(...[0, 1, 2].map((k) => q[i][k] - q[0][k])), wide = long(1), tall = long(3), up = tall >= wide;
    for (const i of [0, 1, 2, 0, 2, 3]) {
      vertex(q[i], n);
      const u = (i === 1 || i === 2 ? wide : 0), v = (i > 1 ? tall : 0);
      if (kind) wood.push(up ? u - wide / 2 : v - tall / 2, up ? v : u, kind); else wood.push(0, 0, 0); // see grain() in board-look.js
    }
  }
  function box(x0, x1, y0, y1, z0, z1, tone, bright) {
    const b = y0 ?? floor((x0 + x1) / 2, (z0 + z1) / 2);
    const p = (x, y, z) => [x ? x1 : x0, y ? y1 : b, z ? z1 : z0], kind = GRAIN.has(tone) ? GRAIN.get(tone) + hash01(`board${boards++}`) * 0.98 : 0;
    for (const f of [[[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]], [[1, 0, 0], [0, 0, 0], [0, 1, 0], [1, 1, 0]], [[1, 0, 1], [1, 0, 0], [1, 1, 0], [1, 1, 1]],
      [[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]], [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]], [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]]]) quad(f.map((v) => p(...v)), tone, bright, null, kind);
  }
  /** Flat steel from a to b, both at the same z. */
  function bar(a, b, w, tone) {
    const y = a[1] ?? floor(a[0], a[2]), l = Math.hypot(b[0] - a[0], b[1] - y), ox = -(b[1] - y) / l * w, oy = (b[0] - a[0]) / l * w, z0 = a[2] - w * 0.6, z1 = a[2] + w * 0.6;
    const e = (k, z) => [[a[0] + k * ox, y + k * oy, z], [b[0] + k * ox, b[1] + k * oy, z]];
    for (const [[k, z], [j, q]] of [[[1, z1], [-1, z1]], [[-1, z0], [1, z0]], [[-1, z1], [-1, z0]], [[1, z0], [1, z1]]]) { const [p0, p1] = e(k, z), [q0, q1] = e(j, q); quad([p0, q0, q1, p1], tone); }
  }
  return {
    quad, box, bar,
    at(item, heights) { it = item; ground = heights; sin = Math.sin(it.rot); cos = Math.cos(it.rot); },
    done() {
      const g = new THREE.BufferGeometry();
      for (const [name, list] of [['position', pos], ['normal', nor], ['color', col], ['grain', wood]]) g.setAttribute(name, new THREE.Float32BufferAttribute(list, 3));
      g.computeBoundingSphere();
      return g;
    },
  };
}
