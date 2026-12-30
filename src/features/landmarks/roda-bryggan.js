// The block Röda Bryggan by the canal: the three houses of 2022 on Järntorgsgatan that climb away from the bridge, and the warehouse of 1859 behind them, Brogatan 2.
// Outlines and the heights of eaves and roofs: the city's base map (CC0). Read off photos (docs/reference/roda-bryggan.md): walls, windows, balconies and set-back floors
// towards the bridge and Järntorgsgatan; the warehouse's gate, bricks and mouldings. Its axes come from the architects' plans. Read off the aerial photo of 2025: the roofs.
// Guesses: the ground floors behind the bridge, all yards, the front on Pusterviksgatan, and the heights of the warehouse's floors.
import { hash01 } from '../../core/geo.js';
import { paint, SEA } from '../../core/landmark-kit.js';
import { counter } from './haga-dragonen.js';
import { front } from './haga-corners.js';
import { back, door, low } from './linne-east.js';
import { edge, ledge, off } from './linne-row.js';
import { corbels, steppedBase } from './masonry.js';
import { at, balcony } from './school-jarntorget.js';

const flat = (h) => paint(h, 0), brick = (h) => paint(h, 'brick');
const SHEET = paint('#5f5c57', 'copper'), FELT = paint('#5f6163', 'roofing'), RIM = flat('#3b3b3a'), IRON = flat('#25282a'), BLACK = flat('#2a2928'), LIGHT = paint('#c3ccd0', 'smooth');
const V = ([x, z], y) => [x, y, z], N3 = (n) => [n[0], 0, n[1]], round = (ring) => ring.map((a, i) => edge(a, ring[(i + 1) % ring.length]));
const local = (O, ring) => ring.map(([x, z]) => [x - O[0], z - O[1]]);

/* ---------- the three new houses ---------- */
const O = [-713, 655];
// Every ring runs with the house on its left. First wall of each: Järntorgsgatan, from the canal southwards.
const CANAL = local(O, [[-710.4, 624.8], [-716.9, 643.2], [-705.3, 647.3], [-704.8, 646], [-700.2, 647.7], [-693.3, 643.9], [-701.6, 627.9]]);
const MIDDLE = local(O, [[-716.9, 643.2], [-723.6, 662.1], [-712.4, 666.1], [-705.3, 647.3]]);
const SOUTH = local(O, [[-723.6, 662.1], [-730.9, 682.7], [-712.6, 688.9], [-707.8, 676.2], [-715.1, 673.4], [-712.4, 666.1]]);
// Towards Brogatan the corner house is a floor lower, as deep as this strip.
const STRIP = local(O, [[-701.6, 627.9], [-703.2, 630.8], [-695.9, 645.3], [-693.3, 643.9]]);

const W = round(CANAL)[0];
const AXES = { canal: [1.9, 5, 8.2, 11.3, 14.5, 17.6], corner: [1.75, 4.55, 7.4], middle: [1.8, 5, 8.4, 11.7, 15, 18.3], south: [1.9, 5.4, 9.1, 12.9, 16.5, 20] };

// The warehouse: t along Brogatan from the south end, d into the block.
const A = [-684.4, 659.5], ALONG = [-0.4955, -0.8686], IN = [-0.8686, 0.4955], WIDE = 17.96;
const spot = (t, d) => [ALONG[0] * t + IN[0] * d, ALONG[1] * t + IN[1] * d];

export default [
  { name: 'Järntorgsgatan 2 to 6', at: [-712.1, 656.9], origin: O, heading: 0, sea: SEA, door: at(W, 8.2), build: newHouses, fine: true, shops: [counter(W, [1.9, 5, 11.3, 14.5, 17.6], 8.2, 3.9, 18.8)] },
  { name: 'Brogatan 2, the warehouse', at: [-694, 656.5], origin: A, heading: 0, door: spot(9, 0), build: warehouse, fine: true },
];

/** Thin panel seen from both sides, from distance t0, d0 to t1, d1 before the wall. In `fine`: a window would cut it out of the facade as if it were wall. */
function panel(f, e, [t0, d0], [t1, d1], y0, y1, hex) {
  const a = off(at(e, t0), e.n, d0), b = off(at(e, t1), e.n, d1), n = edge(a, b).n;
  for (const s of [1, -1]) f.fine.quad(hex, V(a, y0), V(b, y0), V(b, y1), V(a, y1), [n[0] * s, 0, n[1] * s]);
}
/** Shallow balcony with closed sides: sheet or glass. */
function box(f, e, t, y, w, d, hex, slab) {
  f.block(...at(e, t), ...e.n, w, y - 0.16, y, d, slab);
  panel(f, e, [t - w / 2, d], [t + w / 2, d], y, y + 1.05, hex); for (const s of [-w / 2, w / 2]) panel(f, e, [t + s, 0], [t + s, d], y, y + 1.05, hex);
}
/** Railing along the line a to b: posts and two bars, or panes. */
function railing(f, a, b, y, glass) {
  const e = edge(a, b), n = Math.max(1, Math.round(e.len / (glass ? 1.4 : 0.32)));
  if (glass) panel(f, e, [0, 0], [e.len, 0], y, y + 0.95, glass);
  else { panel(f, e, [0, 0], [e.len, 0], y + 0.93, y + 0.98, IRON); panel(f, e, [0, 0], [e.len, 0], y + 0.1, y + 0.13, IRON); for (let i = 0; i <= n; i++) panel(f, e, [(e.len * i) / n - 0.012, 0], [(e.len * i) / n + 0.012, 0], y, y + 0.95, IRON); }
}
/** Walls round a ring in steps [y, colour above it], up to `top`. */
const courses = (f, ring, steps, top) => steps.forEach(([y, hex], i) => f.walls(ring, y, steps[i + 1]?.[0] ?? top, hex));

/** The set-back floor: sheet walls that may lean in, a felt roof with its hatch and roof lights at `lights`. */
function penthouse(p, f, base, top, y0, y1, lights) {
  f.slope(base, top, y0, y1, SHEET); p.prism(p.grow(top, 0.1), y1 - 0.14, y1, RIM, FELT);
  for (const [x, z, w, h, hex] of lights) p.box(w, h, w, hex, x - O[0], y1 + h / 2, z - O[1]);
}
/** A window or terrace door of the set-back floor. */
const up = (F, t, y, w, h) => F.window(t, y, w, h, { frame: RIM, bar: RIM, fw: 0.07, out: 0.05, bars: [w > 2 ? 2 : 1, 0], depth: 0.1, lit: 0.45 });

function newHouses(p, f, drop) {
  corner(p, f, drop); plaster(p, f, drop); bricks(p, f, drop);
}

/* ---------- A: pale stone, on the corner by the bridge ---------- */
function corner(p, f, drop) {
  const STONE = flat('#cbbba8'), TONES = ['#d6c9b9', '#c0ae98', '#c7b6a2', '#d0c1af', '#b9a68f'].map(flat), JOINT = flat('#a89884'), E = round(CANAL), [street, , yardA, yardB, , brogatan, slant] = E;
  const HIGH = 18.8, LOW = 15.3, FLOOR = [5.15, 8.35, 11.55, 14.75], glass = { frame: BLACK, bar: BLACK, fw: 0.06, out: 0.01, bars: [1, 0], depth: 0.26, lit: 0.35 };
  f.walls(CANAL, -drop, LOW, STONE);
  const main = [...CANAL.slice(0, 4), CANAL[4], STRIP[2], STRIP[1], CANAL[6]]; // the house above the lower part
  round(main).forEach((e, i) => f.quad(i === 5 ? SHEET : STONE, V(e.a, LOW), V(e.b, LOW), V(e.b, HIGH - 0.05), V(e.a, HIGH - 0.05), N3(e.n)));

  for (const [e, axes, doors, top] of [[street, AXES.canal, [1, 4], HIGH], [slant, AXES.corner, [1], HIGH], [brogatan, [2, 5.5, 9, 12.5, 16], [], LOW]]) {
    const F = front(f, e), wide = e === slant ? 1.35 : 1.15, long = e === brogatan;
    // Street level: tall openings under the axes; the doors into the house on Järntorgsgatan and Brogatan.
    axes.forEach((t, i) => {
      if (i === 2 && e !== slant) { door(p, F, t, 1.5, 3.4, { glass: BLACK, bar: BLACK, frame: BLACK, fw: 0.08 }); return; }
      const w = long ? 1.15 : 1.9, y = low(p, e, t, long ? 1.7 : 0.45); F.window(t, y, w, 3.9 - y, { ...glass, bars: [1, 0], lit: long ? 0.35 : 0.85, depth: 0.2 });
    });
    for (const [k, y] of FLOOR.entries()) if (y + 2.7 < top) for (const [i, t] of axes.entries()) {
      if (!doors.includes(i)) { F.window(t, y + 0.65, long ? 1 : wide, 2.05, glass); continue; }
      F.window(t, y + 0.06, wide + 0.1, 2.64, glass);
      if (k) balcony(f, ...at(e, t), e.n, y + 0.04, wide / 2 + 0.4, 0.42, BLACK, IRON, BLACK, false); else panel(f, e, [t - wide / 2, 0.03], [t + wide / 2, 0.03], y + 0.1, y + 1, BLACK);
    }
    // Large smooth slabs: courses half a metre high, single ones lighter or browner, a fine joint under each.
    const H = 0.53, first = 0.7;
    for (let r = 0; first + (r + 1) * H < top - 0.25; r++) {
      const y = first + r * H; F.lines([y], 0.016, JOINT, 0, e.len, 0.014);
      for (let t = -hash01(r * 7 + axes.length), i = 0; t < e.len; i++) { const w = 0.8 + hash01(r * 31 + i * 5 + axes.length) * 1.1, a = Math.max(0, t), b = Math.min(e.len, t + w); if (hash01(r * 53 + i * 17 + axes.length * 3) > 0.45 && b - a > 0.2) F.lines([y], H, TONES[(r * 3 + i * 7) % 5], a, b, 0.008); t += w; }
    }
    // Mouldings under the first floor's windows and under the top floor's, broken by the tall doors, and the eaves.
    const cuts = doors.map((i) => [axes[i] - wide / 2 - 0.3, axes[i] + wide / 2 + 0.3]);
    for (const y of [FLOOR[0] + 0.35, FLOOR[3] + 0.42]) { if (y > top - 1) continue; let s = 0; for (const [a, b] of [...cuts, [e.len, 0]]) { F.block((s + a) / 2, a - s, y, y + 0.13, 0.12, STONE); F.block((s + a) / 2, a - s, y - 0.1, y, 0.06, STONE); s = b; } }
    ledge(f, e, top - 0.24, top - 0.06, 0.12, STONE); ledge(f, e, top - 0.06, top + 0.08, 0.26, RIM);
  }
  front(f, street).drain(6.6, 0.4, HIGH - 0.9, BLACK, 0.03);
  back(f, E, [2, 3], [5.8, 9, 12.2, 15.4], { frame: BLACK });

  p.prism(main, HIGH - 0.05, HIGH, STONE, FELT); p.prism(STRIP, LOW - 0.05, LOW, STONE, FELT);
  const base = local(O, [[-710, 627.6], [-715.6, 643.7], [-705.3, 647.3], [-704.8, 646], [-700.2, 647.7], [-696.1, 645.4], [-703.7, 630]]), top = base.map((q) => [...q]);
  top[5] = [-697.5 - O[0], 646.2 - O[1]]; top[6] = [-705.2 - O[0], 629.4 - O[1]];
  penthouse(p, f, base, top, HIGH, 22.4, [[-707.6, 636.6, 1.1, 0.3, LIGHT], [-706.4, 636.1, 1.1, 0.3, LIGHT], [-702.7, 635.6, 0.7, 0.4, RIM], [-704.2, 631.4, 0.6, 0.5, RIM], [-707.6, 630.6, 0.55, 1.5, IRON]]);
  const T = round(top), G = front(f, T[0]), C = front(f, edge(base[6], base[0])); // the corner's glass door to the terrace stands in the upright part of its wall
  for (const t of [1.7, 4.4, 7.1, 9.8, 12.5, 15.1]) up(G, t, HIGH + 0.05, 1.1, 2.4); up(C, 3.6, HIGH + 0.05, 3.4, 2.35);
  const E2 = edge(STRIP[1], STRIP[2]); for (const t of [2, 5.2, 8.4, 11.6, 14.4]) up(front(f, edge(E2.b, E2.a)), t, LOW + 0.1, 1.2, 2.3);
  const r = local(O, [[-701.9, 628.4], [-710.1, 625.4], [-716.6, 643.2]]); railing(f, r[0], r[1], HIGH, null); railing(f, r[1], r[2], HIGH, null); railing(f, ...local(O, [[-693.8, 644], [-701.8, 628.5]]), LOW, null);
}

/* ---------- B: off-white plaster with boxes of sheet ---------- */
function plaster(p, f, drop) {
  const WALL = paint('#e0d9ce', 'ochre'), LINE = flat('#bcb0a4'), GREY = flat('#8b8c8c'), BOX = paint('#50514c', 'smooth'), E = round(MIDDLE), [street, , yard] = E, TOP = 20.5, FLOOR = [3.8, 6.85, 9.9, 12.95, 16];
  const o = { frame: GREY, bar: GREY, fw: 0.08, out: 0.01, bars: [1, 0], depth: 0.2, lit: 0.4 }, F = front(f, street);
  f.walls(MIDDLE, -drop, TOP, WALL); ledge(f, street, -drop, 1.35, 0.05, flat('#a79d92'));
  AXES.middle.forEach((t, i) => {
    if (i === 3) door(p, F, t, 1.6, 3.2, { glass: BLACK, bar: BLACK, frame: GREY, fw: 0.08 }); else { const y = low(p, street, t, 1.4); F.window(t, y, 1.4, 3.25 - y, o); }
    for (const [k, y] of FLOOR.entries()) {
      if (i === 1 || i === 4) { F.window(t, y + 0.06, 1.45, 2.5, o); if (k) box(f, street, t + 0.2, y + 0.04, 1.95, 0.5, BOX, BOX); else panel(f, street, [t - 0.7, 0.03], [t + 0.7, 0.03], y + 0.1, y + 1.05, BOX); continue; }
      F.window(t, y + 0.68, 1.15, 1.9, o); F.block(t, 1.35, y + 0.54, y + 0.6, 0.07, GREY);
      // The shallow sunk frame round the window.
      F.block(t, 1.95, y + 2.92, y + 2.945, 0.012, LINE); for (const s of [-0.97, 0.97]) F.block(t + s, 0.025, y + 0.3, y + 2.945, 0.012, LINE);
    }
  });
  ledge(f, street, TOP - 0.05, TOP + 0.08, 0.12, RIM);
  // The yard: deep balconies in front of the flats, one above the other (the aerial photo shows their floors, not their rails).
  back(f, E, [2], FLOOR.map((y) => y + 0.5), { frame: GREY });
  for (const y of FLOOR) for (const t of [5, 13.6]) box(f, yard, t, y, 6.4, 1.9, BOX, flat('#b9b3a8'));

  p.prism(MIDDLE, TOP - 0.05, TOP, WALL, FELT);
  const ring = local(O, [[-715.5, 643.7], [-722.2, 662.6], [-712.4, 666.1], [-705.3, 647.3]]);
  penthouse(p, f, ring, ring, TOP, 23.9, [[-712.6, 650.2, 1.1, 0.3, LIGHT], [-711.4, 652, 1.1, 0.3, LIGHT], [-708.6, 649.6, 0.8, 0.5, RIM], [-712.9, 645.8, 1.2, 0.6, RIM]]);
  const G = front(f, edge(ring[0], ring[1])); for (const t of [2, 5.4, 8.8, 12.2, 15.6, 18.4]) up(G, t, TOP + 0.05, 1.1, 2.35);
  railing(f, ...local(O, [[-716.7, 643.3], [-723.4, 662.2]]), TOP, null);
}

/* ---------- C: yellow-brown brick over two floors of dark stone ---------- */
function bricks(p, f, drop) {
  const WALL = brick('#ab9c8b'), MIX = ['#8d7a69', '#c2ad94', '#a08a7a', '#b9a99a'].map(brick), DARK = flat('#786f68'), SEAM = flat('#5f5852'), PALE = flat('#aaa299'), LINE = flat('#7d6b5b'), PANE = paint('#aebbbb', 'smooth'), SLAB = flat('#8d9090'), E = round(SOUTH), [street, side, flank, , yard] = E;
  const TOP = 22.5, BASE = 6.2, FLOOR = [6.5, 9.45, 12.4, 15.35, 18.3], o = { frame: RIM, bar: flat('#77746f'), fw: 0.06, out: 0.01, bars: [1, 0], depth: 0.26, lit: 0.4 };
  courses(f, SOUTH, [[-drop, DARK], [BASE, WALL]], TOP);
  for (const [e, axes, tall] of [[street, AXES.south, [0, 3]], [side, [1.9, 5.8, 9.65, 13.5, 17.4], [2]]]) {
    const F = front(f, e);
    axes.forEach((t, i) => {
      const deep = tall.includes(i);
      if (i === 2) door(p, F, t, 1.5, 2.95, { glass: BLACK, bar: BLACK, frame: RIM, fw: 0.08 }); else { const y = low(p, e, t, 0.8); F.window(t, y, 1.6, 2.95 - y, { ...o, lit: 0.5 }); }
      F.window(t, deep ? 3.55 : 4.05, 1.3, deep ? 2.35 : 1.85, o); if (!deep) F.block(t, 1.42, 3.2, 3.9, 0.02, PALE);
      for (const [k, y] of FLOOR.entries()) {
        if (deep) { F.window(t, y + 0.06, 1.3, 2.44, o); if (k) box(f, e, t + 0.25, y + 0.04, 1.75, 0.5, PANE, SLAB); else F.block(t + 0.2, 1.6, y - 0.12, y, 0.4, SLAB); continue; }
        F.window(t, y + 0.55, 1.1, 1.95, o); if (k) panel(f, e, [t - 0.55, 0.03], [t + 0.55, 0.03], y + 0.57, y + 1.2, PANE);
      }
    });
    mixed(F, 420, BASE + 0.1, TOP - 0.2, MIX, 3 + axes.length);
    F.lines(FLOOR.slice(1).map((y) => y - 0.1), 0.05, LINE); F.lines([1.55, 3.15, 4.7], 0.02, SEAM);
    ledge(f, e, BASE - 0.12, BASE + 0.04, 0.08, DARK); ledge(f, e, TOP - 0.05, TOP + 0.08, 0.12, RIM);
  }
  front(f, street).drain(7.25, 0.3, TOP - 0.7, BLACK, 0.03);
  back(f, E, [2, 3, 4], FLOOR.slice(2).map((y) => y + 0.5), { frame: RIM }); back(f, [yard], [0], [3.9, 7], { frame: RIM });

  p.prism(SOUTH, TOP - 0.05, TOP, WALL, FELT);
  const ring = local(O, [[-722.1, 662.6], [-728.2, 679.9], [-711.5, 685.6], [-708, 676.3], [-715.1, 673.4], [-712.4, 666.1]]);
  penthouse(p, f, ring, ring, TOP, 25.4, [[-719.6, 668.9, 1.1, 0.3, LIGHT], [-718, 671.6, 1.1, 0.3, LIGHT], [-722, 669, 0.7, 0.4, RIM], [-721.8, 674.4, 0.7, 0.4, RIM], [-717, 677.2, 0.7, 0.5, RIM], [-710.9, 679.4, 1.9, 0.9, RIM]]);
  const G = front(f, edge(ring[0], ring[1])), D = front(f, edge(ring[1], ring[2])); for (const t of [1.8, 5, 8.3, 11.6, 15, 17.2]) up(G, t, TOP + 0.05, 1, 2.25); for (const t of [2.4, 6.2, 10, 14]) up(D, t, TOP + 0.05, 1.3, 2.25);
  const r = local(O, [[-723.4, 662.2], [-730.6, 682.5], [-712.7, 688.6], [-711.5, 685.6]]); for (let i = 0; i < 3; i++) railing(f, r[i], r[i + 1], TOP, PANE);
}

/* ---------- Brogatan 2, 1859 ---------- */
function warehouse(p, f, drop) {
  const WALL = brick('#a2978a'), SPOTS = ['#8f8670', '#b7a37c', '#b98f73', '#a3a096', '#756d60'].map(brick), MOULD = brick('#97876f'), STONE = paint('#a39d90', 'granite'), SASH = flat('#1f4a3d'), OAK = paint('#5c3022', 'wood'), GOLD = flat('#b8964e'), COPPER = paint('#a9cbb8', 'copper');
  const EAVE = 9.6, RIDGE = 12.4, DEEP = 11.7, AXES = [4.56, 6.78, 11.2, 13.45, 15.65], GATE = 9, WIDTH = 2.3;
  const plan = [spot(0, 0), spot(WIDE, 0), spot(WIDE, DEEP), spot(4.3, DEEP), spot(3.6, 14.2), spot(0, 14.2)], E = round(plan), [street, north, yard, bay, , party] = E, F = front(f, street);
  f.walls(plan, -drop, EAVE, WALL);

  const o = { frame: SASH, bar: SASH, fw: 0.05, out: 0.01, depth: 0.24, lit: 0.3 }, sill = (t, y, w) => { F.block(t, w + 0.3, y - 0.22, y - 0.06, 0.09, MOULD); };
  for (const [t, w] of [[1.96, 1.8], ...AXES.map((t) => [t, 1.08])]) {
    F.window(t, 2.25, w, 1.85, { ...o, bars: [w > 1.5 ? 2 : 1, 2], arch: 0.17, crown: FLAT }); sill(t, 2.25, w);
    F.window(t, 0.72, w, 0.72, { ...o, bars: [w > 1.5 ? 2 : 1, 0], lit: 0.15 });
  }
  for (const t of [2.28, ...AXES.slice(0, 2), GATE, ...AXES.slice(2)]) { F.window(t, 6, 1.08, 1.85, { ...o, bars: [1, 2], arch: 0.17, crown: FLAT }); sill(t, 6, 1.08); F.window(t, 8.55, 0.42, 0.5, { ...o, bars: [0, 0], lit: 0.2 }); }

  // The gate: four narrow leaves with tall panes, a beam with six-sided blocks and the number, a window under the wide flat arch.
  const y0 = Math.max(...[-1, 0, 1].map((u) => p.ground(...off(at(street, GATE + u), street.n, 0.5)))) + 0.03, PROUD = 0.03, L = WIDTH / 4;
  F.window(GATE, 3.02, WIDTH, 1.6, { frame: OAK, bar: OAK, fw: 0.06, out: 0.01, bars: [1, 0], thick: 0.06, arch: 0.5, crown: FLAT, depth: 0.05, lit: 0.6 });
  F.block(GATE, WIDTH + 0.12, y0, 3, PROUD, OAK); F.keep(GATE - 1.3, GATE + 1.3, -9, 4.8);
  for (let i = 0; i < 4; i++) {
    const t = GATE - WIDTH / 2 + (i + 0.5) * L; F.block(t, L - 0.03, y0 + 0.05, 2.5, PROUD + 0.03, OAK);
    F.block(t, L - 0.2, y0 + 1.02, 2.36, PROUD + 0.045, paint('#36454f', 'paneLit')); F.block(t, L - 0.2, y0 + 0.36, y0 + 0.84, PROUD + 0.055, OAK); F.block(t, L - 0.05, y0 + 0.05, y0 + 0.24, PROUD + 0.045, GOLD);
  }
  for (let i = -4; i <= 4; i++) if (i) hexagon(f.fine, street, GATE + i * 0.25, 2.76, 0.105, PROUD + 0.05, flat('#5d2f21'));
  for (const [u, v, w, h] of [[0, 0.13, 0.15, 0.035], [0.06, 0.07, 0.035, 0.12], [0, 0, 0.15, 0.035], [-0.06, -0.065, 0.035, 0.12], [0, -0.13, 0.15, 0.035]]) F.block(GATE + u, w, 2.76 + v - h / 2, 2.76 + v + h / 2, PROUD + 0.05, GOLD); // the 2
  F.block(GATE - 0.08, 0.06, y0 + 0.9, y0 + 1.6, PROUD + 0.09, GOLD);

  // Mixed bricks, then the slanting row over the cellar and the toothed moulding between the floors.
  mixed(F, 200, 1.9, 4.9, SPOTS, 5); mixed(F, 260, 5.5, 9.2, SPOTS, 1); mixed(F, 50, 0.65, 1.5, SPOTS, 9);
  for (const [a, b] of [[0, GATE - 1.28], [GATE + 1.28, WIDE]]) { F.block((a + b) / 2, b - a, 1.62, 1.8, 0.07, MOULD); F.block((a + b) / 2, b - a, 1.54, 1.62, 0.035, MOULD); }
  ledge(f, street, 5.28, 5.42, 0.14, MOULD); corbels(f, street, 5.28, MOULD, { pitch: 0.24, w: 0.1, h: 0.2, d: 0.11 }); ledge(f, street, 4.98, 5.08, 0.05, MOULD);
  corbels(f, street, EAVE - 0.26, MOULD, { pitch: 0.36, w: 0.16, h: 0.22, d: 0.13 }); ledge(f, street, EAVE - 0.26, EAVE - 0.12, 0.2, MOULD);
  steppedBase(p, f, [edge(at(street, 0), at(street, GATE - 1.2)), edge(at(street, GATE + 1.2), at(street, WIDE))], drop, STONE, { out: 0.1, above: 0.5, step: 0.1, seg: 3, least: 0.5 });
  for (const t of [0.3, WIDE - 0.3]) F.drain(t, -drop, EAVE - 0.26, COPPER, 0.14);

  // Yard: plain rows, and the half-round stair tower under its little dome.
  const Y = front(f, yard); for (const t of [1.2, 3.1, 9.2, 11.8]) for (const y of [2.3, 6]) Y.window(t, y, 1.05, 1.65, { ...o, depth: 0.12 });
  back(f, E, [3], [2.3, 6], { frame: SASH, bar: SASH });
  const c = spot(12, DEEP), arc = Array.from({ length: 9 }, (_, i) => { const a = (i / 8) * Math.PI; return spot(12 + Math.cos(a) * 1.8, DEEP + Math.sin(a) * 1.8); });
  arc.slice(1).forEach((q, i) => { const e = edge(arc[i], q), s = Math.sign(e.n[0] * IN[0] + e.n[1] * IN[1]) || 1; f.quad(WALL, V(e.a, -drop), V(e.b, -drop), V(e.b, 10.2), V(e.a, 10.2), [e.n[0] * s, 0, e.n[1] * s]); f.tri(COPPER, V(e.a, 10.2), V(e.b, 10.2), V(c, 11.4), [e.n[0] * s, 1, e.n[1] * s]); });
  const [l, k] = [arc.at(-1), arc[0]]; f.quad(WALL, V(l, EAVE - 0.1), V(k, EAVE - 0.1), V(k, 10.2), V(l, 10.2), N3(street.n)); f.tri(COPPER, V(l, 10.2), V(k, 10.2), V(c, 11.4), N3(street.n)); // its back, over the roof

  // Roof: green sheet, seven roof lights towards the street; the wing in the yard leans on the neighbour's wall.
  const P = (t, d, y) => V(spot(t, d), y), m = DEEP / 2, UP = [0, 1, 0], over = 0.3, sink = (over * (RIDGE - EAVE)) / m;
  f.quad(COPPER, P(0, -over, EAVE - sink + 0.05), P(WIDE, -over, EAVE - sink + 0.05), P(WIDE, m, RIDGE), P(0, m, RIDGE), UP); f.quad(COPPER, P(4.3, DEEP + 0.2, EAVE), P(WIDE, DEEP + 0.2, EAVE), P(WIDE, m, RIDGE), P(4.3, m, RIDGE), UP);
  f.quad(COPPER, P(0, m, RIDGE), P(4.3, m, RIDGE), P(4.3, DEEP, EAVE), P(0, DEEP, RIDGE), UP); f.tri(COPPER, P(4.3, DEEP, EAVE), P(0, 14.4, RIDGE), P(0, DEEP, RIDGE), UP); f.tri(COPPER, P(4.3, DEEP, EAVE), P(3.7, 14.4, EAVE), P(0, 14.4, RIDGE), UP);
  f.quad(RIM, P(0, -over, EAVE - sink - 0.1), P(WIDE, -over, EAVE - sink - 0.1), P(WIDE, -over, EAVE - sink + 0.05), P(0, -over, EAVE - sink + 0.05), N3(street.n)); f.quad(RIM, P(0, -over, EAVE - sink - 0.1), P(WIDE, -over, EAVE - sink - 0.1), P(WIDE, 0, EAVE - 0.05), P(0, 0, EAVE - 0.05), [0, -1, 0]);
  f.quad(WALL, P(WIDE, 0, EAVE), P(WIDE, DEEP, EAVE), P(WIDE, DEEP, EAVE + 0.09), P(WIDE, 0, EAVE + 0.045), N3(north.n)); f.tri(WALL, P(WIDE, 0, EAVE + 0.045), P(WIDE, DEEP, EAVE + 0.09), P(WIDE, m, RIDGE), N3(north.n)); f.tri(WALL, P(0, 0, EAVE), P(0, m, EAVE), P(0, m, RIDGE), N3(party.n)); f.quad(WALL, P(0, m, EAVE), P(0, 14.2, EAVE), P(0, 14.2, RIDGE), P(0, m, RIDGE), N3(party.n)); f.tri(WALL, P(3.6, 14.2, EAVE), P(0, 14.2, EAVE), P(0, 14.2, RIDGE), N3(E[4].n));
  for (const t of [2.28, ...AXES.slice(0, 2), GATE, ...AXES.slice(2)]) { const q = (u, d, h) => P(t + u, d, EAVE + (d * (RIDGE - EAVE)) / m + h); for (const [w, a, b, h, hex] of [[0.48, 1.7, 3.2, 0.08, RIM], [0.38, 1.8, 3.1, 0.1, LIGHT]]) f.quad(hex, q(-w, a, h), q(w, a, h), q(w, b, h), q(-w, b, h), UP); }
}
/** Head of a flat arch, for `crown`: part of a circle, with corners. */
const FLAT = (u) => 1 - u * u;
/** Single bricks of other colours, scattered over a wall between the heights y0 and y1. */
function mixed(F, n, y0, y1, tones, seed) {
  for (let i = 0; i < n; i++) { const t = hash01(i * 3 + seed) * F.e.len, y = y0 + hash01(i * 7 + seed) * (y1 - y0), w = 0.14 + hash01(i * 11 + seed) * 0.2; F.lines([y], 0.065, tones[i % tones.length], t, Math.min(F.e.len, t + w), 0.007); }
}
/** Raised six-sided block on a wall. */
function hexagon(f, e, t, y, r, d, hex) {
  const q = Array.from({ length: 6 }, (_, i) => { const a = (i / 6) * Math.PI * 2 + Math.PI / 6, [x, z] = off(at(e, t + Math.cos(a) * r), e.n, d); return [x, y + Math.sin(a) * r, z]; });
  for (let i = 1; i < 5; i++) f.tri(hex, q[0], q[i], q[i + 1], N3(e.n));
}
