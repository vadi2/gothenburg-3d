// The two floating docks of the shipyard on Ringön, the last ones in Gothenburg: a small one, bought in Holland in 1969, and a large one of
// 1977. The map has them as houses (ships.js takes them out). Places from OpenStreetMap, shapes and colours from the city's aerial photo of 2025 and the photos in
// "Hamn- och industrimiljöer i Göteborg: Ringön" (2020). How high the side walls are is judged from those photos, with a ship between them.
// On the wall of the large one rides a tower crane (ringon-cranes.js); a red and a yellow gangway cross from wall to wall.
// Local frame: u along the dock towards the yard, v across, y up from the water.

import { dockCrane } from './ringon-cranes.js';

const RUST = ['#6b4f42', '#735546', '#5f473c', '#7b5b49', '#65503f'], EDGE = '#4d3c34', DECK = '#77706a', APRON = '#8a7361', RAIL = '#c79a2e', BLOCK = '#6a5138', TYRE = '#26272a';
const RED = '#7c3b33', HULL = '#2f5577', GREEN = '#3f7459', WHITE = '#dcdcd4', MAST = '#c9a24a', PANE = { hex: '#3f5a68', g: 1, lit: 0 };

const dock = (spec) => ({ s }) => floatingDock(s, spec);
export const smallDock = dock({ e: 571.2, n: 1333.4, to: [-10.3, 62.2], half: 32, beam: 9, high: 8.2, apron: 5.5, ship: 1 });
export const largeDock = dock({ e: 594.9, n: 1343.2, to: [-15, 81], half: 41, beam: 10.7, high: 9.4, apron: 6, point: 1 });

function floatingDock(s, { e, n, to, half, beam, high, apron, ship, point }) {
  s.at(e, n, Math.atan2(to[1], to[0]));
  s.finish([...RUST, EDGE, DECK, APRON], 0.8); s.finish([RAIL, RED, HULL, GREEN, WHITE], 0.55);
  const floor = 0.9, thick = 2.7, top = floor + high, narrow = point ? 0.62 : 1;
  // The pontoon, with a landing at the river end and, on the large one, pointed ends.
  s.box(-half, half, -beam, beam, -1.5, floor, RUST[2], DECK);
  s.prism([[-half - apron, -beam * narrow], [-half, -beam], [-half, beam], [-half - apron, beam * narrow]], -1.5, floor - 0.15, RUST[1], APRON);
  if (point) s.prism([[half, -beam], [half + apron, -beam * 0.5], [half + apron, beam * 0.5], [half, beam]], -1.5, floor, RUST[1], DECK);
  for (const d of [-1, 1]) {
    const v0 = d * (beam - thick), v1 = d * beam, lo = Math.min(v0, v1), hi = Math.max(v0, v1);
    // Side walls: plates of different age, a seam at each, a walk with yellow railings on top.
    const plates = Math.round((2 * half) / 5.5), step = (2 * half) / plates;
    for (let i = 0; i < plates; i++) s.box(-half + i * step, -half + (i + 1) * step, lo, hi, floor, top, RUST[(i * 7 + (d > 0 ? 3 : 0)) % 5], EDGE);
    for (let i = 1; i < plates; i++) for (const [v, o] of [[lo, -0.08], [hi, 0.08]]) s.beam([-half + i * step, v + o, floor], [-half + i * step, v + o, top], 0.07, 0.07, EDGE, 4);
    s.box(-half, half, lo - 0.18, hi + 0.18, top - 0.3, top, EDGE);
    s.railing([[-half, lo], [half, lo], [half, hi], [-half, hi]], top, 1.1, RAIL, 2.6);
    for (let u = -half + 4; u < half; u += 9) s.box(u - 0.45, u + 0.45, d * (beam + 0.02) - 0.16, d * (beam + 0.02) + 0.16, 0.5, 1.5, TYRE);
    // A ladder on the inside, and a hut for the winch on the wall.
    const x = d * half * 0.45, v = v0 - d * 0.12;
    for (const w of [-0.25, 0.25]) s.beam([x + w, v, floor], [x + w, v, top], 0.035, 0.035, RAIL, 4);
    for (let y = floor + 0.4; y < top; y += 0.4) s.beam([x - 0.25, v, y], [x + 0.25, v, y], 0.02, 0.02, RAIL, 4);
    s.box(-x - 1.6, -x + 1.6, lo + 0.5, hi - 0.5, top, top + 2.2, d > 0 ? WHITE : RAIL, EDGE);
  }
  for (let u = -half + 6; u < half - 5; u += 2.4) s.box(u - 0.4, u + 0.4, -0.7, 0.7, floor, floor + 0.9, BLOCK); // blocks for the keel
  gangway(s, ship ? 5.3 : 37.5, beam - thick, top, ship ? RED : RAIL);
  if (point) { dockCrane(s, top); s.at(e, n, Math.atan2(to[1], to[0])); }
  if (ship) tug(s, -half * 0.42, floor + 0.9);
}

/** Open framework across the dock at `u`, from wall to wall, with a plank to walk on. */
function gangway(s, u, reach, y, k) {
  const r = reach + 1.2, n = 9, at = (i) => -r + (2 * r * i) / n;
  s.box(u - 0.4, u + 0.4, -r, r, y + 0.1, y + 0.18, k, DECK);
  for (const d of [-0.42, 0.42]) {
    for (const q of [0.12, 1.15]) s.beam([u + d, -r, y + q], [u + d, r, y + q], 0.06, 0.06, k, 4);
    for (let i = 0; i <= n; i++) { s.beam([u + d, at(i), y + 0.12], [u + d, at(i), y + 1.15], 0.04, 0.04, k, 4); if (i < n) s.beam([u + d, at(i), y + (i % 2 ? 1.15 : 0.12)], [u + d, at(i + 1), y + (i % 2 ? 0.12 : 1.15)], 0.035, 0.035, k, 4); }
  }
}

/** A harbour tug on the blocks, bow to the river: `at` along the dock, its keel at height `y0`. */
function tug(s, at, y0) {
  const L = 11.5, B = 3.6, T = Array.from({ length: 15 }, (_, i) => i / 7 - 1);
  const sheer = (t) => 4.6 + 1.5 * Math.max(0, t) ** 2 + 0.4 * t * t;
  const levels = [[0, 0.08], [0.18, 0.62], [0.42, 0.93], [0.6, 0.98], [1, 1]]; // part of the height, part of the beam
  const P = (t, k, d) => {
    const [h, w] = levels[k], fine = t > 0 ? 1 - t ** (2.1 + 1.6 * h) : 1 - (1 - 0.55 * h) * (-t) ** 3;
    return [at - t * (L - 1.4 * (1 - h) * Math.abs(t)), -d * B * w * Math.max(0, fine), y0 + h * sheer(t)];
  };
  for (const d of [-1, 1]) s.grid(levels.map((_, k) => T.map((t) => P(t, k, d))), (k) => (k < 2 ? RED : HULL), d < 0);
  for (let k = 0; k < levels.length - 1; k++) s.quad(P(-1, k, 1), P(-1, k, -1), P(-1, k + 1, -1), P(-1, k + 1, 1), k < 2 ? RED : HULL, true);
  const deck = y0 + 3.9, rim = (t, d) => { const [u, v] = P(t, 4, d); return [u, v * 0.97]; };
  s.cap([...T.map((t) => rim(t, 1)), ...T.slice(0, -1).reverse().map((t) => rim(t, -1))], deck, GREEN);
  s.box(at - 4.6, at + 3.4, -2, 2, deck, deck + 2.3, WHITE, GREEN);
  s.box(at - 4, at - 0.8, -1.6, 1.6, deck + 2.3, deck + 4.6, WHITE, GREEN);
  s.windows([[at - 4, -1.6], [at - 0.8, -1.6], [at - 0.8, 1.6], [at - 4, 1.6]], deck + 3.3, deck + 4.2, PANE, { step: 1, gap: 0.18, out: 0.04 });
  s.beam([at + 1.2, 0, deck + 2.3], [at + 1.2, 0, deck + 5], 0.6, 0.5, HULL, 10, true);
  s.beam([at - 1.6, 0, deck + 4.6], [at - 1.6, 0, deck + 9], 0.09, 0.05, MAST, 6);
}
