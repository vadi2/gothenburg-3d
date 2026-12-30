// The restaurant on the first pier at Eriksberg and what stands on the pier's end: a brick house of 1956 for the men of the floating docks, with a clad tower on a triangle and a wing
// along the water from about 1990; at the end a small white lighthouse, a brick hut and five flagpoles.
// Outlines and the heights of the roofs from the city's base map, the pier's end from its aerial photo of 2025 (heights there from the length of the shadows); windows, terrace, stair and
// glass veranda from two photos taken from the south, about 2015 and 2024.
// Guesses: the sides to the north and west, which no photo shows, and all below the tower. No name on the house; the flags stay plain.
// Local frame: x = east, z = south, y = 0 at the pier's deck.
import { paint } from '../../core/landmark-kit.js';
import { at as along, edges, inset, lid, LIT, UNLIT, wall } from './facade.js';

const O = [-3040, 838], local = (list) => list.map(([x, z]) => [x - O[0], z - O[1]]);
const BRICK = paint('#96604b', 'brick'), COPPER = paint('#43362f', 'battens'), RIM = paint('#86ab9b', 0), PATINA = paint('#a9bfa3', 'copper'), FELT = paint('#5b5f63', 'roofing'), WHITE = paint('#e4e6e3', 0);
const DARK = paint('#262524', 0), PILLAR = paint('#8a4a36', 0), FRAME = paint('#2f302f', 0), CLOTH = paint('#e6e2d6', 0), SKIRT = paint('#8d8a80', 'battens'), VEIL = paint('#9fb0a8', 'pane'), FUNNEL = paint('#5a4238', 0);
const TOWER_TOP = 10.75, UNDER = 2.3, ATTIC = 6.7, BRICK_TOP = 6.1, TERRACE = 3.1, GLASS_HIGH = 3.9, GLASS_LOW = 2.6; // m over the deck

const TOWER = local([[-3040.3, 826.6], [-3039.1, 825], [-3037.1, 826.4], [-3034.4, 822.9], [-3028.3, 848.2], [-3046.7, 835.6]]); // walls 0 to 2 north, 3 east, 4 south-west, 5 north-west
const HOUSE = local([[-3042.4, 825.2], [-3057.4, 846.5], [-3052.4, 850], [-3046.5, 841.7], [-3037.2, 848.3], [-3034.3, 844.1], [-3046.7, 835.6], [-3040.3, 826.6]]); // the last three stand against the tower
const WING = local([[-3044.2, 827.8], [-3047.6, 827.2], [-3059.6, 844.4], [-3057.4, 846.5]]);
const TERRACE_RING = local([[-3028.3, 848.2], [-3030, 850.7], [-3036, 846.6], [-3034.3, 844.1]]);
const STAIR = local([[-3031.3, 849.8], [-3033.7, 853.3]]); // its middle, from the terrace down
const LIGHT = local([[-3014.2, 903.6]])[0], HUT = local([[-3042, 892.5], [-3038.7, 895], [-3041.6, 898.7], [-3044.9, 896.1]]), POLES = local([[-3037, 885.9], [-3032.9, 889.4], [-3028.7, 893], [-3024.4, 896.6], [-3020.4, 900.7]]);

const round = ([x, z], r) => Array.from({ length: 8 }, (_, i) => [x + r * Math.cos((i * Math.PI) / 4), z + r * Math.sin((i * Math.PI) / 4)]);
const stairSides = (half) => { const [[ax, az], [bx, bz]] = STAIR, l = Math.hypot(bx - ax, bz - az), u = [(-(bz - az) / l) * half, ((bx - ax) / l) * half]; return [[[ax + u[0], az + u[1]], [bx + u[0], bz + u[1]]], [[ax - u[0], az - u[1]], [bx - u[0], bz - u[1]]]]; };
const [LEFT, RIGHT] = stairSides(0.6);

export default [{
  name: 'Restaurant on the pier, Eriksberg', at: [-3045, 835], origin: O, heading: 0, sea: 2, gates: false,
  keep: 30, // it stays in the list: bridges/platforms.js lays the deck round it; below 38 dm shops.js puts no front of its own on it
  solids: [[...LEFT, ...[...RIGHT].reverse()], HUT, round(LIGHT, 1.2), ...POLES.map((v) => round(v, 0.25))],
  roofs: [{ ring: TERRACE_RING, under: TERRACE - 0.25, top: TERRACE + 1 }],
  build(p, f) { tower(p, f); house(p, f); veranda(p, f); terrace(p, f); pierEnd(p, f); },
}];

/** A piece of wall `e` from t0 to t1, moved out by d. */
const piece = (e, t0, t1, d = 0) => ({ ...e, a: along(e, t0, d), b: along(e, t1, d), len: t1 - t0 });
const flat = (f, ring, y, hex) => lid(f, ring, ring[0], y, hex);

/** Rim along a wall: green sheet on its edge, seen from above and from without. */
function rim(f, e, y, h = 0.22, out = 0.08, deep = 0.45) {
  const o = piece(e, -out, e.len + out, out), i = piece(e, -out, e.len + out, out - deep);
  wall(f, o, y - h, y + 0.02, RIM);
  wall(f, { ...i, n: [-e.n[0], -e.n[1]] }, y - 0.1, y + 0.02, RIM);
  f.quad(RIM, ...[o.a, o.b, i.b, i.a].map(([x, z]) => [x, y + 0.02, z]), [0, 1, 0]);
}

function porthole(p, e, t, y, r) {
  const [x, z] = along(e, t);
  p.disc(r + 0.09, RIM, x, y, z, ...e.n, 0.03); p.disc(r, LIT, x, y, z, ...e.n, 0.05);
}

function tower(p, f) {
  const walls = edges(TOWER), [north, , , east, south, west] = walls, middle = [-3037.5 - O[0], 836 - O[1]];
  for (const e of walls) { wall(f, e, UNDER, TOWER_TOP, COPPER); rim(f, e, TOWER_TOP); }
  lid(f, TOWER, middle, TOWER_TOP - 0.05, FELT);
  p.prism(TOWER, UNDER - 0.05, UNDER, COPPER, COPPER); // its underside
  f.walls(inset(TOWER, (i) => (i === 3 || i === 4 ? 1.1 : 0.1)), -0.4, UNDER, DARK); // the ground floor stands back
  for (const t of [4.2, 14, 23]) f.block(...along(east, east.len - t, -0.9), ...east.n, 0.9, -0.3, UNDER, 0.6, PILLAR);
  // To the east a long bay with a band of windows behind white awnings; the first window from the south lies in the wall itself.
  const E = east.len, bay = piece(east, 0.3, E - 4.2), out = 0.5, front = piece(bay, 0, bay.len, out);
  f.block(...along(bay, bay.len / 2), ...east.n, bay.len, 3.1, 7.2, out, COPPER);
  f.quad(RIM, ...[[-0.05, 0], [bay.len + 0.05, 0], [bay.len + 0.05, out + 0.08], [-0.05, out + 0.08]].map(([t, d]) => { const [x, z] = along(bay, t, d); return [x, 7.23, z]; }), [0, 1, 0]);
  wall(f, piece(bay, -0.05, bay.len + 0.05, out + 0.08), 7.02, 7.23, RIM);
  const n = 8, step = front.len / n;
  for (let i = 0; i < n; i++) awning(f, front, (i + 0.5) * step, step - 0.12);
  awning(f, east, E - 2.1, 3.3);
  for (const t of [17, 24]) porthole(p, east, E - t, TOWER_TOP - 2.2, 0.6);
  f.window(...along(south, 2.8), ...south.n, TERRACE + 0.1, 4.6, 2.5, { frame: FRAME, fw: 0.08, bars: [3, 0], lit: 1, shop: false }); // onto the terrace
  // Guesses: the way in from the north, and a few windows over it
  f.window(...along(north, 1), ...north.n, 3.3, 1.2, 1.6, { frame: FRAME, fw: 0.06, bars: [0, 0], shop: false });
  f.window(...along(walls[2], 2.2), ...walls[2].n, 3.3, 3.2, 2.2, { frame: FRAME, fw: 0.08, bars: [2, 0], shop: false });
  const door = edges(inset(TOWER, (i) => (i === 3 || i === 4 ? 1.1 : 0.1)))[2];
  f.window(...along(door, door.len / 2), ...door.n, 0.03, Math.min(2.2, door.len - 0.3), 2.1, { frame: FRAME, fw: 0.08, bars: [1, 0], lit: 1, shop: false, door: false });
  f.window(...along(west, west.len - 4.5), ...west.n, 7.4, 2.6, 1.4, { frame: FRAME, fw: 0.06, bars: [1, 0], shop: false });
  // On the roof: two extracts and a small box
  for (const [x, z] of local([[-3037.3, 839], [-3031.2, 844.6]])) { p.cyl(0.4, 0.4, 1.4, 12, FUNNEL, x, TOWER_TOP + 0.7, z); p.cyl(0.62, 0.4, 0.5, 12, FUNNEL, x, TOWER_TOP + 1.6, z); p.cyl(0.55, 0.62, 0.35, 12, FUNNEL, x, TOWER_TOP + 2, z); }
  const [bx, bz] = local([[-3037.6, 830.6]])[0];
  p.box(1.2, 0.7, 1, WHITE, bx, TOWER_TOP + 0.35, bz);
}

/** A window from 3.4 to 6 m with a white blind before it: upright above, held out from the wall below. */
function awning(f, e, t, w) {
  f.window(...along(e, t), ...e.n, 3.4, w - 0.1, 2.5, { frame: FRAME, fw: 0.05, out: 0.03, bars: [1, 0], lit: 1, shop: false });
  const line = [[6, 0.1], [4.7, 0.16], [3.75, 1]], P = (u, [y, d]) => { const [x, z] = along(e, t + u, d); return [x, y, z]; };
  for (let i = 0; i < 2; i++) for (const s of [1, -1]) f.quad(CLOTH, P(-w / 2, line[i]), P(w / 2, line[i]), P(w / 2, line[i + 1]), P(-w / 2, line[i + 1]), [s * e.n[0], s * 0.5, s * e.n[1]]);
}

function house(p, f) {
  const walls = edges(HOUSE), [, end, south, inner, gable] = walls, wide = { frame: FRAME, fw: 0.07, out: 0.04, depth: 0.16, shop: false };
  const attic = inset(HOUSE, (i) => (i >= 1 && i <= 4 ? 0.8 : 0)), middle = [-3047 - O[0], 837.5 - O[1]];
  f.walls(HOUSE, -0.5, BRICK_TOP, BRICK);
  flat(f, [HOUSE[1], HOUSE[2], attic[2], attic[1]], BRICK_TOP, RIM); flat(f, [HOUSE[2], HOUSE[3], attic[3], attic[2]], BRICK_TOP, RIM);
  flat(f, [HOUSE[3], HOUSE[4], attic[4], attic[3]], BRICK_TOP, RIM); flat(f, [HOUSE[4], HOUSE[5], attic[5], attic[4]], BRICK_TOP, RIM);
  for (const e of [end, south, inner, gable]) wall(f, piece(e, -0.08, e.len + 0.08, 0.08), BRICK_TOP - 0.25, BRICK_TOP + 0.02, RIM);
  f.walls(attic, BRICK_TOP, ATTIC, COPPER);
  edges(attic).slice(0, 5).forEach((e) => rim(f, e, ATTIC, 0.14, 0.04, 0.25));
  lid(f, attic, middle, ATTIC - 0.04, FELT);
  // the end: a French window with a balcony over a round window
  f.window(...along(end, end.len / 2), ...end.n, 3.3, 1.5, 2.2, { ...wide, bars: [1, 0] });
  f.block(...along(end, end.len / 2), ...end.n, 2.4, 3.08, 3.22, 0.7, WHITE);
  railing(p, [along(end, end.len / 2 - 1.2), along(end, end.len / 2 - 1.2, 0.7), along(end, end.len / 2 + 1.2, 0.7), along(end, end.len / 2 + 1.2)], 3.2);
  p.disc(0.95, FRAME, ...three(along(end, end.len / 2), 1.7), ...end.n, 0.03); p.disc(0.82, LIT, ...three(along(end, end.len / 2), 1.7), ...end.n, 0.05);
  // over the veranda: two narrow windows under a rail of lamps, and a row of six round the corner
  for (const t of [2.6, 6.4]) f.window(...along(south, t), ...south.n, 4.1, 0.75, 1.5, { ...wide, bars: [0, 0] });
  f.block(...along(south, 4.5, 0.35), ...south.n, 5, 5.72, 5.82, 0.12, WHITE);
  for (let i = 0; i < 6; i++) f.window(...along(inner, 1.4 + i * 1.72), ...inner.n, 4.1, 1.15, 1.55, { ...wide, bars: [1, 0] });
  f.block(...along(gable, 2.4, 0.35), ...gable.n, 2.4, 5.62, 5.72, 0.12, WHITE);
  f.window(...along(gable, 2.4), ...gable.n, TERRACE + 0.05, 1.7, 2.1, { ...wide, bars: [1, 0], lit: 1 });
  // the wing towards the water, clad like the tower, a pale green roof that falls a little
  const low = edges(WING);
  for (const e of low.slice(0, 3)) wall(f, e, -0.5, BRICK_TOP - 0.05, COPPER);
  flat(f, WING, BRICK_TOP - 0.05, PATINA);
  for (const e of low.slice(0, 3)) rim(f, e, BRICK_TOP, 0.2, 0.06, 0.2);
  for (let i = 0; i < 5; i++) f.window(...along(low[1], 2.6 + i * 4), ...low[1].n, 3.6, 2, 1.7, { ...wide, bars: [1, 0] }); // a guess
  // cooling plant in a box of pierced sheet, on the low roof by the tower
  const back = walls[5], seat = piece(back, 5, 8.6, 1.6);
  f.block(...along(seat, 1.8), ...back.n, 3.6, ATTIC + 0.4, ATTIC + 2.1, 1.5, FUNNEL);
}
const three = ([x, z], y) => [x, y, z];

/** Glass on two sides of the corner between the brick walls; on the longer side it stands over the water. */
function veranda(p, f) {
  const [, , south, inner] = edges(HOUSE), D = 4.2, corner = inner.a, out = (e, v) => [v[0] + e.n[0] * D, v[1] + e.n[1] * D], both = out(south, out(inner, corner));
  for (const [e, far, water] of [[south, south.a, true], [inner, inner.b, false]]) {
    const start = water ? along(south, 0.4) : along(inner, inner.len - 0.3), edge = out(e, start), high = (v) => [v[0], GLASS_HIGH, v[1]], low = (v) => [v[0], GLASS_LOW, v[1]];
    f.quad(VEIL, high(start), high(corner), low(both), low(edge), [e.n[0] * 0.3, 1, e.n[1] * 0.3]);
    const len = Math.hypot(edge[0] - both[0], edge[1] - both[1]), n = Math.round(len / 1.25), mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
    for (let i = 0; i <= n; i++) { // bars down the slope, posts under them
      const foot = mix(both, edge, i / n), head = mix(corner, start, i / n);
      p.limb([head[0], GLASS_HIGH + 0.03, head[1]], [foot[0], GLASS_LOW + 0.03, foot[1]], 0.05, 0.05, WHITE, 4);
      p.box(0.12, GLASS_LOW + 0.1, 0.12, WHITE, foot[0], GLASS_LOW / 2, foot[1]);
    }
    p.limb([start[0], GLASS_HIGH + 0.05, start[1]], [corner[0], GLASS_HIGH + 0.05, corner[1]], 0.22, 0.22, WHITE, 4);
    p.limb([edge[0], GLASS_LOW, edge[1]], [both[0], GLASS_LOW, both[1]], 0.13, 0.13, WHITE, 4);
    const front = { a: both, b: edge, n: e.n, len }, dir = [(far[0] - corner[0]) / e.len, (far[1] - corner[1]) / e.len];
    wall(f, front, 0.12, GLASS_LOW, LIT);
    const side = { a: start, b: edge, n: dir, len: D };
    f.quad(LIT, three(start, 0.12), three(edge, 0.12), low(edge), high(start), [dir[0], 0, dir[1]]);
    for (const t of [1.4, 2.8]) { const [x, z] = along(side, t); p.box(0.1, 2.3, 0.1, WHITE, x, 1.15, z); }
    p.limb(three(start, GLASS_LOW - 0.3), three(edge, GLASS_LOW - 0.3), 0.06, 0.06, WHITE, 4);
    p.limb(high(start), low(edge), 0.1, 0.1, WHITE, 4);
    for (const s of water ? [front, side] : [front]) wall(f, piece(s, -0.1, s.len + 0.1, 0.12), -1.6, 0.12, SKIRT);
  }
}

/** Posts, a handrail and two thinner rails along a line of points at height y, or at the heights of the points themselves. */
function railing(p, line, y) {
  for (let i = 1; i < line.length; i++) {
    const [a, b] = [line[i - 1], line[i]].map((v) => (v.length === 3 ? v : three(v, y))), n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[2] - a[2]) / 1.3)), up = ([x, h, z], d) => [x, h + d, z];
    for (const [h, r] of [[1, 0.035], [0.67, 0.018], [0.34, 0.018]]) p.limb(up(a, h), up(b, h), r, r, WHITE, 5);
    for (let k = i > 1 ? 1 : 0; k <= n; k++) { const q = a.map((v, j) => v + ((b[j] - v) * k) / n); p.limb(q, up(q, 1), 0.03, 0.03, WHITE, 5); }
  }
}

/** The white steel terrace before the tower at the height of the first floor, on posts, and its stair to the pier. */
function terrace(p, f) {
  const [E, E2, F2, F] = TERRACE_RING, [top, foot] = STAIR, steps = 17;
  p.prism(TERRACE_RING, TERRACE - 0.22, TERRACE, WHITE, SKIRT);
  for (const [x, z] of [E2, F2, [(E2[0] + F2[0]) / 2, (E2[1] + F2[1]) / 2]]) p.cyl(0.06, 0.06, TERRACE + 0.3, 8, WHITE, x, TERRACE / 2 - 0.15, z);
  // the stair leaves by a gap in the railing
  const sideOf = edges(TERRACE_RING)[1], on = ([x, z]) => (x - sideOf.a[0]) * ((sideOf.b[0] - sideOf.a[0]) / sideOf.len) + (z - sideOf.a[1]) * ((sideOf.b[1] - sideOf.a[1]) / sideOf.len), t = on(top);
  railing(p, [E, E2, along(sideOf, t - 0.65)], TERRACE); railing(p, [along(sideOf, t + 0.65), F2, F], TERRACE);
  const d = [foot[0] - top[0], foot[1] - top[1]], run = Math.hypot(...d), n = [d[0] / run, d[1] / run];
  for (let i = 0; i < steps; i++) f.block(top[0] + (d[0] * i) / steps, top[1] + (d[1] * i) / steps, ...n, 1.1, TERRACE * (1 - (i + 1) / steps) - 0.04, TERRACE * (1 - (i + 1) / steps), run / steps + 0.03, WHITE);
  for (const [a, b] of [LEFT, RIGHT]) { p.limb(three(a, TERRACE - 0.1), three(b, 0), 0.09, 0.09, WHITE, 4); railing(p, [three(a, TERRACE), three(b, 0.05)]); }
}

function pierEnd(p, f) {
  const [x, z] = LIGHT;
  // the lighthouse: a stout white shaft, a gallery, a narrower lantern under a pointed roof
  p.cyl(1.02, 1.05, 4.4, 16, WHITE, x, 2.1, z); p.cyl(1.42, 1.2, 0.18, 16, WHITE, x, 4.3, z);
  p.cyl(0.78, 0.78, 2.1, 16, WHITE, x, 5.4, z); p.cyl(0.8, 0.8, 0.45, 16, UNLIT, x, 6.35, z); p.cyl(0.2, 1.05, 0.55, 16, WHITE, x, 6.85, z); p.cyl(0.03, 0.12, 0.8, 8, WHITE, x, 7.45, z);
  railing(p, [...Array(9)].map((_, i) => { const a = (i * Math.PI) / 4; return [x + 1.36 * Math.cos(a), z + 1.36 * Math.sin(a)]; }), 4.4);
  // the hut: brick, a flat green roof, a hatch to the water and a pale door
  f.walls(HUT, -0.3, 3.1, BRICK); p.prism(p.grow(HUT, 0.18), 3.1, 3.3, RIM, PATINA);
  const [, side, front] = edges(HUT);
  f.window(...along(front, front.len / 2), ...front.n, 1, 2.2, 1.3, { frame: FRAME, fw: 0.08, glass: WHITE, bars: [0, 0], door: false });
  f.window(...along(side, side.len / 2), ...side.n, 0.05, 1, 2.1, { frame: FRAME, fw: 0.07, glass: WHITE, bars: [0, 0], door: false });
  for (const [i, [a, b]] of POLES.entries()) {
    p.cyl(0.045, 0.085, 11.4, 8, WHITE, a, 5.7, b); p.ball(0.1, WHITE, a, 11.45, b);
    if (i % 2) continue;
    for (const s of [1, -1]) f.quad(CLOTH, [a + 0.08, 11.2, b], [a + 1.9, 10.9, b + 0.5], [a + 1.8, 9.7, b + 0.45], [a + 0.08, 10, b], [0, 0, s]); // three of the five carry a flag
  }
}
