// The two shop halls at Eriksberg, north of the railway (Gert Wingårdh, 2001). Each has one flat roof of grey sheet that leans: 5 to 6 m high on the side
// away from the car park and at the ends, up to 10 m (west) and 8 m (east) at the middle of the fronts. Before the middle of both fronts a second roof floats a metre higher: a red-brown timber frame on pairs of leaning posts, clear between its rafters.
// Walls: concrete, over it grey-brown boards between red-brown rails, at the top upright battens. Only the entrances have glass.
// Outlines of the halls from the map; every height, and the outline of the frames, from the city's base map (the lines "Takkonturer" and "Skärmtak"), rafters and beams
// from its aerial photo of 2025, where one sees through them (in 2023 they still carried white sheets). Walls, posts and the entrances near the inner corner from a photo of 2012.
// Guesses: the walls towards the streets, how the other entrances and the goods doors look; about half of the entrances stand where the map has a shop.
// Local frames: x = east, z = south, y = 0 at the car park.
import { paint } from '../../core/landmark-kit.js';
import { at as along, edges, lid, UNLIT, wall } from './facade.js';
import { counter } from './haga-dragonen.js';

const ROOF = paint('#5a6062', 'copper'), TRIM = paint('#8d8a84', 0), CONCRETE = paint('#b4b2ab', 'concrete'), BOARDS = paint('#8f8579', 'lap'), DARK = paint('#4b443c', 'battens'), BATTEN = paint('#8f8070', 0);
const TIMBER = paint('#76523a', 0), POST = paint('#7e4836', 0), GLAZING = paint('#dfe2e1', 0), DOOR = paint('#8b9396', 'copper'), PIPE = paint('#9a9d9c', 0), LANTERN = paint('#8fa3ad', 'paneLit');
const HEAD = 2.9, DOOR_WIDE = 5, FOOT = 0.45, BOX = 0.6; // m: top of the entrances and of the concrete; width of a goods door; half a post's foot; how far the entrances stand out

const from = ([ox, oz], list) => list.map(([x, z]) => [x - ox, z - oz]);
/** A plane through heights above the sea, in the frame of a hall whose y = 0 lies `sea` above it: fitted to the corners of the base map, all within 0.3 m. */
const plane = ([ox, oz], sea, east, south, h) => (x, z) => (x + ox) * east + (z + oz) * south + h - sea;

const WEST = [-2840, -160], WEST_SEA = 6.9, EAST = [-2735, -238], EAST_SEA = 6.7;
const HALLS = [
  { name: 'Shop hall, Eriksberg west', o: WEST, sea: WEST_SEA, mid: [2, 12], door: [32, 38], top: plane(WEST, WEST_SEA, 0.0523779, 0.0011444, 162.7007),
    ring: from(WEST, [[-2856.6, -126.2], [-2869.6, -139.1], [-2868.4, -203.2], [-2854.3, -215], [-2854.4, -237.3], [-2822.5, -242.8], [-2776.5, -199], [-2812.9, -160.5], [-2813.3, -122], [-2858.4, -77.2]]),
    fronts: { 6: [36.5], 7: [5.5, 19.5, 30.5], 8: [6, 21, 35, 48] }, // walls to the car park: metres along them to the middle of each entrance
    frame: { top: plane(WEST, WEST_SEA, 0.0484277, -0.0012463, 152.3452), heart: [34, -2], rafters: [1, 0], beams: [-2811.9, -2808.2, -2805.3, -2801.6, -2798.1, -2794.8, -2791.4, -2788.5, -2784.8, -2781.7].map((x) => x - WEST[0]),
      ring: from(WEST, [[-2777.6, -200.5], [-2778.1, -181.1], [-2801, -157.5], [-2801.6, -134.8], [-2815, -120.9], [-2814, -163]]),
      feet: from(WEST, [[-2783.5, -184.8], [-2795.9, -171.7], [-2808.3, -152], [-2808.3, -134.5]]), lean: [[-0.687, 0.727], [-0.687, 0.727], [0, 1], [0, 1]] },
    vents: [[-2847, -210.6], [-2832.8, -210.3], [-2832.2, -207.7], [-2832, -195.2], [-2787, -195.8], [-2805.2, -177.4], [-2818.3, -155.5], [-2847.6, -112.6]], lantern: [0.3, -27.7] },
  { name: 'Shop hall, Eriksberg east', o: EAST, sea: EAST_SEA, mid: [5, 3], door: [24, 14], top: plane(EAST, EAST_SEA, 0.007857, 0.0533531, 47.8508),
    ring: from(EAST, [[-2768.3, -264.4], [-2731.8, -269.7], [-2726.8, -265.9], [-2717.5, -260.9], [-2675.5, -266.5], [-2684.2, -256.9], [-2723.8, -217.2], [-2778.9, -209.1], [-2783.2, -249.6], [-2779.6, -249.4]]),
    fronts: { 5: [6, 21.5, 41], 6: [9, 30] },
    frame: { top: plane(EAST, EAST_SEA, 0.0061618, 0.0524684, 44.1112), heart: [-20, 34], rafters: [0.138, 0.9904], beams: [2.4, 5.6, 8.8, 12.4],
      ring: from(EAST, [[-2722.9, -215.7], [-2737.9, -200.3], [-2767.7, -196.1], [-2779.7, -207.8]]),
      feet: from(EAST, [[-2771, -202.4], [-2755.3, -204.6], [-2739.5, -206.8]]), lean: [[0.9904, -0.138], [0.9904, -0.138], [0.9904, -0.138]] },
    vents: [[-2729, -247.6], [-2696.2, -252.7], [-2711.3, -236.7], [-2715.9, -231.4], [-2759.6, -214.3], [-2751.4, -215]], goods: [[2, 0.3], [9, 10.8]] },
];

/** The piece of wall `e` from t0 to t1 metres along it, moved out by d. */
const piece = (e, t0, t1, d = 0) => ({ ...e, a: along(e, t0, d), b: along(e, t1, d), len: t1 - t0 });
const footOf = ([x, z]) => [[x - FOOT, z - FOOT], [x + FOOT, z - FOOT], [x + FOOT, z + FOOT], [x - FOOT, z + FOOT]];
const spanOf = (h) => { const ys = h.frame.ring.map((v) => h.frame.top(...v)); return { ring: h.frame.ring, under: Math.min(...ys) - 0.9, top: Math.max(...ys) + 0.1 }; };
export default HALLS.map((h) => ({
  name: h.name, at: h.o, origin: h.o, heading: 0, sea: h.sea, door: h.door, gates: false, solids: h.frame.feet.map(footOf), roofs: [spanOf(h)],
  shops: Object.entries(h.fronts).flatMap(([i, ts]) => { const e = edges(h.ring)[i]; return ts.map((t) => counter(piece(e, 0, e.len, BOX), [t - 2.4, t + 2.4], t, HEAD - 0.2, h.top(...along(e, t)), true, { y: 4.3, out: 0.16 - BOX })); }),
  build: (p, f, drop) => hall(p, f, drop, h),
}));

/** Where the line `off` metres along `n` from the origin and in direction `d` runs inside a ring: [from, to] along it, once or more. */
function inside(ring, d, n, off) {
  const hits = [], side = ([x, z]) => x * n[0] + z * n[1] - off, on = ([x, z]) => x * d[0] + z * d[1];
  ring.forEach((a, i) => { const b = ring[(i + 1) % ring.length], s = side(a), t = side(b); if (s < 0 !== t < 0) hits.push(on(a) + ((on(b) - on(a)) * s) / (s - t)); });
  hits.sort((a, b) => a - b);
  return hits.flatMap((v, i) => (i % 2 ? [[hits[i - 1], v]] : []));
}

function hall(p, f, drop, { ring, top, mid, fronts, frame, vents, lantern, goods = [], o }) {
  const foot = -drop - 0.5, walls = edges(ring);
  walls.forEach((e, i) => {
    const doors = fronts[i] ?? [], ground = Math.max(p.ground(...along(e, 1, 1)), p.ground(...along(e, e.len / 2, 1)), p.ground(...along(e, e.len - 1, 1)));
    const stone = ground + HEAD, band = (x, z) => top(x, z) - 0.38 * (top(x, z) - stone);
    wall(f, e, foot, stone, CONCRETE); wall(f, e, stone, band, BOARDS); wall(f, e, band, top, DARK);
    for (let k = 0; k <= 6; k++) rail(f, e, (x, z) => stone + ((band(x, z) - stone) * k) / 6, 0.12, TIMBER);
    if (!doors.length) return;
    for (let t = 0.25; t < e.len; t += 0.5) { const v = along(e, t); f.block(...v, ...e.n, 0.07, band(...v), top(...v) - 0.05, 0.12, BATTEN); }
    for (const t of doors) entrance(p, f, e, t, stone);
    let at = 0.2;
    for (const t of [...doors, e.len + 4]) {
      const end = t - 4.2;
      if (end - at > 1) for (let k = 0; k < 5; k++) rail(f, piece(e, at, end), (x, z) => p.ground(x + e.n[0], z + e.n[1]) + 0.55 + k * 0.2, 0.1, TIMBER);
      at = t + 4.2;
    }
  });
  for (const [i, start] of goods) {
    const e = walls[i], end = start + DOOR_WIDE, ground = p.ground(...along(e, start + DOOR_WIDE / 2, 1));
    wall(f, piece(e, start - 0.2, end + 0.2, 0.15), foot, ground + 4.4, TRIM);
    for (let y = 0; y < 4.2; y += 0.6) wall(f, piece(e, start, end, 0.18), y ? ground + y : foot, ground + y + 0.56, DOOR); // slats, the frame shows between them
  }
  lid(f, ring, mid, top, ROOF);
  const up = (dy) => (x, z) => top(x, z) + dy;
  for (const e of walls) {
    const out = piece(e, -0.1, e.len + 0.1, 0.14);
    wall(f, out, up(-0.12), up(0.14), TRIM); wall(f, { ...e, n: [-e.n[0], -e.n[1]] }, up(0), up(0.14), TRIM); // the edge of sheet, from without and within
    strip(f, e.a, e.b, out.b, out.a, up(0.14), TRIM);
  }
  for (const [x, z] of from(o, vents)) p.cyl(0.28, 0.28, 1.1, 8, PIPE, x, top(x, z) + 0.5, z);
  canopy(p, f, frame);
  if (!lantern) return;
  const [lx, lz] = lantern, oval = (w, l) => Array.from({ length: 24 }, (_, i) => { const t = (i / 24) * Math.PI * 2; return [lx + w * Math.cos(t), lz + l * Math.sin(t)]; });
  for (const e of edges(oval(3.4, 22.4))) wall(f, e, up(-0.1), up(1.1), GLAZING);
  lid(f, oval(3.4, 22.4), lantern, up(1.1), GLAZING);
  lid(f, oval(2.2, 20.5), lantern, up(1.14), LANTERN);
}

const strip = (f, a, b, c, d, y, hex, dir = 1) => f.quad(hex, ...[a, b, c, d].map(([x, z]) => [x, y(x, z), z]), [0, dir, 0]);

/** A rail along a wall whose top follows y(x, z), 8 cm high and `d` deep. */
function rail(f, e, y, d, hex) {
  const a = along(e, 0, d), b = along(e, e.len, d), P = ([x, z], [u, w], dy) => [x, y(u, w) + dy, z];
  f.quad(hex, P(a, e.a, -0.08), P(b, e.b, -0.08), P(b, e.b, 0), P(a, e.a, 0), [e.n[0], 0, e.n[1]]);
  for (const [dy, dir] of [[0, 1], [-0.08, -1]]) f.quad(hex, P(e.a, e.a, dy), P(e.b, e.b, dy), P(b, e.b, dy), P(a, e.a, dy), [0, dir, 0]);
}

/** A red-brown box before the wall with a glass door between two shop windows. */
function entrance(p, f, e, t, head) {
  const [x, z] = along(e, t), low = f.threshold(...along(e, t, BOX), ...e.n, 7.6);
  f.block(x, z, ...e.n, 7.6, low - 0.6, head + 0.05, BOX, TIMBER);
  const pane = { frame: TIMBER, fw: 0.08, out: 0.04, depth: 0.12, proud: BOX, lit: 1, bar: PIPE };
  for (const s of [-1, 1]) f.window(...along(e, t + s * 2.4), ...e.n, low + 0.25, 2.1, head - low - 0.6, { ...pane, bars: [1, 0], shop: true });
  f.window(...along(e, t), ...e.n, low, 2, head - low - 0.35, { ...pane, glass: UNLIT, bars: [1, 0], shop: false, door: false });
}

/** The timber frame: heavy beams across thin rafters 1.1 m apart, a broad edge, pale glazing bars on top. */
function canopy(p, f, { ring, top, rafters: d, beams, feet, lean }) {
  const n = [-d[1], d[0]], up = (dy) => (x, z) => top(x, z) + dy, spot = (dir, side, s, off) => [dir[0] * s + side[0] * off, dir[1] * s + side[1] * off];
  const bar = (a, b, w, y0, y1, hex, cap) => {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]), q = [(-(b[1] - a[1]) / len) * (w / 2), ((b[0] - a[0]) / len) * (w / 2)], L = [a, b].map(([x, z]) => [x + q[0], z + q[1]]), R = [a, b].map(([x, z]) => [x - q[0], z - q[1]]);
    wall(f, { a: L[0], b: L[1], n: q }, up(y0), up(y1), hex); wall(f, { a: R[0], b: R[1], n: [-q[0], -q[1]] }, up(y0), up(y1), hex);
    strip(f, L[0], L[1], R[1], R[0], up(y1), cap ?? hex);
    strip(f, L[0], L[1], R[1], R[0], up(y0), hex, -1);
  };
  const offs = ring.map(([x, z]) => x * n[0] + z * n[1]);
  for (let off = Math.min(...offs) + 0.5; off < Math.max(...offs); off += 1.1) for (const [s, t] of inside(ring, d, n, off)) bar(spot(d, n, s, off), spot(d, n, t, off), 0.09, -0.28, 0, TIMBER, GLAZING);
  // `beams` are measured along the rafters: from the origin, or, where the frame stands askew, from its edge nearest the wall.
  const start = d[0] === 1 ? 0 : Math.min(...ring.map(([x, z]) => x * d[0] + z * d[1]));
  for (const b of beams) for (const [s, t] of inside(ring, n, d, start + b)) bar(spot(n, d, s, start + b), spot(n, d, t, start + b), 0.2, -0.85, -0.28, TIMBER);
  for (const e of edges(ring)) bar(along(e, 0, -0.12), along(e, e.len, -0.12), 0.24, -0.8, 0.06, TIMBER, GLAZING);
  feet.forEach(([x, z], i) => {
    const g = p.ground(x, z), [u, w] = lean[i];
    p.cyl(0.5, FOOT * 1.6, 1.1, 4, CONCRETE, x, g + 0.25, z);
    const spans = inside(ring, [u, w], [-w, u], z * u - x * w), here = x * u + z * w, [s0, s1] = spans.find(([a, b]) => a < here && here < b);
    const ends = [Math.max(-4.7, s0 - here + 0.2), Math.min(4.7, s1 - here - 0.2)].map((s) => [x + u * s, top(x + u * s, z + w * s) - 0.55, z + w * s]);
    ends.forEach(([a, y, c], k) => p.limb([x + u * (k ? 0.28 : -0.28), g + 0.7, z + w * (k ? 0.28 : -0.28)], [a, y, c], 0.19, 0.17, POST, 4));
    p.limb(...ends, 0.04, 0.04, PIPE, 5); // a steel tie between their heads
  });
}
