// Skansen Lejonet on its hill and Stadsbiblioteket; Annedalskyrkan is in annedal.js.
// Plans follow the map outlines. Heights, colours, windows and roof shapes are interpretations.
import { C, paint } from '../../core/landmark-kit.js';
import { edges, rect, lid, wall, curtain, posts } from './facade.js';
import { slidingDoors } from './glass-doors.js';
import { annedal } from './annedal.js';

const metal = (hex) => paint(hex, 'copper'), brick = (hex) => paint(hex, 'brick');
const VERDIGRIS = metal('#86b3a0'), FELT = paint('#6f7272', 0), DARK = paint('#3b4043', 0), ALU = paint('#c3c9cb', 0), DOOR = paint('#4a3324', 'wood');
const LION_STONE = paint('#918b80', 'granite'), LION_DARK = paint('#6f6a61', 'granite');
const YELLOW = brick('#c2a877'), YELLOW_DARK = brick('#9d855b'), WHITE = paint('#e4e3dd', 'ochre');
const CLEAR = paint('#40565a', 'pane'), CLEAR_LIT = paint('#4c6466', 'paneRoom');

export default [
  { name: 'Skansen Lejonet', at: [1348, -789], origin: [1348, -789], heading: 0, door: [2.6, 11], build: lionRedoubt },
  { name: 'Stadsbiblioteket', at: [755, 1035], origin: [760.8, 1031.7], heading: 38.4, door: [24, 13], build: library },
  { name: 'Annedalskyrkan', at: [-759.7, 2231.1], origin: [-759.7, 2231.1], heading: 89.3, door: [-22.4, -0.5], hall: true, solids: [[[-23.6, -18], [-20.2, -18], [-20.2, -14.6], [-23.6, -14.6]]], build: annedal },
];

/** Skansen Lejonet, 1680s: a squat granite redoubt with four sharp points, a round upper storey, and a gilded lion on the roof. */
function lionRedoubt(p, f, drop) {
  const foot = [[11, -2.6], [15.7, 9.1], [2.6, 11], [-11.4, 16.6], [-9.7, 2.1], [-16, -11.9], [-2.2, -10.7], [10.6, -17.3]], top = foot.map(([x, z]) => [x * 0.95, z * 0.95]), WALL = 9.2;
  edges(foot).forEach((e, i) => {
    const j = (i + 1) % 8, k = edges(top)[i];
    f.quad(LION_STONE, [e.a[0], -drop, e.a[1]], [e.b[0], -drop, e.b[1]], [top[j][0], WALL, top[j][1]], [top[i][0], WALL, top[i][1]], [e.n[0], 0, e.n[1]]);
    for (const t of [0.32, 0.7]) { // deep gun ports
      const s = 4.6 / WALL, L = (q) => e.a[q] + (e.b[q] - e.a[q]) * t + (k.a[q] + (k.b[q] - k.a[q]) * t - e.a[q] - (e.b[q] - e.a[q]) * t) * s;
      f.window(L(0), L(1), ...e.n, 4.4, 1, 1.2, { frame: LION_DARK, fw: 0.28, out: 0.16, bars: [0, 0], glass: C.dark, proud: 0.05 });
    }
  });
  f.band(top, WALL - 1.5, WALL - 1.1, 0.22, LION_DARK); f.band(top, WALL, WALL + 1, 0.12, LION_STONE); f.band(top, WALL + 1, WALL + 1.25, 0.25, LION_DARK);
  lid(f, top, [0, 0], WALL + 0.3, FELT); f.walls(top.map(([x, z]) => [x * 0.95, z * 0.95]), WALL + 0.3, WALL + 1.2, LION_STONE, true);
  // Round upper storey under a wide cone of copper, with a lantern.
  const drum = Array.from({ length: 16 }, (_, i) => { const a = ((i + 0.5) / 16) * Math.PI * 2; return [Math.cos(a) * 8.2, Math.sin(a) * 8.2]; });
  f.walls(drum, WALL, 13, LION_STONE); f.band(drum, 12.6, 13, 0.3, LION_DARK);
  edges(drum).forEach((e, i) => i % 2 === 0 && f.row(e, 1, WALL + 1.5, 0.9, 1.3, { frame: LION_DARK, fw: 0.2, bars: [1, 1], lit: 0.5 }));
  p.cyl(2.2, 9.1, 4.6, 16, VERDIGRIS, 0, 15.3, 0); p.cyl(1.7, 1.7, 2.2, 8, LION_STONE, 0, 18.5, 0); p.cyl(0.7, 2.3, 1.9, 8, VERDIGRIS, 0, 20.5, 0); p.cyl(0.75, 0.75, 0.4, 8, C.gold, 0, 21.6, 0);
  // The lion, facing the town (south-west), one paw on a raised sword.
  const c = Math.SQRT1_2, L = (u, y, v = 0) => [(-u - v) * c, 21.8 + y, (u - v) * c], G = C.gold;
  p.limb(L(-0.75, 1.15), L(0.6, 1.4), 0.36, 0.42, G); p.ball(0.52, G, ...L(0.75, 1.75)); p.ball(0.33, G, ...L(1.05, 2.05)); p.limb(L(1.1, 1.98), L(1.45, 1.9), 0.2, 0.14, G);
  for (const v of [-0.22, 0.22]) p.limb(L(-0.75, 1.1, v), L(-0.85, 0, v), 0.2, 0.12, G);
  p.limb(L(0.65, 1.2, 0.22), L(0.75, 0, 0.22), 0.18, 0.11, G); p.limb(L(0.7, 1.3, -0.25), L(1.25, 1.5, -0.3), 0.17, 0.1, G); p.limb(L(1.3, 1.2, -0.3), L(1.3, 3.2, -0.3), 0.07, 0.03, G, 5);
  p.limb(L(-1.05, 1.25), L(-1.65, 1.7), 0.07, 0.07, G, 6); p.limb(L(-1.65, 1.7), L(-1.5, 2.4), 0.07, 0.06, G, 6); p.ball(0.15, G, ...L(-1.5, 2.45));
  // Gate in one of the hollow sides.
  const e = edges(foot)[1], q = [(e.a[0] * 0.18 + e.b[0] * 0.82), (e.a[1] * 0.18 + e.b[1] * 0.82)];
  f.window(...q, ...e.n, 0, 1.8, 2.7, { arch: true, planks: true, frame: LION_DARK, fw: 0.45, out: 0.3, glass: DOOR, bars: [1, 0] });
}

/** Stadsbiblioteket, 1967 and 2014: long bands of windows in Götaplatsen's yellow brick, and a tall glazed hall towards Avenyn. */
function library(p, f, drop) {
  const body = [[-24.4, -30.1], [14.4, -26.9], [14, -0.8], [14, 30], [-23.2, 29.7]], hall = rect(13.6, 24.2, -0.4, 26.2), EAVE = 15.4;
  f.band(body, -drop, 0.5, 0.1, C.granite); lid(f, body, [-5, 0], EAVE, FELT);
  for (const e of edges(body)) {
    const street = e.n[0] > 0.7 && e.a[1] > -2;
    curtain(f, e, 0.5, 4.3, 3.8, 2.4, [CLEAR, CLEAR_LIT], DARK, { lit: 0.9, solid: 0 }); f.grid(e, 0.5, 4.3, 2.4, 1, DARK, 0.1); wall(f, e, 4.3, 5.4, YELLOW);
    if (street) { wall(f, e, 5.4, EAVE, YELLOW); continue; }
    for (const y of [5.4, 8.8, 12.2]) { wall(f, e, y, y + 1, YELLOW); curtain(f, e, y + 1, y + 2.9, 1.9, 2.4, [CLEAR, CLEAR_LIT], DARK, { lit: 0.7, solid: 0 }); wall(f, e, y + 2.9, Math.min(EAVE, y + 3.4), YELLOW); f.grid(e, y + 1, y + 2.9, 2.4, 1, DARK, 0.1); }
    posts(f, e, 5.4, EAVE, 4.8, 0.7, 0.18, YELLOW);
  }
  f.band(body, 4.9, 5.4, 0.35, YELLOW_DARK); f.band(body, EAVE - 0.4, EAVE + 0.7, 0.3, WHITE);
  // Glazed hall: thin white fins the whole height, floors showing behind the glass, a deep flat roof.
  const T = 17.2; f.band(hall, -drop, 0.3, 0.1, C.granite);
  for (const e of edges(hall)) { if (e.n[0] < -0.5) { wall(f, e, EAVE, T, WHITE); continue; } curtain(f, e, 0.3, T - 0.8, 4, 1.75, [CLEAR, CLEAR_LIT], WHITE, { lit: 0.95, solid: 0.09 }); posts(f, e, 4.2, T - 0.8, 1.75, 0.12, 0.45, WHITE); wall(f, e, T - 0.8, T, WHITE); }
  f.band(hall, T - 0.5, T + 0.4, 1.3, WHITE); f.quad(FELT, ...hall.map(([x, z]) => [x, T + 0.1, z]), [0, 1, 0]);
  f.block(24.2, 13, 1, 0, 9, 3.4, 3.8, 2.4, WHITE); slidingDoors(f, p, 24.2, 13, 1, 0, { sets: 2, metal: DARK, canopy: 0, out: 0.35 });
  slidingDoors(f, p, 22.15, 26.2, 0, 1, { metal: DARK, canopy: 1.6, out: 0.35 }); // the open end towards the street; the long side faces a passage
  for (let x = -18; x < 10; x += 7) for (let z = -20; z < 24; z += 11) { const r = rect(x, x + 3.4, z, z + 6); f.walls(r, EAVE, EAVE + 1, ALU); f.quad(CLEAR_LIT, ...r.map(([a, b]) => [a, EAVE + 1, b]), [0, 1, 0]); }
  p.box(12, 2.6, 8, ALU, -8, EAVE + 1.3, 26 - 5); // plant room
}
