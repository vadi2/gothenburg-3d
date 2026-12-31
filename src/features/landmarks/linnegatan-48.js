// Linnégatan 48: a house with its whole front in rough limestone, paler above the string course and browner below it, arches of brown stone, black windows.
// Measured in three photographs from the street of November 2024 and April 2025: floors, windows, the bay with its pointed gable and one slanting side, the broad
// glazed gateway in the south. The bay lies where the roof edge on the base map has it. Trees hide much of the top floors: their windows follow the ones below. Guesses: the
// ground floor under the awning, the slope of the roof, the yard and its wing. The shops' signs are left out. `y` is counted from 10 m in the game, 12 m over the sea.
import { paint } from '../../core/landmark-kit.js';
import { awning } from './corner-turrets.js';
import { at } from './facade.js';
import { front } from './haga-corners.js';
import { back, low, shell } from './linne-east.js';
import { edge, gable, ledge, off, rail } from './linne-row.js';
import { rod } from './on-wall.js';
import { arch, field } from './two-bricks.js';

const plaster = (h) => paint(h, 'ochre'), flat = (h) => paint(h, 0);
const LIME = paint('#908a7e', 'rubble'), BROWN = paint('#837668', 'rubble'), WEDGE = paint('#846d5b', 'granite'), SILL = paint('#a59c8e', 'granite'), FOOT = paint('#9a9289', 'granite');
const SASH = flat('#241f1d'), ROOF = paint('#7d8a94', 'copper'), YARD = plaster('#c6bda9'), IRON = flat('#232527'), PIPE = flat('#4a3a34'), CLOTH = flat('#c9c6c0'), CHIMNEY = paint('#8d6a5e', 'brick');

// From the front's north end south along the street, and round the back; the wing in the yard.
const PLAN = [[0, 0], [3.4, 15.8], [16.5, 13], [13, -2.8]], WING = [[29.4, -6.4], [13, -2.8], [14.5, 3.9], [30.9, 0.5]], M = edge(PLAN[0], PLAN[1]);
const SILLS = [0, 1, 2, 3, 4].map((k) => 4.35 + k * 3.65), EAVE = 21.3, STRING = 7, CROWN = 22.4;
/** The bay: its square northern corner, the end of its front and the end of its slanting side, along the front. */
const [T0, T1, T2] = [5.9, 10.2, 11.2], OUT = 1.2, RING = [off(at(M, T0), M.n, -0.4), off(at(M, T0), M.n, OUT), off(at(M, T1), M.n, OUT), at(M, T2), off(at(M, T2), M.n, -0.4)], FACE = edge(RING[1], RING[2]), SLANT = edge(RING[2], RING[3]);
const FENCE = edge(off(at(M, 0.4), M.n, 3), off(at(M, 11.6), M.n, 3));

export default [{ name: 'Linnégatan 48', at: [-835, 1443], origin: [-842.4, 1436.2], heading: 0, door: at(M, 14.2), sea: 12, build, fine: true, solids: [RING, [FENCE.a, FENCE.b, off(FENCE.b, M.n, -0.25), off(FENCE.a, M.n, -0.25)]] }];

function build(p, f, drop) {
  const E = shell(p, f, PLAN, -drop, EAVE, [[1.6, 3.9], [6.4, 5.2]], { wall: LIME, side: YARD, foot: YARD, footTop: 1, roof: ROOF, party: [1, 3], yard: [2], open: [0], over: 0.3 }), g = f.fine ?? f;
  const W = shell(p, f, WING, -drop, EAVE - 0.2, [[3.35, 2]], { wall: YARD, roof: ROOF }), yard = { frame: YARD, bar: SASH }; back(f, W, [2, 3], SILLS, yard); back(f, [edge(W[2].a, at(W[2], 11.1))], [0], [1.2], yard); back(f, [edge(E[2].a, at(E[2], 9))], [0], [1.2, ...SILLS], yard); // the rest of the yard wall is behind the wing
  for (const [hex, y0, y1] of [[FOOT, -drop, 0.95], [BROWN, 0.95, STRING], [LIME, STRING, EAVE]]) field(f, M, hex, 0, M.len, y0, y1);
  for (const [hex, y0, y1] of [[FOOT, -drop, 0.95], [BROWN, 0.95, STRING], [LIME, STRING, CROWN]]) f.walls(RING, y0, y1, hex);
  ledge(f, M, STRING, STRING + 0.2, 0.12, SILL); f.band(RING, STRING, STRING + 0.2, 0.12, SILL); ledge(f, M, EAVE - 0.3, EAVE, 0.25, SILL); f.band(RING, CROWN - 0.25, CROWN, 0.12, SILL); p.prism(RING, CROWN - 0.05, CROWN, SILL);
  gable(f, FACE, FACE.len / 2, CROWN, [[0, FACE.len / 2], [4.5, 0.14], [4.6, 0]], LIME, SILL, ROOF, 7);

  const F = front(f, M), B = front(f, FACE), S = front(f, SLANT), o = { frame: SASH, bar: SASH, fw: 0.05, out: 0.025, depth: 0.3, lit: 0.4 };
  /** Window with its sill and, over an arched head, a ring of brown stones; `rise` = height of the arch, 0 = straight under a flat stone. */
  const win = (H, t, y, w, h, rise, bars = [w > 0.8 ? 1 : 0, 1]) => {
    H.window(t, y, w, h, { ...o, bars, arch: rise || false }); H.block(t, w + 0.3, y - 0.2, y - 0.02, 0.14, SILL);
    if (rise) arch(g, H.e, t, y + h - rise, w, rise, 0.36, WEDGE, 0.03); else field(g, H.e, WEDGE, t - w / 2 - 0.2, t + w / 2 + 0.2, y + h, y + h + 0.34, 0.03);
  };
  const m = FACE.len / 2;
  SILLS.forEach((y, k) => {
    const round = k === 1 || k === 2;
    win(F, 1.35, y, 0.85, 1.95, round ? 0.42 : k ? 0 : 0.18); const step = k && k < 4 ? 0.75 : 0; win(F, 3.35, y - step, 0.95, 1.95 + step, round ? 0.47 : k ? 0 : 0.2);
    if (step) rail(f, M, 3.35, y - step - 0.12, 0.95, 0.95);
    if (!k) win(B, m, y, 1.45, 2.05, 0.35, [1, 1]); else for (const s of [-1, 1]) win(B, m + s * 0.78, y, 0.92, 1.9, k === 1 ? 0.46 : k === 2 ? 0.3 : 0);
    win(S, SLANT.len / 2, y - 0.2, 0.62, 1.95, 0);
    win(F, 12.6, y, 1.05, 1.95, k === 1 ? 0.52 : k ? 0 : 0.2); win(F, 14.85, y, k ? 1.12 : 1.4, 2, round ? 0.56 : k ? 0 : 0.25);
  });
  arch(g, FACE, m, SILLS[2] + 1.35, 2.6, 1.3, 0.4, WEDGE, 0.045); win(B, m, 23.1, 0.95, 1.75, 0.47);

  // street level: a shop under an awning, an arched shop window in the bay, a door in its slanting side, the gateway behind glass
  const shop = { ...o, shop: true, lit: 0.8, bars: [1, 0] }; for (const [t, w] of [[1.35, 1.1], [3.35, 1.25]]) { const y = low(p, M, t); F.window(t, y, w, 2.75 - y, shop); }
  awning(f, at(M, 2.45), M.n, 4, 2.95, 3.55, 1.2, CLOTH);
  B.window(m, 1.15, 1.45, 1.7, { ...shop, bars: [0, 0], arch: 0.55 }); arch(g, FACE, m, 2.3, 1.45, 0.55, 0.36, WEDGE); B.block(m, 1.8, 0.95, 1.13, 0.16, SILL);
  { const y = p.ground(...at(SLANT, SLANT.len / 2)) + 0.12; S.window(SLANT.len / 2, y, 0.9, 2.95 - y, { ...o, bars: [0, 2], lit: 0.6 }); }
  { const y = p.ground(...at(M, 14.2)) + 0.05; F.window(14.2, y, 3, 3.6 - y, { ...shop, bars: [4, 4], arch: 1.1, depth: 0.45, lit: 0.55 }); arch(g, M, 14.2, 2.5, 3, 1.1, 0.5, WEDGE); }

  for (const t of [2.4, 13.6]) f.dormer(...off(at(M, t), M.n, -0.35), ...M.n, EAVE + 0.75, 1.1, 1.4, 1.4, ROOF, ROOF, { bar: SASH, frame: ROOF, depth: 0 });
  for (const t of [0.8, 15.4]) f.chimney(...off(at(M, t), M.n, -6.5), EAVE + 4.6, EAVE + 6.6, 1.4, 0.8, CHIMNEY); for (const t of [0.2, 5.7, 15.95]) F.drain(t, -drop, EAVE - 0.3, PIPE, 0.11);

  // iron fence on a low kerb in front of the shop and the bay
  const n = Math.round(FENCE.len / 0.16), P = (t, y) => { const [x, z] = off(at(FENCE, t), M.n, -0.12); return [x, p.ground(x, z) + y, z]; };
  for (let i = 0; i < 6; i++) { const a = (FENCE.len * i) / 6, b = a + FENCE.len / 6, q = [at(FENCE, a), at(FENCE, b), off(at(FENCE, b), M.n, -0.25), off(at(FENCE, a), M.n, -0.25)], top = Math.max(P(a, 0)[1], P(b, 0)[1]) + 0.22; f.walls(q, top - 1.2, top, FOOT); p.prism(q, top - 0.04, top, FOOT); }
  for (const y of [0.4, 0.92]) for (let i = 0; i < 6; i++) rod(g, P((FENCE.len * i) / 6, y), P((FENCE.len * (i + 1)) / 6, y), 0.018, IRON);
  for (let i = 0; i <= n; i++) { const t = (FENCE.len * i) / n; rod(g, P(t, 0.2), P(t, i % 12 ? 1.05 : 1.3), i % 12 ? 0.011 : 0.028, IRON); }
}
