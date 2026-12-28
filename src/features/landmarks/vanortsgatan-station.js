// The petrol station on Vänortsgatan in Mölndal, by the roundabout: the roof over the pumps, a lower one from there to the shop, the shop and its wash hall under roofs of sedum.
// Places are OpenStreetMap's, roofs and heights off the city's aerial photo of 2021 (heights by the length of the shadows); walls, windows, gates and pumps are guesses.
// There is no name and no brand. See docs/reference/molndal-gaps.md.
import { paint } from '../../core/landmark-kit.js';
import { at, edges, LIT, rect, wall } from './facade.js';

const WHITE = paint('#dfe1df', 0), SHADE = paint('#b9bdbb', 0), GREY = paint('#8d9292', 0), DARK = paint('#2b2e30', 0), EDGE = paint('#a5352c', 0), KERB = paint('#a19f98', 0);
const SEDUM = paint('#544a36', 0), RENDER = paint('#c9c8c2', 6), BASE = paint('#6f7274', 0), BIN = paint('#3c5a78', 0), LOWER = paint('#a5763a', 0);
const GLASS = { frame: DARK, fw: 0.07, out: 0.03, depth: 0.12, lit: 0.95 };

export const island = ([x, z]) => rect(x - 2.3, x + 2.3, z - 0.6, z + 0.6);

// m from the shop's north-western corner, x along its front to the east, z to the south
const DECK = [0.9, 26.5, -14.9, -6.8], LINK = [4.3, 15.2, -6.8, 0], UNDER = 4.5, TOP = 5.3;
const PUMPS = [5.4, 13.7, 22], MID = (DECK[2] + DECK[3]) / 2, PUMPED = PUMPS.map((x) => island([x, MID]));
const SHOP = [[0, 0], [28.6, 0], [28.6, 12.2], [11.4, 12.2], [11.4, 9], [0, 9]], WASH = rect(16.2, 28.6, 4.8, 12.2), EAVES = 3.6, HALL = 4.5, RIM = 0.4;
const MAST = [40.7, -4], HIGH = 8.5; // the board with the prices
const YARD = [40, 45.8, 13.2, 16.4]; // of the waste bins
const site = { origin: [2596.1, 4639.7], heading: 6.3, fine: true, open: true };

export default [
  { name: 'Petrol station on Vänortsgatan, roof over the pumps', ...site, at: [2608.6, 4627.4], door: [PUMPS[1], MID], solids: [...PUMPED, rect(MAST[0] - 0.3, MAST[0] + 0.3, MAST[1] - 0.9, MAST[1] + 0.9)], build: canopy },
  { name: 'Petrol station on Vänortsgatan, shop', ...site, at: [2611, 4643.5], door: [9.7, 0], solids: [SHOP, rect(...YARD)], build: shop },
];

function canopy(p, f) {
  const [x0, x1, z0, z1] = DECK;
  p.block(x0, x1, UNDER, TOP, z0, z1, WHITE);
  f.band(rect(...DECK), TOP - 0.22, TOP + 0.02, 0.03, EDGE);
  p.block(x0 + 0.1, x1 - 0.1, TOP, TOP + 0.05, MID - 0.12, MID + 0.12, GREY); // the gutter along its middle
  for (const x of PUMPS) pump(p, f, [x, MID], UNDER);
  sign(p, f, MAST, HIGH, 3.6, 1.44);
}

/** Pumps on their island and the two posts beside them that carry the roof. */
export function pump(p, f, [x, z], under) {
  const y = p.ground(x, z);
  p.prism(island([x, z]), y - 0.4, y + 0.16, KERB, KERB);
  for (const s of [-1, 1]) p.block(x + s * 1.9 - 0.16, x + s * 1.9 + 0.16, y, under + 0.05, z - 0.16, z + 0.16, SHADE);
  p.block(x - 0.9, x + 0.9, y + 0.1, y + 1.95, z - 0.3, z + 0.3, WHITE);
  for (const s of [-1, 1]) for (const u of [-0.44, 0.44]) {
    f.block(x + u, z + s * 0.3, 0, s, 0.62, y + 1.05, y + 1.75, 0.02, DARK);
    f.block(x + u, z + s * 0.3, 0, s, 0.16, y + 0.55, y + 0.95, 0.1, DARK); // the nozzle in its holder
    p.limb([x + u * 1.8, y + 1.8, z + s * 0.34], [x + u * 1.8, y + 0.6, z + s * 0.38], 0.025, 0.025, DARK, 5);
  }
}

/** The board with the prices on its two posts: how high it reaches, how tall and how wide the board is. */
export function sign(p, f, [x, z], high, tall, wide) {
  const y = p.ground(x, z), out = wide / 2 + 0.08;
  for (const s of [-1, 1]) p.block(x - 0.1, x + 0.1, y - 0.4, y + high, z + s * out - 0.1, z + s * out + 0.1, GREY);
  p.block(x - 0.16, x + 0.16, y + high - tall, y + high, z - wide / 2, z + wide / 2, WHITE);
  for (let i = 0; i < 3; i++) for (const s of [-1, 1]) f.block(x + s * 0.16, z, s, 0, wide - 0.24, y + high - tall + 0.2 + i * 0.8, y + high - tall + 0.8 + i * 0.8, 0.02, DARK);
}

function shop(p, f, drop) {
  const foot = -drop - 0.6, front = edges(SHOP)[0], hall = edges(WASH);
  f.walls(SHOP, foot, EAVES - RIM, RENDER); f.band(SHOP, foot, 0.2, 0.03, BASE);
  p.prism(p.grow(SHOP, -0.2), EAVES - 0.35, EAVES - 0.3, SEDUM, SEDUM);
  rim(p, SHOP, EAVES);
  hall.forEach((e, i) => wall(f, e, i === 1 || i === 2 ? EAVES : EAVES - RIM, HALL - RIM, SHADE)); // the shop's own edge runs on below its east and south side
  p.prism(p.grow(WASH, -0.2), HALL - 0.35, HALL - 0.3, SEDUM, SEDUM);
  rim(p, WASH, HALL);
  for (const m of [3, 6.2, 13.2, 16.4]) f.window(...at(front, m), ...front.n, 0.45, 2.6, 2.4, { ...GLASS, bars: [1, 0] });
  f.window(...at(front, 9.7), ...front.n, 0.05, 2.2, 2.7, { ...GLASS, bars: [1, 0], glass: LIT });
  for (const m of [2.2, 5.6]) f.window(...at(edges(SHOP)[5], m), ...edges(SHOP)[5].n, 1.4, 1.4, 1, { ...GLASS, bars: [0, 0], lit: 0.4 });
  const y = p.ground(28.6, 8.6), e = hall[1]; // the gate of the wash hall
  f.block(...at(e, 3.8), ...e.n, 3.9, y - 0.1, y + 3.4, 0.05, GREY);
  for (let i = 1; i < 6; i++) f.block(...at(e, 3.8), ...e.n, 3.7, y + i * 0.56, y + i * 0.56 + 0.04, 0.08, DARK);
  p.block(LINK[0], LINK[1], 4.05, UNDER - 0.02, LINK[2] - 0.5, LINK[3] + 0.5, WHITE); // the roof over to the shop
  for (const x of [LINK[0] + 0.4, LINK[1] - 0.4]) p.block(x - 0.08, x + 0.08, p.ground(x, -3.4) - 0.3, 4.1, -3.48, -3.32, SHADE);
  p.block(19.2, 21.2, EAVES - 0.3, EAVES + 0.75, 2.4, 3.8, SHADE); // machines on the roof
  const [x0, x1, z0, z1] = YARD;
  for (const [a, b, c, d] of [[x0, x1, z1 - 0.08, z1], [x0, x0 + 0.08, z0, z1], [x1 - 0.08, x1, z0, z1]]) { const g = p.ground((a + b) / 2, (c + d) / 2); p.block(a, b, g - 0.4, g + 1.7, c, d, GREY); }
  for (const [x, c] of [[x0 + 1.5, BIN], [x0 + 4.2, LOWER]]) { const g = p.ground(x, (z0 + z1) / 2); p.block(x - 1, x + 1, g + 0.1, g + 1.35, z0 + 0.9, z1 - 0.7, c); }
}

/** The white edge that holds the sedum. */
function rim(p, ring, top) {
  for (const e of edges(ring)) {
    const inner = [e.b, e.a].map(([x, z]) => [x - e.n[0] * 0.28, z - e.n[1] * 0.28]);
    p.prism([e.a, e.b, ...inner], top - RIM, top, WHITE, WHITE);
  }
}
