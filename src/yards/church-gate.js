// The gate of the German church's garden on Köpmansgatan (T46): two square iron posts, two wings that stand open and an arch of scrolls between the posts, from docs/reference/kopmansgatan-residenset.md.
// Only that it is tall, of wrought iron and arched is seen; its sizes and the scrolls are a guess. Faces +z, the street, and stands on y = 0. features/cemetery-walls.js sets it down.
import { model, box, cyl } from '../features/street-models.js';
import { leaf } from './garden-gate.js';

const OPEN = 2.6, POST = 0.22, TALL = 2.75, WING = 2.1, RISE = 0.85; // m
const IRON = '#1d2020', STONE = '#5f5e57';
export const CHURCH_GATE = { x: -125.5, z: 18.9, rot: Math.PI + 0.3, open: OPEN + 2 * POST, room: 1.8, build: churchGate };

const ring = (T, r, x, y, turn = 0, part = 2 * Math.PI) => [new T.TorusGeometry(r, 0.016, 5, 18, part).rotateZ(turn).translate(x, y, 0), IRON];

/** As gardenGate() in garden-gate.js. */
function churchGate(T) {
  const stone = [], iron = [], solid = [];
  for (const s of [-1, 1]) {
    const x = s * (OPEN + POST) / 2;
    stone.push([box(T, POST + 0.16, 0.85, POST + 0.16, x, 0.025, 0), STONE]);
    iron.push([box(T, POST, TALL - 0.4, POST, x, 0.4 + (TALL - 0.4) / 2, 0), IRON], [box(T, POST + 0.08, 0.06, POST + 0.08, x, TALL + 0.03, 0), IRON], [cyl(T, 0.02, 0.1, 0.22, 8, x, TALL + 0.17, 0), IRON]);
    solid.push([x, 0, POST, POST / 2]);
    for (const [g, c] of leaf(T, OPEN / 2 - 0.04, WING)) iron.push([g.rotateY(Math.PI / 2).translate(s * (OPEN / 2 - 0.04), 0.05, -0.12), c]); // turned inwards
    solid.push([s * (OPEN / 2 - 0.04), -0.12 - OPEN / 4, OPEN / 2, 0.05, Math.PI / 2]);
    iron.push(ring(T, 0.2, s * 0.92, TALL - 0.1), ring(T, 0.13, s * 0.55, TALL + 0.08), ring(T, 0.24, s * 0.3, TALL + 0.3, s > 0 ? -0.6 : Math.PI - 0.9, 4.6));
  }
  // The arch: two bows, one above the other, with bars between them.
  const bow = (t, y) => [(t - 0.5) * OPEN, y + RISE * Math.sin(Math.PI * t) ** 0.8];
  for (const y of [TALL - 0.42, TALL - 0.2]) for (let i = 0; i < 14; i++) {
    const [ax, ay] = bow(i / 14, y), [bx, by] = bow((i + 1) / 14, y);
    iron.push([box(T, Math.hypot(bx - ax, by - ay) + 0.02, 0.035, 0.035, 0, 0, 0).rotateZ(Math.atan2(by - ay, bx - ax)).translate((ax + bx) / 2, (ay + by) / 2, 0), IRON]);
  }
  for (let i = 1; i < 14; i++) { const [x, y] = bow(i / 14, TALL - 0.42); iron.push([box(T, 0.018, 0.22, 0.018, x, y + 0.11, 0), IRON]); }
  iron.push([box(T, OPEN, 0.035, 0.035, 0, TALL - 0.42, 0), IRON]);
  return { stone: model(T, stone), iron: model(T, iron), solid };
}
