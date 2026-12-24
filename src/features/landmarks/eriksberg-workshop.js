// The workshop hall beside Sannegården's park: three bays of eleven curved north lights between brick walls, then a strip of glass, a red roof
// and a long sheet roof at the south end. Roof and outline after the city's aerial photos of 2015 to 2025 (looked at only), the height as
// measured. Guesses: how high the teeth stand, every window and gate. Local frame: +x along the north wall, y = 0 at the south front.
import { paint } from '../../core/landmark-kit.js';
import { LIT, edges, rect, wall } from './facade.js';

const BRICK = paint('#96705a', 'brick'), COPING = paint('#a5745c', 0), SHEET = paint('#a4aaa8', 'copper'), END = paint('#878e8b', 'copper'), RED = paint('#a9705c', 'roofing');
const PANE = paint('#54738a', 'paneLit'), STEEL = paint('#5b6163', 0), GATE = paint('#4d5a5e', 'wood');

const X = 32.3, Z = 45.9, H = 8.1;                    // half the width, half the length, the top of the walls
const BAYS = 3, TEETH = 11, Z0 = -Z + 0.8, Z1 = 27.6; // where the teeth begin and end
const GLASS = 31.3, BAND = 34.9;                      // where the strip of glass and the red roof end
const RISE = 2.3, RIDGE = H - 0.1, SEG = 5;

export default [{ name: 'Workshop hall, Eriksberg', at: [-2828, 242], origin: [-2828, 241.7], heading: 20.76, door: [0, Z + 1], build: hall }];

function hall(p, f, drop) {
  const foot = -drop - 0.5;
  for (const e of edges(rect(-X, X, -Z, Z))) {
    wall(f, e, foot, H, BRICK);
    const n = Math.round(e.len / 6.5), step = e.len / n;
    for (let i = 0; i < n; i++) {
      const at = (i + 0.5) * step / e.len, x = e.a[0] + (e.b[0] - e.a[0]) * at, z = e.a[1] + (e.b[1] - e.a[1]) * at, g = p.ground(x + e.n[0], z + e.n[1]);
      if (Math.abs(e.n[1]) > 0.5 && i === (n >> 1)) f.block(x, z, ...e.n, 4.4, g - 0.4, g + 4.4, 0.06, GATE);
      else f.window(x, z, ...e.n, g + 1.5, 3.4, 4, { frame: STEEL, fw: 0.08, out: 0.02, bars: [3, 3], bar: STEEL, depth: 0.2, lit: 0.4 });
    }
  }
  // The walls stand up to the ridges, round the hall and between the bays.
  const low = H - RISE, up = (x0, x1, z0, z1) => { p.block(x0, x1, low, H, z0, z1, BRICK); p.block(x0 - 0.05, x1 + 0.05, H, H + 0.07, z0, z1, COPING); };
  // The outer ones keep 0.3 m clear of the wall's face, for the windows set into it; the coping covers that.
  for (let i = 0; i <= BAYS; i++) { const x = -X + 0.55 + ((2 * X - 1.1) * i) / BAYS; up(x - 0.24, x + 0.24, -Z + 0.31, i % BAYS ? Z1 : BAND); }
  up(-X + 0.31, X - 0.31, -Z + 0.31, Z0);
  for (const s of [-1, 1]) p.block(s * X - (s > 0 ? 0.8 : 0.05), s * X + (s > 0 ? 0.05 : 0.8), H, H + 0.08, -Z - 0.05, BAND, COPING);
  p.block(-X, X, H, H + 0.08, -Z - 0.05, Z0, COPING);
  const across = (hex, z0, y0, z1, y1, n) => f.quad(hex, [-X, y0, z0], [X, y0, z0], [X, y1, z1], [-X, y1, z1], n);
  const pitch = (Z1 - Z0) / TEETH;
  for (let k = 0; k < TEETH; k++) {
    const z = Z0 + k * pitch, at = (s) => [low + (RIDGE - low) * Math.cos((s / SEG) * Math.PI / 2), z + (pitch * s) / SEG]; // from the ridge in the north down to the next light
    across(LIT, z, low, z, RIDGE, [0, 0, -1]);
    for (let s = 0; s < SEG; s++) { const [ya, za] = at(s), [yb, zb] = at(s + 1); across(SHEET, za, ya, zb, yb, [0, 1, 0.3]); }
  }
  across(PANE, Z1, low, GLASS, H + 0.1, [0, 1, -0.4]);
  across(RED, GLASS, H + 0.1, BAND, H + 0.1, [0, 1, 0]);
  across(END, BAND, H + 0.9, Z + 0.4, H + 0.05, [0, 1, 0.1]);
  across(BRICK, BAND, H + 0.1, BAND, H + 0.9, [0, 0, -1]);
  for (const s of [-1, 1]) f.tri(BRICK, [s * X, H, BAND], [s * X, H, Z], [s * X, H + 0.9, BAND], [s, 0, 0]);
}
