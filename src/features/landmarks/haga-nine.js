// Haga Nygata 9, on the corner of Västra Skansgatan: two floors of boards on a cellar storey of yellow brick.
// Read off a photo of the street (docs/reference/haga-nygata.md): the front there, boards that lie flat, a strip of upright ones with hatches under the eaves, the foot with its ledge, windows, the green door and the
// downpipe. Off the city's aerial photo: the roof of red sheet, a single slope up to the wall behind it, hipped over the corner, and its chimneys. Off the base map: the outline and the eaves.
// Guesses: the far half of the front, the cut corner, Västra Skansgatan and the wall to the yard, and how high the roof rises.
import { paint } from '../../core/landmark-kit.js';
import { front } from './haga-corners.js';
import { meet } from './haga-dragonen.js';
import { edge, off } from './linne-row.js';
import { at } from './school-jarntorget.js';

const flat = (h) => paint(h, 0);
const BOARDS = paint('#bab8ae', 'lap'), UPRIGHT = paint('#b3b1a6', 'battens'), TRIM = flat('#cbc7bb'), BRICK = paint('#9c886a', 'brick'), ROUGH = paint('#7d7870', 'rubble'), RED = paint('#95524c', 'copper'), RIM = flat('#8b4f49');
const SASH = flat('#69705e'), GREEN = paint('#5d7336', 'wood'), DARK = flat('#2b2d2b'), YELLOW = flat('#c79a45'), CHIM = paint('#a57a68', 'brick');
const O = [-703.2, 950.2], place = ([x, z]) => [x - O[0], z - O[1]], V = ([x, z], y) => [x, y, z];
// From its north-west corner round by the south; the fifth wall is the one against the house behind it.
const RING = [[-703.2, 950.2], [-705.2, 958.9], [-704.6, 959], [-704.2, 957.1], [-701.8, 957.7], [-691.5, 960.2], [-690.5, 956.1], [-692.8, 952.7]].map(place);
const FOOT = 1.35, STRIP = 7.35, EAVE = 8.35, TOP = 11.3, SILLS = [2.2, 5.2], OUT = 0.6, STEP = 2.05;

export default [{ name: 'Haga Nygata 9', at: [-698, 955], origin: O, heading: 0, door: place([-702.5, 949.7]), build: nine, fine: true }];

/** Height of the plane through three points over [x, z]. */
function plane([ax, ay, az], [bx, by, bz], [cx, cy, cz]) {
  const d = (bx - ax) * (cz - az) - (cx - ax) * (bz - az), gx = ((by - ay) * (cz - az) - (cy - ay) * (bz - az)) / d, gz = ((bx - ax) * (cy - ay) - (cx - ax) * (by - ay)) / d;
  return ([x, z]) => ay + gx * (x - ax) + gz * (z - az);
}

function nine(p, f, drop) {
  const E = RING.map((a, i) => edge(a, RING[(i + 1) % RING.length])), [west, , , , , east, cut, north] = E;
  for (const e of E) { const q = (hex, y0, y1) => f.quad(hex, V(e.a, y0), V(e.b, y0), V(e.b, y1), V(e.a, y1), [e.n[0], 0, e.n[1]]); q(BRICK, -drop, FOOT); q(BOARDS, FOOT, STRIP); q(UPRIGHT, STRIP, EAVE); }
  const ways = [north.len - 0.95], axes = [[north, [4, 3, 2, 1, 0].map((i) => ways[0] - i * STEP)], [cut, [cut.len / 2]], [east, [1.15, 3.15]], [west, []]];
  for (const [e, ts] of axes) {
    const F = front(f, e);
    for (const t of ts) {
      const door = e === north && ways.includes(t), o = { frame: TRIM, bar: SASH, bars: [1, 2], fw: 0.13, out: 0.05, depth: 0.12, lit: 0.45 };
      for (const y of door ? [SILLS[1]] : SILLS) { F.window(t, y, 0.95, 1.75, o); F.block(t, 1.35, y - 0.25, y - 0.13, 0.14, TRIM); F.block(t, 1.3, y + 1.88, y + 1.96, 0.09, TRIM); }
      F.window(t, STRIP + 0.2, 0.32, 0.5, { frame: TRIM, fw: 0.04, out: 0.02, bars: [0, 0], glass: DARK, depth: 0 });
      const g = p.ground(...at(e, t));
      if (!door) { const y = g + 0.15; if (y < 0.75) F.window(t, y, 0.8, FOOT - 0.15 - y, { frame: DARK, bar: DARK, bars: [1, 1], fw: 0.04, out: 0.01, lit: 0.15, depth: 0.12 }); continue; }
      // The green door: two leaves, a yellow lattice over them, all in a deep pale frame.
      const y = p.ground(...off(at(e, t), e.n, 0.5)) + 0.06, head = 3.05, high = 3.8;
      F.keep(t - 0.95, t + 0.95, -9, high + 0.2); F.block(t, 1.5, y - 0.6, high, 0.03, GREEN); for (const s of [-1, 1]) F.block(t + s * 0.82, 0.16, y - 0.6, high + 0.14, 0.1, TRIM); F.block(t, 1.8, high, high + 0.16, 0.12, TRIM); F.block(t, 1.5, head, head + 0.12, 0.08, GREEN);
      f.block(...at(e, t), ...e.n, 1.3, head + 0.18, high - 0.06, 0.04, DARK);
      const D = front(f.fine, e), P = (u, v) => { const [x, z] = off(at(e, t + u), e.n, 0.05); return [x, v, z]; }, w = high - head - 0.24;
      for (let i = -5; i < 5; i++) for (const s of [0, 1]) { const u = (i * 1.3) / 10, a = Math.max(-0.65, Math.min(0.65, u)), b = Math.max(-0.65, Math.min(0.65, u + w)); if (b - a < 0.05) continue; const h = (v) => head + 0.18 + (s ? w - (v - u) : v - u); f.fine.quad(YELLOW, P(a, h(a)), P(a + 0.03, h(a)), P(b, h(b)), P(b - 0.03, h(b)), [e.n[0], 0, e.n[1]]); }
      for (const s of [-1, 1]) for (let v = y + 0.25; v < head - 0.15; v += 0.17) if (Math.abs(v - y - 1) > 0.1) D.block(t + s * 0.35, 0.5, v, v + 0.1, 0.05, GREEN); // the slats of its leaves
      F.block(t, 0.03, y, head, 0.06, DARK);
    }
    for (const [y, h, d] of [[FOOT, 0.12, 0.13], [STRIP - 0.05, 0.1, 0.08]]) F.lines([y], h, TRIM, 0, e.len, d);
    if (e === west) continue;
    const n = Math.max(1, Math.round(e.len / 2)); // rough stone under the brick, following the ground, not before the cellar windows and the door
    for (let i = 0; i < n * 8; i++) { const t = ((i + 0.5) * e.len) / (n * 8), g = p.ground(...at(e, t)); if (!ts.some((q) => Math.abs(q - t) < (e === north && ways.includes(q) ? 0.95 : 0.5))) F.block(t, e.len / (n * 8), g - 1, g + 0.42, 0.07, ROUGH); }
  }
  f.drain(north, north.len - 0.12, -drop, EAVE - 0.25, { out: 0.1, hex: TRIM });

  // The roof: its ridge lies over the wall behind, level, as far as the middle of the house next door; the slopes meet on the hips over the corner.
  const pts = [off(east.a, east.n, OUT), meet(east, cut, OUT), meet(cut, north, OUT), off(north.b, north.n, OUT)], tip = V([0, 1].map((k) => (RING[4][k] + RING[5][k]) / 2), TOP), far = V(off(RING[1], west.n, 0.25), TOP), y = EAVE + 0.02, gutter = V(off(pts[3], west.n, 0.25), y), UP = [0, 1, 0], DOWN = [0, -1, 0];
  const lip = [V(pts[0], y), V(pts[1], y), V(pts[2], y), gutter];
  for (let i = 0; i < 3; i++) {
    const [a, b] = [lip[i], lip[i + 1]], e = [east, cut, north][i], under = (q) => [q[0], q[1] - 0.17, q[2]], wall = (v) => V(v, y - 0.17); f.tri(RED, a, b, tip, UP);
    f.quad(RIM, under(a), under(b), b, a, [e.n[0], 0, e.n[1]]); f.quad(TRIM, under(a), under(b), wall(e.b), wall(e.a), DOWN);
  }
  // Behind, the slope ends at the wall, which steps in towards the yard: H is its height over a corner.
  const H = plane(gutter, far, tip), back = [far, ...[2, 3, 4].map((i) => V(RING[i], H(RING[i]))), tip];
  for (let i = 0; i < 4; i++) f.tri(RED, gutter, back[i], back[i + 1], UP);
  const k = (TOP - EAVE) / west.len; // the end of the slope, over a gable of upright boards
  f.tri(UPRIGHT, V(west.a, EAVE), V(west.b, EAVE), V(west.b, TOP - 0.1), [west.n[0], 0, west.n[1]]);
  { const low = (q) => [q[0], q[1] - 0.2, q[2]]; f.quad(TRIM, low(gutter), low(far), far, gutter, [west.n[0], 0, west.n[1]]); f.quad(TRIM, low(gutter), low(far), V(west.b, TOP - 0.2), V(west.a, EAVE - 0.18), DOWN); }
  // The wall under the ridge, towards the yard and over the roof of the house next door.
  for (const i of [1, 2, 3, 4]) { const e = E[i], b = i === 4 ? [tip[0], tip[2]] : e.b, top = (q) => V(q, H(q) - 0.02); for (const s of [1, -1]) f.quad(UPRIGHT, V(e.a, EAVE), V(b, EAVE), top(b), top(e.a), [e.n[0] * s, 0, e.n[1] * s]); if (i > 1) { const low = (q) => V(off(q, e.n, 0.03), H(q) - 0.14), high = (q) => V(off(q, e.n, 0.03), H(q)); f.quad(TRIM, low(e.a), low(b), high(b), high(e.a), [e.n[0], 0, e.n[1]]); } }
  for (const [x, z] of [[-701.6, 955.6], [-697.4, 956.7]]) f.chimney(...place([x, z]), EAVE + k * 4, TOP + 0.9, 0.7, 0.9, CHIM);
}
