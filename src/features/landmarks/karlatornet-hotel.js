// The hotel at the foot of Karlatornet, 2024: a wing of twelve storeys behind pale green ribs, one of fifteen behind dark red ones with a garden on top, and three low halls between them and the tower.
// Plan and heights: the city's base map. Roofs: its aerial photo of 2025. Ribs, windows and canopy: photos on goteborg.com, by New London Architecture and in Domus.
// Guesses: the ground floor, the low halls' walls, and the backs of both wings. The chain's name is left out.
import { paint } from '../../core/landmark-kit.js';
import { hash01 } from '../../core/geo.js';
import { at, curtain, edges, lid, posts, rect, wall } from './facade.js';
import { DOWN, UP, range } from './boards.js';
import { capitals } from './stroke-letters.js';

const PALE = paint('#bfc4a6', 'copper'), RED = paint('#644540', 'copper'), FRAME = paint('#272b2d', 0), SPANDREL = paint('#343a3d', 0), CAP = paint('#43484a', 0), LETTER = paint('#e9ebea', 0);
const PANE = [paint('#3f515c', 'pane'), paint('#44565f', 'paneRoom')], SHOP = [paint('#33424a', 'pane'), paint('#3a4a52', 'paneLit')];
const SEDUM = paint('#6c5c43', 'roofing'), MOSS = paint('#6d7348', 'roofing'), CONCRETE = paint('#a9a8a1', 'roofing'), DECK = paint('#87796a', 'wood'), HEDGE = paint('#55683c', 0);

// Local frame: x along both wings (north-west), z out of their long front (north-east), y = 0 on the pavement there.
const A = rect(-22.7, 22.6, -8.1, 8.1), B = [[53.1, 8.1], [22.6, 8.1], [22.6, -8.1], [27.7, -8.1], [27.7, -13.4], [24.5, -15.1], [30.4, -27.2], [53.1, -16.3]];
const C = [[-12.2, -8.1], [-2.5, -28.1], [7.2, -23.5], [-0.3, -8.1]], D = [[27.7, -8.1], [-0.3, -8.1], [7.2, -23.5], [24.5, -15.1], [27.7, -13.4]];
const LOBBY = [[46.2, -19.6], [30.4, -27.2], [38.3, -43.5], [47.8, -38.8], [47.7, -23.6], [46.2, -24.3]];
const TOP_A = 39.3, TOP_B = 50.1, TOP_C = 18.7, TOP_D = 11.7, TOP_LOBBY = 11.6, BASE = 5.3, GLASS_FROM = 18.6; // the pale ribs stop there: glass up to the red wing

export default [
  { name: 'Hotel at Karlatornet', at: [-1600, -301], also: [[-1630, -329], [-1649, -316]], origin: [-1597.9, -308.65], heading: 136.7, door: [-2, 11], build: hotel },
];

/** Ribs of seamed metal from y0 to y1 on a wall, a window on every floor between two of them. */
function ribs(f, e, y0, y1, storey, step, w, hex) {
  const n = Math.max(2, Math.round((e.len - w) / step)), pitch = (e.len - w) / n, floors = Math.round((y1 - y0) / storey), h = (y1 - y0) / floors;
  wall(f, e, y0, y1, SPANDREL);
  for (const i of range(n + 1)) f.block(...at(e, w / 2 + i * pitch), ...e.n, w, y0, y1, 0.35, hex);
  for (const i of range(n)) {
    const a = at(e, w + i * pitch, 0.06), b = at(e, (i + 1) * pitch, 0.06);
    for (const k of range(floors)) wall(f, { ...e, a, b }, y0 + k * h + 0.12, y0 + (k + 1) * h - 0.3, PANE[hash01(i * 17.3 + k * 7.9 + e.len * 3.1) < 0.4 ? 1 : 0]);
  }
}
/** A front of glass in dark frames. */
function glazed(f, e, y0, y1, storey, step, lit) {
  curtain(f, e, y0, y1, storey, step, SHOP, FRAME, { solid: 0.09, lit, seed: e.len });
  posts(f, e, y0, y1, step, 0.05, 0.12, FRAME);
}
/** A flat roof 0.5 m below the edge of its walls; no edge on the sides `against` a higher wall. */
const roof = (f, ring, c, y, hex, against = []) => {
  lid(f, ring, c, y - 0.5, hex);
  for (const e of edges(ring).filter((_, i) => !against.includes(i))) { wall(f, { ...e, n: [-e.n[0], -e.n[1]] }, y - 0.5, y + 0.12, CAP); f.block(...at(e, e.len / 2), ...e.n, e.len + 0.1, y - 0.3, y + 0.12, 0.42, CAP); }
};

function hotel(p, f, drop) {
  const foot = -drop - 0.5, ground = (e) => { wall(f, e, foot, 0.3, FRAME); glazed(f, e, 0.3, BASE, BASE - 0.3, 2.6, 0.95); };
  const front = (x0, x1, z) => ({ a: [x0, z], b: [x1, z], n: [0, 1], len: x1 - x0 }), back = (x0, x1) => ({ a: [x0, -8.1], b: [x1, -8.1], n: [0, -1], len: x1 - x0 });

  // The pale wing, and the strip of glass that joins it to the red one. The low halls hide the foot of its back.
  const south = edges(A)[3], pale = (e, y0) => ribs(f, e, y0, TOP_A, 3.09, 2.6, 1.4, PALE);
  pale(front(-22.7, GLASS_FROM, 8.1), BASE); pale(south, BASE);
  pale(back(-22.7, -12.2), BASE); pale(back(-12.2, -0.3), TOP_C - 0.5); pale(back(-0.3, 22.6), TOP_D - 0.5);
  glazed(f, front(GLASS_FROM, 22.6, 7.5), BASE, TOP_A, 3.09, 1.3, 0.5);
  wall(f, { a: [GLASS_FROM, 7.5], b: [GLASS_FROM, 8.1], n: [1, 0] }, BASE, TOP_A, SPANDREL); wall(f, { a: [22.6, 7.5], b: [22.6, 8.1], n: [-1, 0] }, foot, TOP_A, RED);
  ground(front(-22.7, 22.6, 7.5)); ground({ a: [-22.7, -8.1], b: [-22.7, 7.5], n: [-1, 0], len: 15.6 }); ground(back(-22.7, -12.2));
  f.quad(FRAME, [-22.7, BASE, 7.5], [22.6, BASE, 7.5], [22.6, BASE, 8.1], [-22.7, BASE, 8.1], DOWN);
  roof(f, A, [0, 0], TOP_A, SEDUM, [1]);
  for (const x of [-16.5, -13.2, -9.4]) p.block(x - 1.1, x + 1.1, TOP_A - 0.5, TOP_A + 1.9, -2.4, 0.6, FRAME);

  // The red wing. Its wall towards the tower stands close against it and is left plain.
  edges(B).forEach((e, i) => {
    if (i === 1) wall(f, e, TOP_A - 0.5, TOP_B, RED);
    else if (i > 1 && i < 6) wall(f, e, i === 5 ? foot : TOP_D - 0.5, TOP_B, RED);
    else { ribs(f, e, i === 6 ? TOP_LOBBY - 0.5 : BASE, TOP_B, 3.2, 3.8, 1.8, RED); if (i !== 6) ground(e); }
  });
  const beside = edges([[46.2, -19.6], [53.1, -16.3], [46.2, -16.3]])[0]; // where the lobby ends and its back comes down to the ground
  wall(f, beside, foot, 0.3, FRAME); glazed(f, beside, 0.3, TOP_LOBBY - 0.5, 3.6, 2.4, 0.7);
  const inner = [[27.7, -8.1], [53.1, -8.1], [53.1, -16.3], [30.4, -27.2], [24.5, -15.1], [27.7, -13.4]];
  lid(f, rect(22.6, 53.1, -8.1, 8.1), [38, 0], TOP_B - 0.9, DECK); lid(f, inner, [38, -14], TOP_B - 0.9, DECK);
  for (const [i, e] of edges(B).entries()) {
    wall(f, { ...e, n: [-e.n[0], -e.n[1]] }, TOP_B - 0.9, TOP_B + 0.08, CAP); f.block(...at(e, e.len / 2), ...e.n, e.len + 0.1, TOP_B - 0.12, TOP_B + 0.08, 0.38, CAP);
    if (i === 0 || i > 5) for (const s of [1, -1]) f.block(...at(e, e.len / 2, -1.25), e.n[0] * s, e.n[1] * s, e.len - 6, TOP_B - 0.9, TOP_B + 0.75, 0.45, HEDGE);
  }
  p.block(33, 41, TOP_B - 0.9, TOP_B + 2.3, -6, 0, FRAME);
  capitals(f, (u, v, d) => [32.4 + u, TOP_B - 1.15 + v, 8.47 + d], 'HOTEL KARLATORNET', 0.2, 0.1, LETTER);

  // The low halls: glass where they stand free, plain walls close against the tower.
  const low = (e, y0, y1) => { if (y0 > 0) return glazed(f, e, y0, y1, 3.8, 2.4, 0.7); wall(f, e, foot, 0.3, FRAME); glazed(f, e, 0.3, y1, 3.8, 2.4, 0.7); };
  const [plaza, cTower, overD] = edges(C), lobby = edges(LOBBY);
  low(plaza, 0, TOP_C); low(overD, TOP_D - 0.5, TOP_C); for (const e of lobby.slice(2)) low(e, 0, TOP_LOBBY);
  for (const [e, y] of [[cTower, TOP_C], [edges(D)[2], TOP_D], [lobby[1], TOP_LOBBY]]) wall(f, e, foot, y, SPANDREL);
  roof(f, C, [-2, -16], TOP_C, MOSS, [3]); roof(f, D, [14, -14], TOP_D, SEDUM, [0, 1, 3, 4]); roof(f, LOBBY, [40, -31], TOP_LOBBY, CONCRETE, [0]);

  // The canopy over the entrance, cut off at a slant like the real one, on one leaning leg.
  const y0 = 4.3, y1 = 5.28, plan = [[-8.8, 7.5], [4.3, 7.5], [3.4, 11.4], [-8.8, 10.4]];
  f.quad(CAP, ...plan.map(([x, z]) => [x, y0, z]), DOWN); f.quad(CAP, ...plan.map(([x, z]) => [x, y1, z]), UP);
  for (const e of edges(plan).slice(1)) wall(f, e, y0, y1, CAP);
  p.limb([2.4, 0, 9.4], [2.4, y0, 10.6], 0.12, 0.12, FRAME, 8);
  for (const x of [-4.4, -1.2]) f.block(x, 7.52, 0, 1, 0.9, 0.05, 2.6, 0.14, FRAME);
}
