// The roofs of Nordstan's houses, which one sees from the air and from the towers around: white sheet round a garden on the
// department store with a rim of green copper towards Nils Ericsonsgatan, slate on the hotel, blue-grey sheet with two courts on the
// savings bank, solar cells and a light well on the bank in cast aluminium, slabs with strips of glass over the square, copper along the canal.
// Read off the city's aerial photo of 2025 (CC0), corner by corner. A photo from straight above tells no heights: how
// steep a slope is, and how deep a court, is a guess, except that the courts end on the roofs over the indoor streets.
import { paint } from '../../core/landmark-kit.js';
import { pointInRing } from '../../core/geo.js';
import { UNLIT, edges } from './facade.js';
import { FELT, LOUVRE, PLANT, STEEL, onWall } from './on-wall.js';

const UP = [0, 1, 0];
const metal = (hex) => paint(hex, 'copper'), flat = (hex) => paint(hex, 0);
const WHITE = metal('#c9cdcf'), DECK = paint('#bfc1bf', 'roofing'), GREEN = metal('#5f9c82'), PALE = metal('#93b8a4'), SLATE = metal('#565b61'), SILVER = metal('#a3abb0'), BLUE = metal('#7f8a94'), TOP = metal('#929ca4');
const CELL = flat('#1c2632'), RACK = flat('#4d5964'), SLABS = paint('#a3988b', 'paving'), PINK = paint('#8d7c74', 'paving'), BED = flat('#5d6a3c'), WALL = paint('#8f9190', 'step'), GARDEN = paint('#7c7a72', 'paving');

/** `L` turns [x, z] into the site's own axes. Points are [x, z, m above y]. */
export function roofing(p, f, L) {
  const at = ([x, z, h = 0], y, up = 0) => { const [a, b] = L([x, z]); return [a, y + h + up, b]; };
  const r = {
    /** Flat pieces of roof, each a ring of points: convex. */
    faces(hex, y, ...list) { for (const s of list) for (let i = 1; i + 1 < s.length; i++) f.tri(hex, at(s[0], y), at(s[i], y), at(s[i + 1], y), UP); },
    /** Level roof of any shape, `t` m thick. */
    slab(hex, y, ring, t = 0.4, side = hex) { p.prism(ring.map(L), y - t, y, side, hex); },
    /** Level sheet just below the slopes, so that no gap between their corners, or between them and the walls, shows the ground. `ring` in the site's axes, `yard` inside it stays open. */
    under(hex, y, ring, yard = null) {
      let all = ring;
      if (yard) { // a ring takes no hole: a cut leads to the yard and back
        const area = (q) => q.reduce((s, [x, z], i) => { const [u, v] = q[(i + 1) % q.length]; return s + x * v - u * z; }, 0), q = area(yard) * area(ring) > 0 ? [...yard].reverse() : yard, far = (i, k) => Math.hypot(ring[i][0] - q[k][0], ring[i][1] - q[k][1]);
        let i = 0, k = 0; ring.forEach((_, a) => q.forEach((_, b) => { if (far(a, b) < far(i, k)) [i, k] = [a, b]; }));
        all = [...ring.slice(0, i + 1), ...q.slice(k), ...q.slice(0, k + 1), ...ring.slice(i)];
      }
      p.prism(all, y - 0.12, y - 0.1, hex, hex);
    },
    /** Solar cells on a slope or a flat roof: four corners, in strips from the first side to the opposite one. `on` = three points of the slope. */
    cells(y, [a, b, c, d], on = null) {
      const h = on ? plane(on) : () => 0, q = (u, v) => { const x = (a[0] * (1 - u) + b[0] * u) * (1 - v) + (d[0] * (1 - u) + c[0] * u) * v, z = (a[1] * (1 - u) + b[1] * u) * (1 - v) + (d[1] * (1 - u) + c[1] * u) * v; return at([x, z, h(x, z)], y, 0.16); };
      const n = Math.max(1, Math.round(Math.hypot(d[0] - a[0], d[1] - a[1]) / 1.75)), g = 0.05 / n;
      for (let i = 0; i < n; i++) f.quad(CELL, q(0, i / n + g), q(1, i / n + g), q(1, (i + 1) / n - g), q(0, (i + 1) / n - g), UP);
    },
    /** Rows of cells on racks, leaning to the south, from the side a-b to d-c. */
    racks(y, [a, b, c, d]) {
      const n = Math.round(Math.hypot(d[0] - a[0], d[1] - a[1]) / 1.8), m = (u, v, k) => [u[0] + (v[0] - u[0]) * k, u[1] + (v[1] - u[1]) * k];
      for (let i = 0; i < n; i++) {
        const l0 = m(a, d, i / n), r0 = m(b, c, i / n), l1 = m(a, d, (i + 0.68) / n), r1 = m(b, c, (i + 0.68) / n);
        f.quad(RACK, at(l0, y, 0.5), at(r0, y, 0.5), at(r1, y, 0.15), at(l1, y, 0.15), UP);
      }
    },
    /** Walls of a court, seen from inside: `ring` with the height of each side's upper edge, down to `floor`; `open` sides have none. */
    court(ring, y, floor, hex, seed, { open = [], ground = FELT, storey = 3.5 } = {}) {
      const c = ring.map(L);
      edges(c).forEach((e, i) => {
        if (open.includes(i)) return;
        const top = y + (ring[i][2] ?? 0) - floor, w = onWall(f, { ...e, n: [-e.n[0], -e.n[1]] }, floor, seed + i, true), rows = Math.floor((top - 0.6) / storey), n = Math.round(e.len / 2.6);
        w.grid(hex, 0, top, w.cols(n, 1.6), Array.from({ length: rows }, (_, k) => [k * storey + 1, k * storey + 2.8]), (t0, t1, y0, y1) => w.pane(t0, t1, y0, y1));
      });
      p.prism(c, floor - 0.1, floor, ground, ground);
      // Slits of glass in rows, over the shops below.
      const line = p.grow(c, -0.8).flat(), xs = c.map((v) => v[0]), zs = c.map((v) => v[1]);
      if (ground === FELT) for (let x = Math.min(...xs) + 2; x < Math.max(...xs); x += 4.4) for (let z = Math.min(...zs) + 1.5; z < Math.max(...zs); z += 1.7) if (pointInRing(x - 1, z, line) && pointInRing(x + 1, z, line)) f.quad(UNLIT, [x - 1, floor + 0.12, z - 0.28], [x + 1, floor + 0.12, z - 0.28], [x + 1, floor + 0.12, z + 0.28], [x - 1, floor + 0.12, z + 0.28], UP);
    },
    /** Wall from a to b; it looks to the south when b lies east of a. */
    wall(hex, y, a, b, y0, y1, seed) {
      const A = L(a), B = L(b), len = Math.hypot(B[0] - A[0], B[1] - A[1]), n = [(A[1] - B[1]) / len, (B[0] - A[0]) / len], w = onWall(f, { a: A, b: B, len, n }, y + y0, seed, true), h = y1 - y0, k = Math.max(1, Math.round(h / 3.4)), s = h / k;
      w.grid(hex, 0, h, w.cols(Math.max(1, Math.round(len / 3)), 2), Array.from({ length: k }, (_, i) => [i * s + 0.8, i * s + s - 0.5]), (t0, t1, u0, u1) => w.pane(t0, t1, u0, u1));
    },
    /** Low glass roof along a strip a-b, d-c: two slopes on a kerb, with bars. */
    strip(y, [a, b, c, d]) {
      const m = (u, v, k) => [u[0] + (v[0] - u[0]) * k, u[1] + (v[1] - u[1]) * k], e = m(a, b, 0.5), g = m(d, c, 0.5), len = Math.hypot(d[0] - a[0], d[1] - a[1]), n = Math.round(len / 1.5);
      p.prism([a, b, c, d].map(L), y - 0.1, y + 0.4, PLANT, PLANT);
      f.quad(UNLIT, at(a, y, 0.42), at(d, y, 0.42), at(g, y, 1), at(e, y, 1), UP); f.quad(UNLIT, at(b, y, 0.42), at(c, y, 0.42), at(g, y, 1), at(e, y, 1), UP);
      for (const [u, v, s] of [[a, b, e], [d, c, g]]) f.tri(UNLIT, at(u, y, 0.42), at(v, y, 0.42), at(s, y, 1), [at(u, y)[0] - at(m(a, d, 0.5), y)[0], 0, at(u, y)[2] - at(m(a, d, 0.5), y)[2]]);
      for (let i = 0; i <= n; i++) for (const [u, v] of [[a, d], [b, c]]) { const s = m(u, v, i / n), t = m(e, g, i / n), o = [(d[0] - a[0]) / len * 0.05, (d[1] - a[1]) / len * 0.05]; f.quad(PLANT, at([s[0] - o[0], s[1] - o[1]], y, 0.45), at([s[0] + o[0], s[1] + o[1]], y, 0.45), at([t[0] + o[0], t[1] + o[1]], y, 1.03), at([t[0] - o[0], t[1] - o[1]], y, 1.03), UP); }
    },
    box(hex, y, x, z, w, h, d) { const [a, b] = L([x, z]); p.box(w, h, d, hex, a, y + h / 2, b); },
  };
  return r;
}
/** Height over x, z of the slope through three points. */
function plane([a, b, c]) {
  const u = b.map((v, i) => v - a[i]), v = c.map((q, i) => q - a[i]), k = u[0] * v[1] - u[1] * v[0];
  return (x, z) => { const s = ((x - a[0]) * v[1] - (z - a[1]) * v[0]) / k, t = (u[0] * (z - a[1]) - u[1] * (x - a[0])) / k; return a[2] + s * u[2] + t * v[2]; };
}

/** The department store: offices of 2010 under white hipped roofs round a garden, and the lower part in the east. y = top of the old walls, floor = the roofs over the shops. */
export function femmanRoof(p, f, L, ring, y, floor) {
  const r = roofing(p, f, L), E = 6.6, R = 9.4, D = 1.8;
  f.slope(ring, p.grow(ring, -1.6), y, y + 0.02, DECK);
  r.faces(WHITE, y,
    [[122.1, -226.7, E], [149.9, -133.8, E], [154.7, -145, R], [135.4, -219.5, R]], [[122.1, -226.7, E], [135.4, -219.5, R], [166.6, -227.6, R], [174.3, -241.4, E]], [[135.4, -219.5, R], [166.6, -227.6, R], [161.6, -216.7, E], [147.7, -212.8, E]],
    [[135.4, -219.5, R], [147.7, -212.8, E], [151.6, -194.5, E], [145.2, -181.7, R]], [[145.2, -181.7, R], [157.3, -174.7, E], [162.1, -156.7, E], [154.7, -145, R]], // the west
    [[145.2, -181.7, R], [154.3, -183.9, R], [161.3, -197.2, E], [151.6, -194.5, E]], [[145.2, -181.7, R], [154.3, -183.9, R], [167.3, -177.2, E], [157.3, -174.7, E]], [[154.3, -183.9, R], [161.3, -197.2, E], [167.3, -177.2, E]], // the wing in the middle
    [[174.3, -241.4, E], [181.8, -212.8, E], [170.4, -218.9, R], [166.6, -227.6, R]], [[166.6, -227.6, R], [170.4, -218.9, R], [163.6, -207.2, E], [161.6, -216.7, E]], [[170.4, -218.9, R], [181.8, -212.8, E], [163.6, -207.2, E]], // the one in the north
    [[149.9, -133.8, E], [199.9, -147.2, E], [185.4, -153.4, R], [154.7, -145, R]], [[154.7, -145, R], [185.4, -153.4, R], [174.9, -160.2, E], [162.1, -156.7, E]], // the south and its wing
    [[174.9, -160.2, E], [185.4, -153.4, R], [185.4, -163.4, R], [172.7, -170, E]], [[185.4, -163.4, R], [172.7, -170, E], [193, -175.6, E]], [[185.4, -163.4, R], [185.4, -153.4, R], [199.9, -147.2, E], [193, -175.6, E]]);
  const yard = [[147.7, -212.8, E], [161.6, -216.7, E], [163.6, -207.2, E], [181.8, -212.8, E], [180.2, -224.5, D], [192.4, -229.5, D], [197.7, -209.5, D], [187.7, -206.9, D], [192.9, -187.6, D], [202.7, -189.8, D], [208.8, -172, D], [195.1, -168.9, E], [193, -175.6, E], [172.7, -170, E], [174.9, -160.2, E], [162.1, -156.7, E], [157.3, -174.7, E], [167.3, -177.2, E], [161.3, -197.2, E], [151.6, -194.5, E]];
  r.under(DECK, y, ring, yard.map(L)); r.court(yard, y, floor, WALL, 301);
  // Its garden, one floor up: paving and beds.
  const bed = [[168.2, -205.6], [185.4, -208.9], [189.3, -181.1], [169.3, -180]]; r.slab(GARDEN, floor + 3.4, bed, 3.4, WALL);
  for (const [x, z, w, d] of [[...[171.6, -202.2], 4, 5], [...[182.7, -205.6], 4, 3], [...[183.2, -195.6], 5, 6], [...[173.8, -185.6], 6, 3], [...[184.9, -186.7], 4, 5]]) r.box(BED, floor + 3.4, x, z, w, 0.7, d);
  // Outer walls of the two floors on top. They stand on the old roof, which is lower only in the east.
  r.wall(WALL, y, [122.1, -226.7], [149.9, -133.8], 0, E, 331); r.wall(WALL, y, [149.9, -133.8], [199.9, -147.2], 0, E, 332); r.wall(WALL, y, [174.3, -241.4], [122.1, -226.7], 0, E, 333);
  r.wall(WALL, y, [199.9, -147.2], [193, -175.6], 0, E, 334); r.wall(WALL, y, [181.8, -212.8], [174.3, -241.4], 0, E, 335);
  // The east: a level white roof and its rim.
  r.slab(DECK, y + D, [[176.6, -236.1], [190.7, -240], [207.1, -208.9], [216.6, -198.9], [228.2, -166.7], [197.7, -158.4], [195.1, -168.9], [208.8, -172], [202.7, -189.8], [192.9, -187.6], [187.7, -206.9], [197.7, -209.5], [192.4, -229.5], [180.2, -224.5]]);
  const east = [[[193.2, -248.9, 0], [214.7, -209.5, 0], [207.1, -208.9, D], [190.7, -240, D]], [[218.8, -200.6, 0], [240.4, -162.2, 0], [228.2, -166.7, D], [216.6, -198.9, D]]], south = [[240.4, -162.2, 0], [199.9, -151.1, 0], [197.7, -158.4, D], [228.2, -166.7, D]];
  r.faces(GREEN, y, [[174.9, -243.9, 0], [193.2, -248.9, 0], [190.7, -240, D], [176.6, -236.1, D]], ...east); r.faces(WHITE, y, [[214.7, -209.5, 0], [218.8, -200.6, 0], [216.6, -198.9, D], [207.1, -208.9, D]]); r.faces(PALE, y, south);
  for (const q of [[[192.1, -237.5], [195.8, -240], [198.4, -235], [194.3, -232.5]], [[199.1, -223.9], [203.2, -227], [209, -216.5], [204.9, -213.1]]]) r.cells(y, q, east[0]);
  for (const q of [[[218.8, -188], [222.9, -190.9], [228.6, -180], [224, -177.6]], [[228.2, -173.9], [231, -175.8], [235.8, -166.7], [233.2, -165]]]) r.cells(y, q, east[1]);
  for (const q of [[[198.8, -156.5], [206.6, -158.5], [207.3, -155], [199.6, -153]], [[209.1, -160], [220.4, -162.6], [221.3, -159.1], [209.9, -156.5]]]) r.cells(y, q, south);
  for (const q of [[[179.3, -232.8], [187.1, -234.7], [188.2, -230], [180.4, -227.6]], [[189.3, -204.7], [198, -207.2], [202.1, -191.7], [193.4, -189.5]], [[212.1, -182.2], [218.8, -183.1], [220.1, -177.2], [213.8, -175.8]], [[214.7, -171.1], [221.3, -173], [221.8, -170.4], [215.4, -168.9]], [[199.9, -162.5], [205.2, -163.6], [205.8, -160.6], [200.4, -159.2]], [[206.9, -164.2], [212.1, -165.6], [212.9, -162.6], [207.3, -160.9]]]) r.cells(y + D, q);
  for (const [x, z] of [[194.9, -225], [201.6, -210.6], [206.6, -206.7], [208.2, -185], [209.3, -180], [197.7, -162.2], [214.9, -165.6]]) r.box(PLANT, y + D, x, z, 1.2, 0.9, 1.2);
}

/** The hotel: slate in the shape of an E, open to the north. y = top of the walls; the courts end on the roofs over the shops. */
export const HOTEL_COURTS = [[[161, -125.3], [186, -132.9]], [[202, -137.3], [230, -146.3]]]; // where they open in the northern front
export function hotelRoof(p, f, L, ring, y, floor) {
  const r = roofing(p, f, L), R = 2.6;
  f.slope(ring, p.grow(ring, -0.8), y, y + 0.02, SLATE);
  r.under(SLATE, y, [ring[0], ...[[161, -125.3], [166, -103.9], [191.6, -110.9], [186, -132.9], [202, -137.3], [208, -115.3], [237, -122.9], [230, -146.3]].map(L), ...ring.slice(1)]); // round the courts
  r.faces(SLATE, y, [[144, -121.3, 0], [156, -75.3, 0], [161.8, -88.1, R], [155.8, -112.5, R]], [[155.8, -112.5, R], [161.8, -88.1, R], [174, -80.3, 0], [161, -125.3, 0]], [[144, -121.3, 0], [161, -125.3, 0], [155.8, -112.5, R]], [[156, -75.3, 0], [174, -80.3, 0], [161.8, -88.1, R]], // the west
    [[230, -146.9, 0], [237, -122.9, 0], [244, -100.3, 0], [251, -109.3, R], [238, -141.7, R]], [[246.4, -151.7, 0], [260.4, -105.3, 0], [251, -109.3, R], [238, -141.7, R]], [[230, -146.9, 0], [246.4, -151.7, 0], [238, -141.7, R]], [[260.4, -105.3, 0], [244, -100.3, 0], [251, -109.3, R]], // the east
    [[166, -103.9, 0], [237, -122.9, 0], [240, -113.7, R], [169, -95.3, R]], [[169, -95.3, R], [240, -113.7, R], [244, -100.3, 0], [173, -84.3, 0]]); // along Postgatan
  r.faces(SILVER, y, [[186, -132.9, 0], [202, -137.3, 0], [195, -126.3, R]], [[186, -132.9, 0], [195, -126.3, R], [199, -111.7, R], [191.6, -110.9, 0]], [[202, -137.3, 0], [195, -126.3, R], [199, -111.7, R], [208, -115.3, 0]]);
  r.court([[161, -125.3], [186, -132.9], [191.6, -110.9], [166, -103.9]], y, floor, WALL, 341, { open: [0] }); r.court([[202, -137.3], [230, -146.3], [237, -122.9], [208, -115.3]], y, floor, WALL, 351, { open: [0] });
  for (const [x, z] of [[149.6, -108.3], [159, -105.3], [178, -99.3], [193, -102.9], [208, -106.7], [225, -111.3], [242, -135.3], [249, -123.3]]) r.box(PLANT, y, x, z, 0.9, R + 0.5, 0.9);
}

/** The savings bank: three legs with steep sides and a long bar along Köpmansgatan, a deep court and one under glass. */
export function marbleRoof(p, f, L, ring, y, floor) {
  const r = roofing(p, f, L), A = 3, R = 5;
  f.slope(ring, p.grow(ring, -1.4), y, y + 0.02, SILVER);
  r.under(SILVER, y, [ring[0], ring[1], ...[[65.5, -100.9], [68.7, -79.1], [88.4, -84.8], [84.1, -105.2], [99.8, -109.1], [103.7, -89.1], [123, -95.3], [118.8, -114.2]].map(L), ring[2], ring[3]]); // round the courts
  r.faces(BLUE, y, [[49.1, -93.8, 0], [62, -47.1, 0], [66.3, -50.9, A], [54.4, -90.9, A]], [[49.1, -93.8, 0], [64.1, -98.5, 0], [59.8, -92.3, A], [54.4, -90.9, A]], [[59.8, -92.3, A], [64.1, -98.5, 0], [68.7, -79.1, 0], [63.8, -77.3, A]], [[62, -47.1, 0], [76.3, -51.9, 0], [70.5, -53.8, A], [66.3, -50.9, A]], [[70.5, -53.8, A], [76.3, -51.9, 0], [74.4, -59.9, 0], [68.1, -62.3, A]],
    [[83.8, -103.8, 0], [99.1, -107.3, 0], [96.3, -102.8, A], [87.7, -100.5, A]], [[83.8, -103.8, 0], [87.7, -100.5, A], [92.7, -82.3, A], [88.7, -84.8, 0]], [[99.1, -107.3, 0], [96.3, -102.8, A], [101.3, -85.2, A], [104.1, -89.1, 0]],
    [[119.1, -113.8, 0], [133.8, -119.9, 0], [129.8, -112.8, A], [123.4, -110.2, A]], [[133.8, -119.9, 0], [146.5, -72.3, 0], [140.5, -75.9, A], [129.8, -112.8, A]], [[119.1, -113.8, 0], [123.4, -110.2, A], [128.1, -93.8, A], [123, -95.6, 0]], [[146.5, -72.3, 0], [131.3, -68.1, 0], [134.1, -73.8, A], [140.5, -75.9, A]], [[131.3, -68.1, 0], [129.8, -74.8, 0], [132, -80.9, A], [134.1, -73.8, A]],
    [[68.7, -79.1, 0], [124.1, -95.6, 0], [132, -81.6, R], [67.7, -61.9, R]]);
  r.faces(TOP, y, [[54.4, -90.9, A], [59.8, -92.3, A], [63.8, -77.3, A], [68.1, -62.3, A], [70.5, -53.8, A], [66.3, -50.9, A]], [[87.7, -100.5, A], [96.3, -102.8, A], [101.3, -85.2, A], [92.7, -82.3, A]], [[123.4, -110.2, A], [129.8, -112.8, A], [140.5, -75.9, A], [134.1, -73.8, A], [132, -80.9, A], [128.1, -93.8, A]],
    [[67.7, -61.9, R], [132, -81.6, R], [129.8, -74.8, A], [74.4, -59.9, A]]);
  r.wall(SILVER, y, [74.4, -59.9], [129.8, -74.8], 0, A, 361); r.faces(PINK, y + 0.1, [[74.4, -59.9], [129.8, -74.8], [131.3, -68.1], [76.3, -51.9]]); // the terrace
  r.court([[65.5, -100.9], [84.1, -105.2], [88.4, -84.8], [68.7, -79.1]], y, floor, WALL, 371);
  const g = [[99.8, -109.1, -0.6], [118.8, -114.2, -0.6], [123, -95.3, -0.6], [103.7, -89.1, -0.6]], tip = [111, -101.6, 2.4]; // the glass over the other
  g.forEach((a, i) => r.faces(UNLIT, y, [a, g[(i + 1) % 4], tip]));
  for (const [x, z] of [[57.7, -84.5], [61.3, -70.2], [64.1, -58.8], [92, -95.9], [94.8, -88.8], [127.7, -105.9], [132, -91.6], [135.5, -80.2]]) r.box(PLANT, y + A, x, z, 1, 0.35, 1);
  for (const [x, z] of [[74.8, -75.9], [85.5, -77.3], [99.8, -75.2], [112.7, -78.8], [118.4, -83.8]]) r.box(STEEL, y, x, z, 0.9, R, 0.9);
}

/** The bank in cast aluminium: dark felt round a light well with a slope of glass, a terrace in the corner, solar cells in rows. `top` = the inner ring of its attic. */
export function castRoof(p, f, L, top, y, floor) {
  const r = roofing(p, f, L), well = [[48.7, -178.5], [80.9, -186.9], [87.3, -166.6], [51.6, -158.1]], c = well.map(L);
  // `top` begins at the south-western corner and goes on over the north-west.
  const out = [top[1], top[2], top[3], top[0]]; out.forEach((a, i) => { const b = out[(i + 1) % 4]; f.quad(FELT, [a[0], y, a[1]], [b[0], y, b[1]], [c[(i + 1) % 4][0], y, c[(i + 1) % 4][1]], [c[i][0], y, c[i][1]], UP); });
  r.court(well, y, floor, WALL, 381, { ground: PINK });
  r.faces(UNLIT, y, [[52.7, -179.2, 0.3], [80.4, -186.4, 0.3], [82.6, -178.4, -3.6], [54.9, -171.2, -3.6]]);
  r.faces(PINK, y + 0.1, [[45.1, -135.2], [56.3, -138.1], [68.3, -116.6], [50.6, -111.6]]);
  r.slab(FELT, y + 3.2, [[56.6, -144.9], [69.7, -146.6], [74.4, -132.1], [63, -125.9]], 3.2, PLANT); r.faces(UNLIT, y, [[56.6, -144.9, 3.1], [63, -125.9, 3.1], [60.9, -124.9, 0.4], [54.4, -143.8, 0.4]]);
  for (const q of [[[53, -200.9], [72.3, -206.4], [74.9, -198.1], [55.9, -192.6]], [[81.6, -197.8], [87.3, -199.5], [100.9, -165.5], [90.9, -163.1]], [[99.4, -158.1], [109.1, -161.2], [116.6, -132.1], [97.7, -127.4]]]) r.racks(y, q);
  for (const [x, z] of [[99.7, -188.8], [101.6, -176.6], [104.9, -166.4], [83.7, -155.9], [87.3, -154.9], [91.6, -154.9]]) r.box(LOUVRE, y, x, z, 1.6, 1.1, 2.6);
}

/** Over the square: a deck of slabs that nobody rides on, with strips of glass, planted beds beside them and a round lantern. */
export function squareRoof(p, f, L, ring, y) {
  const r = roofing(p, f, L);
  p.prism(ring, y - 0.17, y + 0.03, SLABS, SLABS);
  for (const q of [[[103.2, -208.6], [106.3, -209.5], [109.5, -195.5], [107.1, -194.8]], [[109.9, -185.8], [112.8, -186.6], [113.9, -181.2], [111.1, -180.2]], [[112.8, -176.2], [115.6, -176.9], [126.6, -134.8], [123.8, -133.8]], [[119.9, -215.2], [122.5, -215.8], [126.6, -200], [123.9, -199.2]], [[126.6, -190.5], [129.2, -191.2], [131.8, -182.6], [129.2, -181.9]], [[129.9, -179.5], [132.3, -180.2], [134.6, -172.2], [132.1, -171.5]], [[134.6, -162.6], [137.3, -163.3], [144.6, -135.2], [142.1, -134.3]]]) r.strip(y, q);
  for (const q of [[[108.5, -190.5], [113.5, -191.8], [114.5, -187.6], [109.5, -186.6]], [[116.3, -176.2], [117.8, -176.6], [127.8, -135.2], [126.6, -134.8]], [[123.8, -195.5], [128.1, -196.5], [129.2, -191.9], [125.3, -190.8]], [[130.9, -170.9], [134.9, -171.9], [135.8, -168.3], [131.8, -167.2]], [[132.8, -161.2], [134.2, -161.6], [141.5, -134.8], [140.1, -134.3]]]) r.slab(BED, y + 0.6, q, 0.7, SLABS);
  const [x, z] = L([137.1, -125.9]); p.cyl(3, 3, 1.6, 20, UNLIT, x, y + 0.8, z); p.cyl(0.3, 3.1, 1, 20, UNLIT, x, y + 2.1, z); p.cyl(3.1, 3.1, 0.12, 20, PLANT, x, y + 1.6, z);
  for (const [a, b] of [[116.3, -189.8], [125.6, -176.2], [130.6, -159], [130.2, -139]]) r.box(SLABS, y, a, b, 4.5, 2.6, 4); // stairs up from the shops
}

/** Hipped roof round a court on a plot of four corners. `lot` = the whole plot, where it has more corners. `yard` = [from, to] along the sides 0-1 and 1-2, 0 to 1; without one the slopes meet in a ridge along the longer way. */
export function yardRoof(p, f, plot, y, { hex, wall = WALL, rise = 2.4, yard = null, lot = plot, floor = y - 11, seed = 0, cells = false } = {}) {
  const [a, b, c, d] = plot, q = (u, v) => [0, 1].map((k) => (a[k] * (1 - u) + b[k] * u) * (1 - v) + (d[k] * (1 - u) + c[k] * u) * v), r = roofing(p, f, (v) => v);
  if (!yard) { const [m, n] = Math.hypot(b[0] - a[0], b[1] - a[1]) > Math.hypot(c[0] - b[0], c[1] - b[1]) ? [q(0.12, 0.5), q(0.88, 0.5)] : [q(0.5, 0.12), q(0.5, 0.88)]; const long = m[0] === q(0.12, 0.5)[0]; for (const s of long ? [[a, b, n, m], [d, c, n, m], [a, d, m], [b, c, n]] : [[b, c, n, m], [a, d, n, m], [a, b, m], [d, c, n]]) r.faces(hex, y, s.map((v) => (v === m || v === n ? [...v, rise] : [...v, 0]))); return; }
  const [[u0, u1], [v0, v1]] = yard, inner = [q(u0, v0), q(u1, v0), q(u1, v1), q(u0, v1)], ridge = [q(u0 / 2, v0 / 2), q((1 + u1) / 2, v0 / 2), q((1 + u1) / 2, (1 + v1) / 2), q(u0 / 2, (1 + v1) / 2)];
  for (let i = 0; i < 4; i++) {
    const k = (i + 1) % 4, o = [[...plot[i], 0], [...plot[k], 0], [...ridge[k], rise], [...ridge[i], rise]];
    r.faces(hex, y, o); r.faces(hex, y, [[...ridge[i], rise], [...ridge[k], rise], [...inner[k], 0], [...inner[i], 0]]);
    if (cells === i) { const g = (s, t) => [0, 1].map((j) => (o[0][j] * (1 - s) + o[1][j] * s) * (1 - t) + (o[3][j] * (1 - s) + o[2][j] * s) * t); r.cells(y, [g(0.1, 0.25), g(0.9, 0.25), g(0.9, 0.85), g(0.1, 0.85)], o); }
  }
  r.under(hex, y, lot, inner); r.court(inner, y, floor, wall, seed);
}
