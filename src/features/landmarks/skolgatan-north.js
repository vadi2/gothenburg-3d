// Skolgatan next to the corner house of Haga Nygata: a smooth ochre house with a white glazed bay under red sheet, and a red-orange one under tiles, both of 1985 to 1986.
// Read off a photo of the street in the city's report on Skanstorget, 2022 (skanstorget-report in docs/reference/photos.md), scaled by the width of the street on the map: walls, colours, the ochre
// house's windows, bay, foot and pipes. Heights of the eaves: the city's survey. Roofs, chimneys and the wing in the yard: the city's aerial photo of 2025.
// Guesses: that the red-orange walls are plaster, where its windows and its door stand, the backs and the south gable.
import { paint } from '../../core/landmark-kit.js';
import { front, spread } from './haga-corners.js';
import { skin } from './haga-dragonen.js';
import { slab } from './haga-kanonen.js';
import { back, door, low, shell } from './linne-east.js';
import { bay, edge } from './linne-row.js';
import { at } from './school-jarntorget.js';

const flat = (h) => paint(h, 0), plaster = (h) => paint(h, 'ochre');
const RED = paint('#b0665a', 'copper'), TILE = paint('#b07c62', 'tile'), CHIM = paint('#a57a68', 'brick'), WHITE = flat('#e3e5e0'), OAK = paint('#6a3a2c', 'wood');
const V = ([x, z], y) => [x, y, z], O = [-514, 1030], place = ([x, z]) => [x - O[0], z - O[1]], ringOf = (list) => list.map(place), round = (ring) => ring.map((a, i) => edge(a, ring[(i + 1) % ring.length]));

// Every plan runs with the house on its left, from the south end of its front on Skolgatan.
const OCHRE = ringOf([[-512.3, 1030.7], [-508, 1011.2], [-519.4, 1009.1], [-523.2, 1028.1]]), WING = ringOf([[-519.4, 1009.1], [-525.6, 1007.9], [-526.7, 1012.3], [-520.3, 1013.9]]);
const ORANGE = ringOf([[-516.3, 1047.2], [-512.3, 1030.7], [-523.2, 1028.1], [-526.8, 1044.5]]);

export default [
  { name: 'Skolgatan, the ochre and the red-orange house', at: [-515, 1020], also: [[-519.5, 1037.7]], origin: O, heading: 0, door: place([-512.6, 1031]), build: (p, f, drop) => { ochre(p, f, drop); orange(p, f, drop); }, fine: true },
];

/** A house door, and no foot, joint or window in its place. */
function entry(p, F, t, hex) { (F.gaps ??= []).push([t, 1.6]); F.keep(t - 0.8, t + 0.8, -9, 2.9); door(p, F, t, 1.2, 2.75, { frame: hex, fw: 0.08, out: 0.02, glass: OAK, bar: hex }); }

function ochre(p, f, drop) {
  const eave = 10.3, WALL = plaster('#e2c48e'), GREY = flat('#a89f8e'), SASH = flat('#c9b48c'), E = shell(p, f, OCHRE, -drop, eave, [[5.4, 3.3]], { wall: WALL, foot: GREY, footTop: 1.1, roof: RED, party: [1, 3], over: 0.35 });
  const e = E[0], F = front(f, e), north = (t) => e.len - t, o = { frame: WALL, bar: SASH, fw: 0.05, out: 0.01, depth: 0.16, lit: 0.45 };
  const win = (t, y, w, h) => { F.window(north(t), y, w, h, { ...o, bars: [w > 0.8 ? 1 : 0, 1] }); F.block(north(t), w + 0.16, y - 0.07, y, 0.07, SASH); };
  for (const y of [4.55, 7.4]) for (const [t, w] of [[1.5, 1.05], [3.9, 0.75], [5.2, 0.75], [8, 1.05], [11.6, 1.05], [18.6, 0.75]]) win(t, y, w, 1.45);
  for (const [t, w] of [[1.5, 1.05], [3.9, 0.75], [5.2, 0.75], [11.4, 0.75], [13, 0.75]]) win(t, 1.75, w, 1.35);
  win(8, 2.3, 0.5, 0.5);
  // The bay over the two upper floors, glass from its breast to its top.
  const m = north(15.7), B = bay(f, e, m - 1.2, m + 1.2, 0.75), y0 = 3.75, y1 = 9.35;
  for (const [w, width] of [[B.face, 1.95], [B.left, 0.5], [B.right, 0.5]]) {
    f.quad(WHITE, V(w.a, y0), V(w.b, y0), V(w.b, y1), V(w.a, y1), [w.n[0], 0, w.n[1]]);
    for (const y of [4.6, 7.4]) front(f, w).window(w.len / 2, y, width, 1.65, { frame: WHITE, bar: WHITE, fw: 0.05, out: 0.02, depth: 0.05, lit: 0.45, bars: [width > 1 ? 2 : 0, 0] });
  }
  F.keep(m - 1.2, m + 1.2, y0, y1); p.prism(B.ring, y0 - 0.08, y0, WHITE, WHITE); p.prism(p.grow(B.ring, 0.08), y1, y1 + 0.1, RED, RED);
  entry(p, F, m, WALL); skin(p, f, F, { band: 0, eave: 0, joint: null }); for (const t of [0.2, e.len - 0.2]) F.drain(t, -drop, eave - 0.3, WHITE, 0.12);
  back(f, E, [2], [1.3, 4.55, 7.4], { frame: WALL, bar: SASH });
  // The wing in the yard, one slope down from the wall.
  const W = round(WING), h = 7.6, top = 9.4; f.walls(WING, -drop, h, WALL);
  slab(f, RED, V(W[1].a, h), V(W[1].b, h), V(W[3].a, top), V(W[3].b, top));
  for (const [q, a, b] of [[W[0], h, top], [W[2], h, top]]) f.tri(WALL, V(q.a, h), V(q.b, h), q === W[0] ? V(q.a, b) : V(q.b, b), [q.n[0], 0, q.n[1]]);
  back(f, W, [1], [1.3, 4.55], { frame: WALL, bar: SASH }); f.chimney(...place([-515.5, 1012.5]), eave + 2.4, eave + 4.2, 0.9, 0.7, CHIM);
}

function orange(p, f, drop) {
  const eave = 10.8, WALL = plaster('#bf6f49'), SASH = flat('#d9cdb8'), DIM = flat('#8f523a'), E = shell(p, f, ORANGE, -drop, eave, [[5.3, 3.4]], { wall: WALL, roof: TILE, party: [1, 3], over: 0.35 });
  const e = E[0], F = front(f, e), ts = spread(0.5, e.len - 0.5, 5), o = { frame: WALL, bar: SASH, fw: 0.05, out: 0.01, depth: 0.16, lit: 0.45, bars: [1, 1] };
  ts.forEach((t, i) => {
    for (const y of [4.7, 7.6]) { F.window(t, y, 1.15, 1.5, o); F.block(t, 1.3, y - 0.07, y, 0.07, DIM); }
    if (i === 2) return entry(p, F, t, WALL); const y = low(p, e, t, 1.6); F.window(t, y, 1.15, 3.1 - y, o); F.block(t, 1.3, y - 0.07, y, 0.07, DIM);
  });
  skin(p, f, F, { band: 0, eave: 0, joint: null }); F.drain(0.2, -drop, eave - 0.3, WHITE, 0.12);
  back(f, E, [2, 3], [1.4, 4.7, 7.6], { frame: WALL, bar: SASH }); f.chimney(...place([-519.8, 1036.8]), eave + 2.4, eave + 4.3, 0.9, 1.4, CHIM);
}
