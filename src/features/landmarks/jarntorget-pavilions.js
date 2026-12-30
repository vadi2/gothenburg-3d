// The two small houses on Järntorget, twins of 1924 and 1925 (Hugo Jahnke), one built as a kiosk, the other as a taxi station: grey plaster under a very low
// roof of pale sheet that reaches far out, at both ends carried by round columns.
// Outline and eaves: the city's base map. Roof: its aerial photo of 2025. Fronts: a photo of the western house's north side from 2026 and a postcard of the 1930s that shows
// the eastern one from the south, both only looked at. Guesses: the end walls, and that the two are alike today; signs are left out.
import { paint } from '../../core/landmark-kit.js';
import { arch, rect } from './facade.js';
import { under } from './haga-dragonen.js';

const PLASTER = paint('#8f918a', 'ochre'), FOOT = paint('#77787a', 'granite'), BEAM = paint('#4b5450', 0), LIP = paint('#6f7876', 0), SHEET = paint('#c3cbc7', 'copper'), STONE = paint('#9b9d9a', 0);
const WHITE = paint('#e2e4e0', 0), LEAF = paint('#d3d6d1', 'wood'), BOX = paint('#8d9592', 0), SLAT = paint('#59605d', 0);

// x to the east along the square's north side, z to the south, from the middle of the house.
const X = 3.05, Z = 3.6, POST = 3.68, BEAMS = 3.85, EDGE = 4.07; // walls, columns, the beam over them, the eaves
const HEAD = 2.62, EAVE = 3; // underside of the beam, the edge of the roof
const BODY = rect(-X, X, -Z, Z), POSTS = [-1, 1].flatMap((a) => [-1, 1].map((b) => [a * POST, b * (Z - 0.1)]));

const pavilion = (name, x, z) => ({ name, at: [x, z], origin: [x, z], heading: 11.2, sea: 2.5, door: [0, Z + 0.3], fine: true, open: true, roofs: [{ ring: rect(-EDGE, EDGE, -EDGE, EDGE), under: HEAD, top: EAVE + 0.7 }], solids: [BODY, ...POSTS.map(([a, b]) => rect(a - 0.2, a + 0.2, b - 0.2, b + 0.2))], build });
export default [pavilion('Western pavilion, Järntorget', -837.1, 822.4), pavilion('Eastern pavilion, Järntorget', -804.95, 816.25)];

function build(p, f, drop) {
  f.walls(BODY, -drop - 0.5, 0.18, FOOT); f.walls(BODY, 0.18, HEAD, PLASTER);
  for (const [x, z] of POSTS) p.lathe([[0.21, -drop - 0.3], [0.21, 0.1], [0.18, 2.42], [0.24, 2.5], [0.24, HEAD]], 14, STONE, x, 0, z);
  roof(p, f);

  const white = { frame: WHITE, bar: WHITE, fw: 0.07, out: 0.03, depth: 0.14, lit: 1 };
  // To the tramway: a wide opening full of goods between two arched windows
  f.door(0, -Z, 0, -1, 2.3, 2.5, { frame: BEAM, bar: BEAM, bars: [2, 0], fw: 0.1, out: 0.03, depth: 0.4, lit: 1 });
  for (const x of [-2.1, 2.1]) f.window(x, -Z, 0, -1, 0.35, 1, 1.95, { ...white, arch: true, bars: [2, 4] });
  // To the fountain: an arched door between two rings in the plaster
  f.door(0, Z, 0, 1, 2.5, 1.2, { ...white, glass: LEAF, arch: 0.4, bars: [1, 0], panes: true, fan: true, door: true });
  for (const x of [-1.85, 1.85]) arch(f.fine, PLASTER, [x, Z, 0, 1], 1.55, 0.36, 0.09, 0.04, 20, 0, Math.PI * 2);
  for (const s of [-1, 1]) f.window(s * X, 0, s, 0, 0.35, 1, 1.95, { ...white, arch: true, bars: [2, 4] });
}

/** A dark beam on the columns, a broad edge of sheet, and inside it a low hipped field with standing seams. */
function roof(p, f) {
  const beam = rect(-BEAMS, BEAMS, -BEAMS, BEAMS), edge = rect(-EDGE, EDGE, -EDGE, EDGE), top = EAVE + 0.09, I = 3.4, foot = top + 0.13, ridge = foot + 0.5, R = 1.3;
  f.walls(beam, HEAD, 2.78, BEAM); under(f, BEAM, HEAD, ...beam);
  f.walls(edge, 2.78, top, LIP); under(f, BEAM, 2.78, ...edge);
  f.slope(edge, rect(-I, I, -I, I), top, top + 0.05, SHEET); f.walls(rect(-I, I, -I, I), top + 0.05, foot, LIP);
  for (const s of [-1, 1]) {
    f.quad(SHEET, [-I, foot, s * I], [I, foot, s * I], [R, ridge, 0], [-R, ridge, 0], [0, 1, s * 0.15]);
    f.tri(SHEET, [s * I, foot, -I], [s * I, foot, I], [s * R, ridge, 0], [s * 0.2, 1, 0]);
    for (let x = -2.8; x <= 2.81; x += 0.7) { const t = Math.min(1, (I - Math.abs(x)) / (I - R)); f.fine.quad(LIP, [x - 0.02, foot + 0.02, s * I], [x + 0.02, foot + 0.02, s * I], [x + 0.02, foot + (ridge - foot) * t + 0.02, s * I * (1 - t)], [x - 0.02, foot + (ridge - foot) * t + 0.02, s * I * (1 - t)], [0, 1, 0]); }
  }
  p.box(1, 1.9, 1.1, BOX, -0.3, ridge + 0.5, 0);
  for (let y = 0; y < 6; y++) for (const s of [-1, 1]) f.fine.block(-0.3, s * 0.55, 0, s, 0.8, ridge + 0.35 + y * 0.16, ridge + 0.4 + y * 0.16, 0.03, SLAT);
}
