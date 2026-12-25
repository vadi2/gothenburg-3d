// Stigbergshuset, the office block of the late 1890s across from Sjömanshuset, built for the business of the Wettergrens: yellow-orange brick, rows of dark upright
// windows in groups between piers that end in small round turrets, red bands under the sills, a frieze of brick teeth, and a strip of green copper round a flat
// roof full of skylights. Behind it two yards with walls of pale green sheet at the top and a block with a green roof between them.
// The street front, its groups of windows and the gate: a photo from the air in the city's plan for the block Klåvestenen (2018); piers, roofs and skylights along the
// front: the city's aerial photo of 2025; brick, frames and heads of the windows: a photo on the page of Stigbergsliden 12's builder; eaves: the city's survey, which has them 27 to 30 m above the sea, here all at 28.5. Date: the plan's text.
// Guesses: how the windows are grouped towards the motorway and the west (only their rows are known), the lower walls of the yards.
import { paint } from '../../core/landmark-kit.js';
import { ROOM, UNLIT, at } from './facade.js';
import { edge } from './linne-row.js';
import { corbels } from './masonry.js';

const flat = (hex) => paint(hex, 0), brick = (hex) => paint(hex, 'brick');
const BRICK = brick('#cb9a64'), FRIEZE = brick('#b57e4e'), HEAD = flat('#bd8a58'), BAND = flat('#83503d'), STONE = flat('#b3a795'), SASH = flat('#5b3128'), GATE = paint('#2f2b28', 'wood'), VERD = paint('#a3c6b2', 'copper');
const YARD = flat('#c9d6c0'), PALE = flat('#e3e1da'), ROOF = paint('#6d6f70', 'roofing'), PANE = paint('#aebac2', 'pane'), PLANT = flat('#c4c6c4');

const O = [-1736.9, 861.6], L = (x, z) => [x - O[0], z - O[1]];
// The outline of the map: the street front with its bend at B, the short east end, the yard towards the neighbour, the motorway, the west end.
const A = L(-1782.9, 849.4), B = L(-1758.5, 857.4), C = L(-1715.7, 865.8), D = L(-1714, 856), E = L(-1728.7, 853), F = L(-1726.6, 843.3), G = L(-1712.7, 845.9), H = L(-1710.5, 832), I = L(-1777.8, 818.6);
const a = L(-1757.4, 846.8), b = L(-1742.5, 850.3), c = L(-1740.7, 840.5), d = L(-1771.4, 834), e = L(-1772.9, 842.4); // the yard inside it

const SEA = 9.5, EAVES = 28.5 - SEA, STOREY = 3.55, TOP_SILL = EAVES - 5, W = 1.45, TALL = 2.3; // m over the gate's sill
const DECK = EAVES + 1.4, STRIP = 1.5, MIDDLE = EAVES + 3; // the flat roof, how far the copper leans in, the block between the yards

// Metres along each front, from left to right as seen from outside: [from, to, windows in a row], a pier at every seam.
const STREET_W = [[0, 15.5, 6], [15.5, 25.4, 4]], STREET_E = [[0.3, 5.2, 2], [5.2, 14.65, 4], [14.65, 29.3, 6], [29.3, 39.1, 4], [39.1, 43.3, 2]], GATE_AT = 22;

export default [
  { name: 'Stigbergshuset on Stigbergsliden', at: [-1735, 860], origin: O, heading: 0, door: [0, 1], sea: SEA, fine: true, build: block },
];

const even = (len, wide) => { const n = Math.round(len / wide); return Array.from({ length: n }, (_, i) => [(i * len) / n, ((i + 1) * len) / n, Math.round(len / n / 2.4)]); };

function block(p, f, drop) {
  const V = ([x, z], y) => [x, y, z], fan = (hex, y, ...ring) => { for (let i = 1; i + 1 < ring.length; i++) f.tri(hex, V(ring[0], y), V(ring[i], y), V(ring[i + 1], y), [0, 1, 0]); };
  const wall = (w, y0, y1, hex) => f.quad(hex, V(w.a, y0), V(w.b, y0), V(w.b, y1), V(w.a, y1), [w.n[0], 0, w.n[1]]);
  const put = (w, t, wide, y0, y1, out, hex) => f.block(...at(w, t), ...w.n, wide, y0, y1, out, hex);
  const ground = (w, t) => p.ground(...at(w, t, 0.8));
  let count = 0;
  /** One opening; where the ground has climbed to its sill it becomes the shop door or window of that storey, and lower ones are left out. */
  const window = (w, t, sill, tall = TALL, wide = W, drops = true) => {
    const low = Math.max(sill, ground(w, t) + 0.35); if (sill + tall - low < 1) return;
    f.window(...at(w, t), ...w.n, low, wide, sill + tall - low, { frame: SASH, fw: 0.04, out: 0.01, bars: [0, 1], thick: 0.05, depth: 0.24, glass: count++ % 5 < 1 ? ROOM : UNLIT });
    if (tall !== TALL) return; // towards the streets: a head of brick with a drop at either side
    f.fine.block(...at(w, t), ...w.n, wide + 0.6, sill + tall + 0.06, sill + tall + 0.36, 0.09, HEAD);
    if (drops) for (const s of [-1, 1]) f.fine.block(...at(w, t + s * (wide / 2 + 0.2)), ...w.n, 0.2, sill + tall - 0.55, sill + tall + 0.06, 0.07, HEAD);
  };

  const inner = p.grow([A, B, C, D, E, F, G, H, I], -STRIP), [Ai, Bi, Ci, , , , , Hi, Ii] = inner;
  const front = (w, groups, from, to) => {
    wall(w, -drop, EAVES, BRICK);
    put(w, w.len / 2, w.len, EAVES - 1.3, EAVES - 0.1, 0.07, FRIEZE); corbels(f, w, EAVES - 1.3, FRIEZE, { pitch: 0.62, w: 0.3, h: 0.75, d: 0.12 });
    put(w, w.len / 2, w.len + 0.5, EAVES - 0.1, EAVES + 0.08, 0.3, VERD);
    f.quad(VERD, V(at(w, 0, 0.3), EAVES + 0.08), V(at(w, w.len, 0.3), EAVES + 0.08), V(to, DECK), V(from, DECK), [w.n[0], 1, w.n[1]]);
    for (let k = 0; k < 7; k++) {
      const sill = TOP_SILL - k * STOREY;
      if (sill > Math.min(ground(w, 0.5), ground(w, w.len - 0.5))) for (const [t0, t1] of w === south && k > 2 ? [[0, GATE_AT - 1.7], [GATE_AT + 1.7, w.len]] : [[0, w.len]]) f.fine.block(...at(w, (t0 + t1) / 2), ...w.n, t1 - t0, sill - 0.24, sill - 0.08, 0.05, BAND);
      for (const [t0, t1, n] of groups) for (let i = 0; i < n; i++) {
        const t = t0 + 0.55 + ((t1 - t0 - 1.1) * (i + 0.5)) / n;
        if (w !== south || Math.abs(t - GATE_AT) > 1.7 || k < 3) window(w, t, sill, TALL, W, (t1 - t0 - 1.1) / n > 2.05); // closer together there is no room for the drops
      }
    }
  };
  /** Pier with a corbelled round turret that rises above the eaves. */
  const pier = (w, t, out = 0) => {
    put(w, t, 0.8, -drop, EAVES - 3.2, 0.1 + out, BRICK);
    const [x, z] = at(w, t, 0.12 + out), ring = (r) => Array.from({ length: 8 }, (_, i) => [x + Math.cos((i * Math.PI) / 4) * r, z + Math.sin((i * Math.PI) / 4) * r]);
    f.slope(ring(0.12), ring(0.5), EAVES - 3.9, EAVES - 3, FRIEZE); f.walls(ring(0.5), EAVES - 3, EAVES + 0.6, FRIEZE); f.band(ring(0.5), EAVES + 0.6, EAVES + 0.8, 0.12, VERD); f.slope(ring(0.6), ring(0), EAVES + 0.8, EAVES + 1.4, VERD);
  };

  const southW = edge(A, B), south = edge(B, C), east = edge(C, D), north = edge(H, I), west = edge(I, A);
  const northGroups = even(north.len, 9.6), westGroups = even(west.len, 10.4);
  front(southW, STREET_W, Ai, Bi); front(south, STREET_E, Bi, Ci); front(north, northGroups, Hi, Ii); front(west, westGroups, Ii, Ai);
  for (const [w, groups] of [[southW, STREET_W], [south, STREET_E], [north, northGroups], [west, westGroups]]) for (const [t] of groups.slice(1)) pier(w, t);
  pier(south, 0); pier(southW, 0.15); pier(south, south.len - 0.15); pier(north, 0.15); pier(west, 0.15);

  // The gate: a round arch in a stone frame, and over it a piece of brick that rises into the copper.
  f.window(...at(south, GATE_AT), ...south.n, Math.max(0, ground(south, GATE_AT)) + 0.03, 2.5, 3.5, { frame: STONE, fw: 0.45, out: 0.12, bars: [1, 1], arch: true, glass: GATE, bar: GATE, door: true, depth: 0.5 });
  put(south, GATE_AT, 3.6, 4.02, 4.24, 0.16, STONE);
  put(south, GATE_AT, 2.2, EAVES - 1.3, EAVES + 0.9, 0.12, FRIEZE); f.back(...at(south, GATE_AT), ...south.n, 2.2, EAVES, EAVES + 0.9, FRIEZE);

  // The short east end over the low neighbour: smooth and pale, only a few windows by the yard.
  wall(east, -drop, EAVES, BRICK); f.quad(PALE, V(C, EAVES), V(D, EAVES), V(D, DECK), V(Ci, DECK), [1, 0, 0]);
  for (let k = 0; k < 5; k++) window(east, east.len - 1.6, TOP_SILL - k * STOREY, 1.5, 0.9);

  // The yards: brick below, the top storey in pale green sheet up to the flat roof.
  for (const [q, w] of [[D, E], [E, F], [F, G], [b, a], [c, b], [d, c], [e, d], [a, e]]) {
    const y = edge(q, w); wall(y, -drop, EAVES - 2, BRICK); wall(y, EAVES - 2, DECK, YARD);
    const n = Math.floor(y.len / 2.4);
    for (let k = 0; k < 6; k++) for (let i = 0; i < n; i++) window(y, ((i + 0.5) / n) * y.len, k ? TOP_SILL + 0.2 - k * STOREY : EAVES - 1.3, k ? 1.9 : 1.3, 1.25);
  }
  wall(edge(G, H), EAVES - 6, EAVES, PALE); f.quad(PALE, V(G, EAVES), V(H, EAVES), V(Hi, DECK), V(G, DECK), [1, 0, 0]); // stands out above the house next door

  // Flat roofs: the street wing, the west end, the wing along the motorway, and the higher block between the yards.
  fan(ROOF, DECK, Ai, Bi, a, e); fan(ROOF, DECK, Bi, Ci, D, E, b, a); fan(ROOF, DECK, Ii, Ai, e, d); fan(ROOF, DECK, Ii, d, c, F, G, Hi);
  const lantern = [b, E, F, c]; f.walls(lantern, DECK - 2, MIDDLE, YARD); f.band(lantern, MIDDLE - 0.15, MIDDLE + 0.1, 0.25, VERD); fan(VERD, MIDDLE + 0.1, ...lantern);
  for (const [q, w] of [[Bi, a], [Ci, D]]) { const y = edge(q, w); put(y, y.len / 2, y.len, DECK, DECK + 0.6, 0.35, PALE); f.back(...at(y, y.len / 2), ...y.n, y.len, DECK, DECK + 0.6, PALE); } // fire walls
  // Two rows of skylights along the street, a lift house at the bend, fans over the motorway wing.
  const box = (w, t, back, wide, deep, high, hex, top) => {
    const r = [[-wide / 2, 0], [wide / 2, 0], [wide / 2, -deep], [-wide / 2, -deep]].map(([u, v]) => at(w, t + u, v - back));
    f.walls(r, DECK, DECK + high, hex); fan(top, DECK + high, ...r);
  };
  for (let i = 0; i < 4; i++) for (const back of [2.4, 6.2]) box(southW, 3.4 + i * 4.9, back, 2.6, 1.6, 0.55, PLANT, PANE);
  for (let i = 0; i < 8; i++) for (const back of [2.2, 6.4]) if (i || back < 3) box(south, 4 + i * 4.95, back, 2, 2.6, 0.55, PLANT, PANE);
  box(southW, 23.4, 3.4, 3.4, 4, 2.4, PALE, ROOF);
  for (let i = 0; i < 5; i++) box(north, 12 + i * 11, 6, 1.6, 1.2, 0.9, PLANT, PLANT);
}
