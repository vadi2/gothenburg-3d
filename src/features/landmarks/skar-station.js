// The petrol station in the bend by Kallebäcksmotet and the glazed entrance of the hall on Omvägen. Places and roofs off the city's aerial photo of 2025
// (and 2021 for the station): twelve rows of solar cells on a white deck, a shop under a green copper roof with two gables to the west and a small spire,
// a curved pavilion at the end of a white passage. Heights, walls and pumps are guesses; there is no sign and no brand. See docs/reference/skar.md.
import { paint } from '../../core/landmark-kit.js';
import { edges, rect } from './facade.js';

const WHITE = paint('#d6d9d6', 0), SHADE = paint('#b9bdbb', 0), GREY = paint('#8d9292', 0), DARK = paint('#2b2e30', 0), CELLS = paint('#2a3340', 0), KERB = paint('#a19f98', 0);
const COPPER = paint('#93ad9f', 'copper'), RENDER = paint('#cdcac0', 'ochre'), BASE = paint('#77787a', 0);
const GLASS = { frame: GREY, fw: 0.07, out: 0.03, depth: 0.12, lit: 0.9 };

const DECK = [-5.1, 5.1, -12.2, 12.2], UNDER = 4.6, TOP = 5.3; // the deck over the pumps; z along it, to the south
const ISLANDS = [-7.6, 0, 7.6], island = (z) => rect(-0.6, 0.6, z - 1.9, z + 1.9);
const SHOP = rect(-4.6, 13.4, 18, 34);
const PAVILION = [[4.6, -3.4], [4.6, 4.7], ...Array.from({ length: 9 }, (_, i) => { // a quarter of a circle from the south side to the west
  const a = (i / 8) * (Math.PI / 2), R = 8.4;
  return [3.6 - Math.sin(a) * R, 4.7 - (1 - Math.cos(a)) * R];
})];
const PASSAGE = rect(-4.7, 0.8, -18.5, -3.4); // from the pavilion on Omvägen to the hall behind it
const site = { origin: [2244.6, 1943.7], heading: -12.3, fine: true };

export default [
  { name: 'Petrol station by Kallebäcksmotet, roof over the pumps', ...site, at: [2244.8, 1943.7], door: [0, 0], open: true, solids: ISLANDS.map(island), build: canopy },
  { name: 'Petrol station by Kallebäcksmotet, shop', ...site, at: [2243, 1970], door: [2, 18], open: true, solids: [SHOP], build: shop },
  { name: 'Omvägen, entrance to the hall', at: [2366, 2229], origin: [2366, 2229], heading: 0, door: [-1, -3.5], fine: true, open: true, solids: [PAVILION, PASSAGE], build: pavilion },
];

function canopy(p, f) {
  const [x0, x1, z0, z1] = DECK;
  p.block(x0, x1, UNDER, TOP, z0, z1, WHITE);
  f.band(rect(...DECK), UNDER + 0.08, UNDER + 0.2, 0.02, GREY);
  for (let i = 0; i < 12; i++) { // solar cells, leaning to the south
    const z = z0 + 1.35 + i * 1.86, lo = TOP + 0.12, hi = TOP + 0.42;
    f.quad(CELLS, [x0 + 0.8, hi, z], [x1 - 0.8, hi, z], [x1 - 0.8, lo, z + 1.15], [x0 + 0.8, lo, z + 1.15], [0, 1, 0]);
    f.quad(SHADE, [x0 + 0.8, TOP, z], [x1 - 0.8, TOP, z], [x1 - 0.8, hi, z], [x0 + 0.8, hi, z], [0, 0, -1]);
  }
  for (const z of ISLANDS) {
    const y = p.ground(0, z);
    p.prism(island(z), y - 0.3, y + 0.16, KERB, KERB);
    for (const s of [-1, 1]) p.block(-0.16, 0.16, y, UNDER + 0.05, z + s * 1.55 - 0.16, z + s * 1.55 + 0.16, WHITE);
    p.block(-0.32, 0.32, y + 0.1, y + 1.95, z - 0.85, z + 0.85, WHITE);
    for (const s of [-1, 1]) for (const u of [-0.42, 0.42]) {
      f.block(s * 0.32, z + u, s, 0, 0.62, y + 1.05, y + 1.75, 0.02, DARK);
      f.block(s * 0.32, z + u, s, 0, 0.16, y + 0.55, y + 0.95, 0.1, DARK); // the nozzle in its holder
      p.limb([s * 0.36, y + 1.8, z + u * 1.9], [s * 0.4, y + 0.6, z + u * 1.9], 0.025, 0.025, DARK, 5);
    }
  }
  p.block(-0.6, 5.2, UNDER - 0.6, UNDER - 0.35, z1 - 0.2, 18.2, WHITE); // the way over to the shop
}

function shop(p, f, drop) {
  const foot = -drop - 0.6, eave = 3.2, top = 6.9, [back, right, front, left] = edges(SHOP), over = 0.7;
  const [[x0, z0], , [x1, z1]] = SHOP;
  f.walls(SHOP, foot, eave, RENDER); f.band(SHOP, foot, 0.25, 0.03, BASE);
  for (const [e, n] of [[back, 5], [left, 4]]) f.row(e, n, 0.3, 2.6, 2.4, { ...GLASS, bars: [1, 0], margin: 1 });
  for (const e of [front, right]) f.row(e, 2, 1.5, 1.4, 0.9, { ...GLASS, bars: [0, 0], margin: 3, lit: 0.3 });
  f.hip(x0, x1, z0, z1, eave, top, COPPER, { over });
  const gable = (z, half, rise) => { // a ridge from the middle of the roof out over the west wall
    const x = x0 - over - 0.02, y = eave + rise, inside = x0 - over + (rise / (top - eave)) * ((z1 - z0) / 2 + over);
    for (const s of [-1, 1]) f.tri(COPPER, [x, eave, z + s * half], [x, y, z], [inside, y, z], [0, 1, s]);
    f.tri(RENDER, [x + 0.3, eave, z - half + 0.3], [x + 0.3, eave, z + half - 0.3], [x + 0.3, y - 0.3, z], [-1, 0, 0]);
  };
  gable(z0 + 4.9, 2.9, 2.35); gable(z0 + 11.1, 2.9, 2.35); // nearer an end, or higher, and the ridge would end in the air beside the hip
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2; // the small spire
  p.block(cx - 0.8, cx + 0.8, top - 1.2, top + 0.9, cz - 0.8, cz + 0.8, COPPER);
  p.walls(rect(cx - 1, cx + 1, cz - 1, cz + 1), top + 0.9, top + 3, COPPER, rect(cx - 0.02, cx + 0.02, cz - 0.02, cz + 0.02));
}

function pavilion(p, f, drop) {
  const foot = -drop - 0.6, h = 3.6, roof = 4.1;
  for (const [r, step] of [[PAVILION, 1.6], [PASSAGE, 1.8]]) {
    f.walls(r, foot, h, SHADE); f.band(r, foot, 0.3, 0.03, BASE);
    for (const e of edges(r)) if (e.len > 1.2) f.row(e, Math.max(1, Math.round(e.len / step)), 0.4, Math.min(1.35, e.len - 0.25), 2.8, { ...GLASS, bars: [0, 0], lit: 0.5 });
    p.prism(p.grow(r, 0.35), h, roof, WHITE, WHITE);
  }
}
