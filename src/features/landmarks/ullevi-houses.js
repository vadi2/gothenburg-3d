// The two low service houses at the foot of Ullevi's main stand, twins and mirrored: towards the square two short blocks with a planted flat roof, between them an open well, behind
// them a wide pale canopy. Place, plan and roofs after the city's aerial photo of 2025 (docs/reference/ullevi.md, "The square"); the height, about 4 m, is estimated there, the walls,
// doors and windows are guesses. Same frame as the stadium, see ullevi.js: +x along the main stand to the south-east, +z towards Skånegatan.
import { paint } from '../../core/landmark-kit.js';
import { along, ledge } from './boards.js';
import { at, edges, lid } from './facade.js';
import { MID } from './ullevi.js';

const WALL = paint('#cfcdc6', 'smooth'), RIM = paint('#6f7478', 0), PLANTS = paint('#7d6a60', 'rubble'), CANOPY = paint('#c4c6c4', 'smooth'), UNDER = paint('#9fa3a8', 0), DOOR = paint('#38597f', 0), POST = paint('#dad9d3', 0);
const AXIS = -1.4, APART = 30.4, FRONT = 120.6, TURN = 0.19; // middle between the twins, from there to the middle of each front, its distance from the pitch's axis, and how far it turns towards the stairs
const HALF = 9.6, WELL = 3.5, DEEP = 7, BACK = 17.5, TOP = 3.7;

/** Part of the house on side `s` (-1 north, 1 south): from u0 to u1 along its front, from v0 to v1 behind it. */
const part = (s, u0, u1, v0, v1) => {
  const c = Math.cos(TURN), q = -s * Math.sin(TURN);
  return [[u0, v1], [u1, v1], [u1, v0], [u0, v0]].map(([u, v]) => [AXIS + s * APART + u * c + v * q, FRONT + u * q - v * c]);
};
const BLOCKS = [[-HALF, -WELL], [WELL, HALF]];

function houses(p, f) {
  const glass = { frame: RIM, fw: 0.08, depth: 0.12, bars: [2, 1], lit: 0.5 };
  for (const s of [-1, 1]) {
    for (const [u0, u1] of BLOCKS) {
      const ring = part(s, u0, u1, 0, DEEP), all = edges(ring), well = all[u0 < 0 ? 1 : 3];
      f.walls(ring, -0.8, TOP, WALL); f.band(ring, TOP - 0.3, TOP, 0.08, RIM); p.bare(...ring);
      lid(f, ring, [(ring[0][0] + ring[2][0]) / 2, (ring[0][1] + ring[2][1]) / 2], TOP - 0.06, PLANTS);
      for (const k of [0.27, 0.73]) f.window(...at(all[2], k * all[2].len), ...all[2].n, 0.95, 2, 1.7, glass);
      f.door(...at(well, well.len / 2), ...well.n, 2.35, 1, { ...glass, glass: DOOR, door: true });
    }
    // Under the canopy: a wall set back a metre with a row of high windows, and thin posts at the edge.
    const room = part(s, -HALF + 1, HALF - 1, DEEP, BACK - 1), roof = part(s, -HALF - 0.3, HALF + 0.3, DEEP - 0.6, BACK), [back, right, front, left] = edges(room);
    f.walls(room, -0.8, TOP + 0.1, WALL); p.bare(...roof);
    for (const e of [right, left]) f.row(e, 3, 1.9, 1.6, 0.9, { ...glass, bars: [1, 0] });
    f.row(back, 5, 1.9, 1.6, 0.9, { ...glass, bars: [1, 0] });
    f.window(...at(front, front.len / 2), ...front.n, 0.95, 4.6, 1.9, { ...glass, bars: [4, 0] });
    p.prism(roof, TOP + 0.1, TOP + 0.4, UNDER, CANOPY);
    for (const e of edges(roof)) ledge(f, along(e), CANOPY, 0, e.len, TOP + 0.06, TOP + 0.42, 0.05);
    for (const u of [-HALF, HALF]) for (const v of [DEEP + 1, (DEEP + BACK) / 2, BACK - 0.3]) { const [[x, z]] = part(s, u, u, v, v); p.limb([x, -0.6, z], [x, TOP + 0.1, z], 0.07, 0.07, POST, 6); }
  }
}

export default [{
  name: 'Ullevis servicehus', at: [1111, 197], open: true, hollow: true, origin: MID, heading: -45, door: [AXIS, 112], build: houses,
  solids: [-1, 1].flatMap((s) => [...BLOCKS.map(([u0, u1]) => part(s, u0, u1, 0, DEEP)), part(s, -HALF, HALF, DEEP, BACK)]),
}];
