// The old town inside the moat: Börsen and the town hall at Gustaf Adolfs torg, Tyska kyrkan, the East India House
// (city museum) and Kronhuset. Outlines come from the map data. Storey heights, window counts and ornaments are
// interpretations of the general appearance, not a survey.
import { C, paint } from '../../core/landmark-kit.js';
import { edges, rect } from './facade.js';

const plaster = (hex) => paint(hex, 'ochre'), brick = (hex) => paint(hex, 'brick'), metal = (hex) => paint(hex, 'copper'), stone = (hex) => paint(hex, 'step');
const YELLOW = plaster('#dac596'), CREAM = plaster('#e6dcc3'), WHITE = plaster('#f0eadb'), PALE = plaster('#e4d3a6');
const DUTCH = brick('#b8a27c'), DUTCH_DARK = brick('#a08a66'), RED = brick('#7f5043'), RED_DARK = brick('#694238');
const VERDIGRIS = metal('#86b3a0'), BLACK_TIN = metal('#4b4f52'), STONE = stone('#b8ae9c'), GREY = stone('#9a948a');
const DOOR = paint('#4a3324', 'wood'), GREEN_DOOR = paint('#31493c', 'wood');

export default [
  { name: 'Börsen', at: [5, -50], origin: [17.8, -31.45], heading: 16.3, door: [0, 1.5], solids: [rect(-9.5, 9.5, 0, 3)], build: borsen },
  { name: 'Rådhuset', at: [-45, 40], origin: [-43.55, 35.75], heading: 106, door: [0, 1.5], solids: [rect(-2, 2, 0, 1.4)], build: radhuset },
  { name: 'Tyska kyrkan', at: [-120, 58], origin: [-121, 55.7], heading: 16.3, door: [-14, 12], hall: true, build: tyska },
  { name: 'Ostindiska huset', at: [-200, 97], origin: [-200.2, 98.9], heading: 16.2, door: [0, 1.5], build: ostindiska },
  { name: 'Kronhuset', at: [-187, -73], origin: [-187.6, -73.1], heading: 16.6, door: [0, 9], build: kronhuset },
];

/** Standing robed figure for a parapet. */
function statue(p, x, y, z, hex, k = 1.25) {
  p.box(0.9, 0.5, 0.9, hex, x, y + 0.25, z);
  const s = p.figure(k, x, y + 0.5, z, hex);
  s.loft([[0, 0.02, 0, 0.24, 0.2], [0, 0.6, 0.02, 0.19, 0.16], [0, 1.0, 0, 0.17, 0.13], [0, 1.35, 0, 0.21, 0.13], [0, 1.5, 0, 0.07, 0.07]], 'z', 8);
  s.ball(0.12, 0, 1.64, 0.01);
  s.limb([-0.2, 1.36, 0], [-0.32, 1.02, 0.12], 0.07, 0.05); s.limb([0.2, 1.36, 0], [0.3, 1.1, 0.2], 0.07, 0.05);
}

/** Börsen, 1849: pale plaster, arcaded ground floor, tall state rooms above, a columned portico with statues. */
function borsen(p, f, drop) {
  const main = rect(-15.5, 15.5, -50.4, 0), [back, right, front, left] = edges(main);
  f.band(main, -drop, 0.9, 0.12, GREY);
  f.walls(main, 0.9, 17, WHITE);
  for (let y = 1.6; y < 5.6; y += 0.62) f.band(main, y, y + 0.5, 0.05, CREAM); // rusticated ground floor
  f.band(main, 5.6, 6.1, 0.35, C.trim);
  f.band(main, 12.6, 12.85, 0.15, C.trim);
  f.band(main, 16.4, 17, 0.45, C.trim); f.band(main, 17, 17.25, 0.75, C.trim);
  f.hip(-15.5, 15.5, -50.4, 0, 17.25, 20.6, BLACK_TIN, { over: 0.55 });
  const upper = { frame: C.trim, fw: 0.24, sill: 0.3, lit: 0.5 };
  const wall = (e, n, middle) => {
    const mid = (i) => middle && Math.abs(i - (n - 1) / 2) < 2.6;
    f.row(e, n, 1.5, 1.7, 3.3, { arch: true, fw: 0.2, proud: 0.06, skip: mid });
    f.row(e, n, 6.9, 1.55, 3.9, { ...upper, bars: [1, 3], at: (i) => (i % 2 ? { hood: 0.35 } : { hood: 0.35, pediment: 0.55 }), skip: mid });
    f.row(e, n, 13.4, 1.4, 2, { ...upper, bars: [1, 1], skip: mid });
    const step = e.len / n;
    for (let i = 0; i <= n; i++) if (!middle || Math.abs(i - n / 2) > 2) f.pilaster(e, Math.min(Math.max(i * step, 0.5), e.len - 0.5), 6.1, 16.4, 0.7, 0.16, C.trim);
  };
  wall(front, 9, true); wall(right, 14); wall(left, 14); wall(back, 9);
  for (const e of [right, left]) f.drains(e, 50.4 / 14 + 0.5, -drop, 16.4, { out: 0.36 });
  // The five middle bays: an open loggia on six columns, arched state-room windows behind a balcony.
  const step = 31 / 9, x0 = -2.5 * step, x1 = 2.5 * step, d = 2.6;
  f.block(0, 0, 0, 1, x1 - x0 + 1.6, -drop, 0.45, d + 0.4, C.granite);
  p.steps(0, d + 0.4, 0, 1, x1 - x0 + 1.6, 0.45, 0.35);
  for (let i = 0; i < 5; i++) {
    const x = x0 + step * (i + 0.5);
    f.window(x, 0, 0, 1, 0.5, 2, 4.3, { arch: true, fw: 0.22, bars: [1, 2], glass: i % 2 ? undefined : DOOR, lit: 1, frame: C.trim, proud: 0.06 });
    f.window(x, 0, 0, 1, 6.6, 1.9, 5, { arch: true, fw: 0.26, bars: [1, 3], lit: 1, frame: C.trim });
    f.window(x, 0, 0, 1, 13.4, 1.4, 2, { ...upper, bars: [1, 1] });
  }
  for (let i = 0; i <= 5; i++) {
    const x = x0 + step * i;
    for (const z of [d]) {
      p.cyl(0.36, 0.43, 4.2, 12, C.trim, x, 2.85, z); p.box(1.05, 0.3, 1.05, C.trim, x, 0.6, z); p.box(1, 0.3, 1, C.trim, x, 5.05, z);
    }
    f.pilaster(front, x + 15.5, 0.5, 5.2, 0.7, 0.2, C.trim);
    const col = Math.min(Math.max(x, x0), x1);
    p.cyl(0.3, 0.36, 8.6, 10, C.trim, col, 11, 0.42); p.box(0.95, 0.4, 0.95, C.trim, col, 6.5, 0.45); p.box(0.95, 0.5, 0.95, C.trim, col, 15.5, 0.45);
  }
  f.block(0, 0, 0, 1, x1 - x0 + 1.4, 5.2, 6.1, d + 0.65, C.trim); // the balcony on the columns
  f.balustrade([x0 - 0.5, d + 0.4], [x1 + 0.5, d + 0.4], 6.1, C.trim);
  for (const x of [x0 - 0.5, x1 + 0.5]) f.balustrade([x, 0.15], [x, d + 0.4], 6.1, C.trim);
  f.block(0, 0, 0, 1, x1 - x0 + 1.3, 15.75, 17.25, 1, C.trim);
  f.block(0, 0, 0, 1, x1 - x0 + 1, 17.25, 18.9, 0.7, WHITE); f.back(0, -0.4, 0, 1, x1 - x0 + 1, 17, 18.9, WHITE); // attic with statues
  f.quad(C.trim, [x0 - 0.7, 18.9, 0.85], [x1 + 0.7, 18.9, 0.85], [x1 + 0.7, 18.9, -0.55], [x0 - 0.7, 18.9, -0.55], [0, 1, 0]);
  f.block(0, 0, 0, 1, x1 - x0 + 1.4, 18.65, 18.9, 0.9, C.trim);
  for (const x of [x0, x0 + step * 2, x1 - step * 2, x1]) statue(p, x, 18.9, 0.1, STONE);
}

/** Rådhuset: the 1670s town hall under its pediment, and Gunnar Asplund's 1937 extension with its open frame. */
function radhuset(p, f, drop) {
  const EAVE = 12.6;
  const old = rect(-16.5, 16.5, -43.2, 0), yard = rect(-7, 8.9, -30.1, -12.6), [back, right, front, left] = edges(old);
  f.band(old, -drop, 0.8, 0.12, GREY);
  f.walls(old, 0.8, EAVE, YELLOW); f.walls(yard, -drop, EAVE, YELLOW, true);
  f.band(old, 4.75, 5, 0.12, C.trim);
  f.band(old, EAVE - 0.55, EAVE, 0.4, C.trim);
  f.courtRoof(old, yard, EAVE, 17, BLACK_TIN, 0.55);
  const w = { frame: C.trim, fw: 0.17, bars: [1, 2], lit: 0.35 };
  const wall = (e, n, skip) => {
    f.row(e, n, 1.7, 1.25, 2.1, { ...w, skip }); f.row(e, n, 5.9, 1.25, 2.3, { ...w, hood: 0.22 }); f.row(e, n, 9.5, 1.25, 1.75, w);
  };
  wall(front, 11, (i) => i === 5); wall(left, 14); wall(back, 11);
  f.drains(front, 5.45, -drop, EAVE - 0.55, { out: 0.13 }); f.drains(left, (43.2 / 14) * 2, -drop, EAVE - 0.55, { out: 0.13 }); f.drains(back, 6, -drop, EAVE - 0.55, { out: 0.13 });
  for (const { a, b, n, len } of edges(yard)) f.row({ a, b, n: [-n[0], -n[1]], len }, 5, 5.9, 1.2, 2.1, w);
  // Giant pilasters: at the corners and round the three middle bays, which carry the pediment.
  const step = 33 / 11, mid = [4, 5, 6, 7].map((i) => i * step);
  for (const t of [0.6, step * 2, step * 9, 32.4, ...mid]) f.pilaster(front, t, 5, EAVE - 0.55, 0.75, 0.2, C.trim);
  for (const e of [left, back]) for (const t of [0.6, e.len - 0.6]) f.pilaster(e, t, 0.8, EAVE - 0.55, 0.75, 0.16, C.trim);
  f.pediment(0, 0.25, 0, 1, step * 3 + 1, EAVE, 2.7, 9, YELLOW, C.trim, BLACK_TIN);
  p.disc(0.75, C.trim, 0, EAVE + 1.05, 0.3, 0, 1, 0.05); p.disc(0.55, C.gold, 0, EAVE + 1.05, 0.3, 0, 1, 0.08);
  // Portal with a balcony.
  f.window(0, 0, 0, 1, 0.75, 1.8, 3, { glass: DOOR, bars: [1, 0], arch: true, fw: 0.25, frame: STONE });
  for (const s of [-1, 1]) { p.cyl(0.2, 0.24, 3.6, 10, STONE, s * 1.55, 2.6, 0.95); f.block(s * 1.55, 0, 0, 1, 0.7, -drop, 0.8, 1.3, STONE); }
  f.block(0, 0, 0, 1, 4, 4.4, 4.85, 1.45, STONE);
  f.balustrade([-1.85, 1.25], [1.85, 1.25], 4.85, STONE, 0.9);
  p.steps(0, 0.1, 0, 1, 2.2, 0.72, 0.9);
  for (const [x, z] of [[-11, -6], [11, -6], [-11, -36], [11, -37]]) f.chimney(x, z, 14, 18.2, 1, 1.6, RED_DARK);

  // The extension: a visible frame of slim posts and beams, windows pushed towards the old house, reliefs above.
  const ext = [[16.5, -42.5], [39.6, -44.4], [40, -2.1], [16.5, -1.2]], court = rect(23.9, 31, -36.8, -7.8);
  const FRAME = plaster('#d6c092'), PANEL = PALE, TOP = 12.9;
  f.walls(ext, -drop, TOP, PANEL); f.walls(court, -drop, TOP, FRAME, true);
  f.courtRoof(ext, court, TOP, 14.1, BLACK_TIN, 0.25);
  const e = edges(ext), sq = e[2], north = e[1], floors = [0.2, 3.9, 6.9, 9.9, TOP];
  for (const [side, n] of [[sq, 7], [north, 12], [e[0], 7]]) {
    f.band([side.a, side.b, [side.b[0] - side.n[0], side.b[1] - side.n[1]], [side.a[0] - side.n[0], side.a[1] - side.n[1]]], -drop, 0.5, 0.1, GREY);
    const s = side.len / n, flip = side === sq ? 1 : -1; // towards the old house
    const X = (t) => side.a[0] + ((side.b[0] - side.a[0]) * t) / side.len, Z = (t) => side.a[1] + ((side.b[1] - side.a[1]) * t) / side.len;
    for (let i = 0; i <= n; i++) { const t = Math.min(Math.max(i * s, 0.18), side.len - 0.18); f.block(X(t), Z(t), ...side.n, 0.36, 0.2, TOP, 0.22, FRAME); }
    for (const y of floors.slice(1)) f.block(X(side.len / 2), Z(side.len / 2), ...side.n, side.len, y - 0.34, y, 0.2, FRAME);
    for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) {
      const t = (i + 0.5) * s + flip * (s * 0.5 - 0.18 - 0.92), y = floors[k];
      f.window(X(t), Z(t), ...side.n, y + (k ? 0.75 : 0.5), 1.5, k ? 1.75 : 2.5, { frame: C.trim, fw: 0.1, bars: [1, 0], out: 0.07, lit: 0.4 });
      if (side === sq && k === 3 && i > 0 && i < 5) p.disc(0.33, STONE, X(t - flip * 1.35), y + 1.6, Z(t - flip * 1.35), ...side.n, 0.08);
    }
  }
}

/** Tyska kyrkan (Christinae), 1748: a yellow-brick hall with a polygonal east end and a copper-capped west tower. */
function tyska(p, f, drop) {
  const nave = rect(-17.9, 20.4, -8.6, 11.1), EAVE = 11, m = 1.25;
  const [, , south, west] = edges(nave), north = edges(nave)[0];
  f.band(nave, -drop, 0.9, 0.15, GREY);
  f.walls(nave, 0.9, EAVE, DUTCH); f.band(nave, EAVE - 0.5, EAVE, 0.35, C.trim);
  f.hip(-17.9, 20.4, -8.6, 11.1, EAVE, 20.5, BLACK_TIN, { over: 0.45, end: 5 });
  // Choir and burial chapel, on the data outline.
  const choir = [[20.4, -7.2], [25.2, -7.2], [27.4, -4.4], [27.4, 7], [26.3, 9.1], [20.4, 9.9]], chapel = [[27.4, -4.3], [31.3, -4.2], [34, -1.1], [33.9, 3.9], [31.7, 6.9], [27.4, 7]];
  f.band(choir, -drop, 0.9, 0.12, GREY); f.walls(choir, 0.9, EAVE, DUTCH); f.band(choir, EAVE - 0.5, EAVE, 0.3, C.trim);
  p.roof(p.grow(choir, 0.4), EAVE, 17, BLACK_TIN, 0.12);
  f.band(chapel, -drop, 0.9, 0.12, GREY); f.walls(chapel, 0.9, 7.6, DUTCH); f.band(chapel, 7.2, 7.6, 0.25, C.trim);
  p.roof(p.grow(chapel, 0.3), 7.6, 11, VERDIGRIS, 0.15);
  for (const e of edges(chapel)) if (e.len > 3.5 && e.len < 8) f.row(e, 1, 2.6, 1.1, 3, { arch: true, frame: DUTCH_DARK, bars: [1, 3] });
  const vestry = rect(19.7, 24.4, -12.4, -7); // small annexe on the north side
  f.walls(vestry, -drop, 4.4, DUTCH); f.hip(19.7, 24.4, -12.4, -7, 4.4, 6.6, BLACK_TIN, { over: 0.3 });
  const tall = { arch: true, frame: DUTCH_DARK, fw: 0.24, bars: [2, 6], bar: C.trim, lit: 1 };
  for (const e of [south, north]) {
    f.row(e, 7, 3, 1.9, 6.3, { ...tall, margin: 1, skip: (i) => (e === south ? i === 6 : i === 0) || (e === north && i === 6) });
    for (let i = 0; i <= 7; i++) f.pilaster(e, 1 + ((e.len - 2) * i) / 7 + (i ? i === 7 ? -0.3 : 0 : 0.3), 0.9, EAVE - 0.5, 0.8, 0.22, DUTCH_DARK, false);
  }
  f.window(15.2, 11.1, 0, 1, 0.9, 1.7, 3.2, { glass: DOOR, arch: true, bars: [1, 0], frame: STONE, fw: 0.28 });
  p.steps(15.2, 11.2, 0, 1, 2.6, 0.9, 0.9);
  for (const e of [south, north]) f.drains(e, 1 + ((e.len - 2) * 2) / 7 + 0.6, -drop, EAVE - 0.5, { out: 0.16 });
  f.window(15.2, 11.1, 0, 1, 5.6, 1.9, 3.4, { ...tall, bars: [2, 3] });
  for (const e of edges(choir)) if (e.len > 4.5 && e.n[0] < 0.9 && e.n[0] > -0.5) f.row(e, 1, 3, 1.7, 5.6, tall);

  // Tower, rising through the west end.
  const T = 4.1, cx = -14.2, tw = rect(cx - T, cx + T, m - T, m + T), k = (h) => rect(cx - h, cx + h, m - h, m + h);
  f.walls(tw, -drop, 26.5, DUTCH); f.band(tw, 0, 0.9, 0.15, GREY);
  for (const y of [EAVE, 19.4]) f.band(tw, y, y + 0.4, 0.18, C.trim);
  f.band(tw, 26, 26.5, 0.3, C.trim); f.band(tw, 26.5, 26.8, 0.55, C.trim);
  for (const e of edges(tw)) {
    for (const t of [0.45, e.len - 0.45]) f.pilaster(e, t, 0.9, 26, 0.9, 0.18, DUTCH_DARK, false);
    const x = (e.a[0] + e.b[0]) / 2, z = (e.a[1] + e.b[1]) / 2;
    f.window(x, z, ...e.n, 20.4, 1.8, 4, { arch: true, glass: paint('#2b2d2c', 'wood'), frame: DUTCH_DARK, fw: 0.24, bars: [0, 6] });
  }
  f.window(cx - T, m, -1, 0, 0.9, 2, 3.8, { glass: DOOR, arch: true, bars: [1, 0], frame: STONE, fw: 0.3 });
  p.steps(cx - T - 0.05, m, -1, 0, 3, 0.9, 0.9);
  f.window(cx - T, m, -1, 0, 6.2, 1.7, 3.8, { ...tall, bars: [2, 3] }); f.window(cx - T, m, -1, 0, 13, 1.4, 3, { ...tall, bars: [1, 3] });
  for (const s of [-1, 1]) f.row({ ...west, a: [-17.9, m + s * 7.2 - 1], b: [-17.9, m + s * 7.2 + 1], len: 2 }, 1, 3, 1.5, 5.4, tall);
  // Copper cap: a curved hood, an open lantern, a slender spire.
  const OCT = 8, lathe = (pr, y) => p.lathe(pr, OCT, VERDIGRIS, cx, y, m);
  p.walls(k(4.5), 26.8, 28.4, VERDIGRIS, k(3.9));
  p.roof(k(3.9), 28.4, 32.6, VERDIGRIS, 0.5);
  for (const e of edges(k(3.9))) f.clock((e.a[0] + e.b[0]) / 2 + e.n[0] * -0.55, (e.a[1] + e.b[1]) / 2 + e.n[1] * -0.55, ...e.n, 30, 1.05);
  for (let i = 0; i < OCT; i++) { const a = ((i + 0.5) / OCT) * Math.PI * 2; p.box(0.32, 3.6, 0.32, VERDIGRIS, cx + Math.cos(a) * 1.7, 34.3, m + Math.sin(a) * 1.7); }
  p.cyl(1.1, 1.1, 3.6, 8, C.dark, cx, 34.3, m);
  lathe([[2.3, 0], [2.2, 0.5], [1.5, 1.6], [0.95, 2.6], [0.7, 4.5], [0.12, 12]], 36);
  p.ball(0.36, C.gold, cx, 48.2, m); p.box(0.12, 2, 0.12, C.gold, cx, 49.4, m); p.box(1, 0.45, 0.06, C.gold, cx + 0.4, 50.2, m);
}

/** Ostindiska huset, 1762: yellow Dutch brick round two courtyards, copper mansard roof, pediment towards the canal. */
function ostindiska(p, f, drop) {
  const EAVE = 14.6, W = 34.1, D = -55.3;
  const outer = rect(-W, W, D, 0), yards = [rect(-21.8, -4.8, -37.5, -12.2), rect(4.7, 22.8, -38.1, -12.2)], [back, right, front, left] = edges(outer);
  f.band(outer, -drop, 1, 0.14, C.granite);
  f.walls(outer, 1, EAVE, DUTCH);
  f.band(outer, 5.2, 5.5, 0.14, C.trim); f.band(outer, EAVE - 0.5, EAVE, 0.45, C.trim);
  for (const y of yards) f.walls(y, -drop, EAVE, DUTCH, true);
  // Mansard: a steep lower slope all round, a shallow hipped top on each wing.
  const LOW = 3.6, IN = 2.1, over = 0.5, zf = -12.2, zb = -37.8;
  const wing = (x0, x1, z0, z1) => { // steep skirt and flat-pitched top over one wing
    p.walls(rect(x0 - over, x1 + over, z0 - over, z1 + over), EAVE, EAVE + LOW, VERDIGRIS, rect(x0 + IN, x1 - IN, z0 + IN, z1 - IN));
    f.hip(x0 + IN, x1 - IN, z0 + IN, z1 - IN, EAVE + LOW, EAVE + LOW + 2.4, VERDIGRIS, { over: 0 });
  };
  wing(-W, W, zf, 0); wing(-W, W, D, zb); wing(-W, -21.8, D, 0); wing(22.8, W, D, 0); wing(-4.8, 4.7, D, 0);
  const w = { frame: C.trim, fw: 0.17, bars: [1, 3], lit: 0.3 };
  const wall = (e, n, skip) => {
    f.row(e, n, 1.9, 1.3, 2.3, { ...w, skip, margin: 0.8 }); f.row(e, n, 6.4, 1.3, 2.7, { ...w, margin: 0.8 }); f.row(e, n, 10.7, 1.3, 2, { ...w, bars: [1, 2], margin: 0.8 });
    const s = (e.len - 1.6) / n;
    for (let i = 0; i < n; i += 2) { const t = 0.8 + s * (i + 0.5) + (n % 2 ? 0 : s / 2); if (e === front && Math.abs(t - W) < 8) continue; dorm(e, t); }
  };
  const dorm = (e, t) => f.dormer(e.a[0] + ((e.b[0] - e.a[0]) * t) / e.len - e.n[0] * 0.5, e.a[1] + ((e.b[1] - e.a[1]) * t) / e.len - e.n[1] * 0.5, ...e.n, EAVE + 0.7, 1.7, 1.9, 1.6, C.trim, VERDIGRIS, { lit: 0.2 });
  const N = 19;
  wall(front, N, (i) => i === 9); wall(right, 15); wall(left, 15); wall(back, N);
  for (const [e, n] of [[front, N], [back, N], [left, 15], [right, 15]]) f.drains(e, 0.8 + ((e.len - 1.6) / n) * 3, -drop, EAVE - 0.5, { out: 0.15 });
  for (const y of yards) for (const { a, b, n, len } of edges(y)) { const e = { a, b, len, n: [-n[0], -n[1]] }, k = Math.round(len / 3.6); f.row(e, k, 1.9, 1.3, 2.3, w); f.row(e, k, 6.4, 1.3, 2.7, w); f.row(e, k, 10.7, 1.3, 2, w); }
  // Five middle bays step forward a little, framed by stone lesenes, with the pediment above.
  const s = (2 * W - 1.6) / N, c = s * 2.5;
  for (const t of [W - c, W - s * 1.5, W + s * 1.5, W + c, 0.55, 2 * W - 0.55]) f.pilaster(front, t, 1, EAVE - 0.5, 0.8, 0.22, STONE);
  for (const e of [left, right, back]) for (const t of [0.55, e.len - 0.55]) f.pilaster(e, t, 1, EAVE - 0.5, 0.8, 0.22, STONE);
  f.pediment(0, 0.25, 0, 1, c * 2 + 0.8, EAVE, 4, 9, DUTCH, C.trim, VERDIGRIS);
  f.window(0, 0.3, 0, 1, EAVE + 0.75, 1.5, 1.9, { ...w, arch: true, bars: [1, 1] });
  f.window(0, 0, 0, 1, 1, 2, 3.4, { glass: GREEN_DOOR, arch: true, bars: [1, 0], frame: STONE, fw: 0.35, out: 0.2 });
  f.block(0, 0, 0, 1, 3.6, 4.75, 5.15, 0.6, STONE);
  p.steps(0, 0.15, 0, 1, 3.4, 1, 1.2);
  for (const [x, z] of [[-26, -6], [-12, -6], [12, -6], [26, -6], [-28, -46], [28, -46], [0, -46]]) f.chimney(x, z, 18, 22, 1.1, 2, DUTCH_DARK);
}

/** Kronhuset, 1655: the oldest secular house in town. Dark red brick, small windows, an enormous copper roof. */
function kronhuset(p, f, drop) {
  const EAVE = 10.2, body = rect(-23.5, 23.5, -7.6, 7.6), [north, east, south, west] = edges(body);
  f.band(body, -drop, 0.6, 0.15, C.granite);
  f.walls(body, 0.6, EAVE, RED);
  f.band(body, EAVE - 0.4, EAVE, 0.3, RED_DARK);
  f.hip(-23.5, 23.5, -7.6, 7.6, EAVE, 21, VERDIGRIS, { over: 0.45, end: 4.2 });
  const w = { frame: RED_DARK, fw: 0.14, bar: C.trim, bars: [1, 2], lit: 0.3 };
  for (const e of [north, south]) {
    f.drains(e, 0.45, -drop, EAVE - 0.4, { out: 0.16 });
    const n = 11, door = (i) => (e === south ? i === 3 || i === 7 : i === 5);
    f.row(e, n, 1.5, 1.15, 1.7, { ...w, margin: 1, arch: 0.3, skip: door });
    f.row(e, n, 4.5, 1.15, 1.8, { ...w, margin: 1, arch: 0.3 }); f.row(e, n, 7.4, 1.15, 1.5, { ...w, margin: 1, arch: 0.3 });
    f.row(e, n, 0.6, 1.9, 2.8, { glass: GREEN_DOOR, frame: STONE, fw: 0.3, arch: 0.5, bars: [1, 0], planks: true, margin: 1, skip: (i) => !door(i) });
    for (let i = 0; i < n; i++) { // iron wall anchors between the storeys
      const t = 1 + ((e.len - 2) / n) * i, x = e.a[0] + ((e.b[0] - e.a[0]) * t) / e.len;
      for (const y of [3.75, 6.85]) f.block(x, e.a[1], ...e.n, 0.08, y - 0.35, y + 0.35, 0.05, C.dark);
    }
    for (const [row, m, y, back] of [[7, 0, 11.6, 1.05], [5, 3, 14.8, 3.2]]) for (let i = 0; i < row; i++) {
      const x = -23.5 + m + ((47 - 2 * m) * (i + 0.5)) / row;
      if (Math.abs(x) < 20 - (row === 5 ? 1 : 0)) f.dormer(x, e.n[1] * (7.6 - back), ...e.n, y, 1.3, 1.35, 1.5, VERDIGRIS, VERDIGRIS, { frame: C.trim, lit: 0.1, trim: 0.45 });
    }
  }
  for (const e of [east, west]) for (const y of [1.5, 4.5, 7.4]) f.row(e, 3, y, 1.15, y > 7 ? 1.5 : 1.75, { ...w, margin: 1.2, arch: 0.3 });
}
