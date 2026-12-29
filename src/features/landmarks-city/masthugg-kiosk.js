// The grill kiosk at the north-eastern corner of Masthuggstorget: green boards, a red hipped roof with a small lantern on top that has a red cap of its own, and a red sign over the
// eaves towards the square. Outline and height: the map's. The look of the southern front: a photo of 2007 (docs/reference/masthuggstorget.md); the hatches in the other
// walls, which it does not show, are a guess, and the word on the sign is ours.
import { paint } from '../../core/landmark-kit.js';
import { capitals } from '../landmarks/stroke-letters.js';

const X = -1395.8, Z = 890.3, HW = 3.4, HD = 3.8, EAVES = 2.75, OUT = 0.55, RISE = 1.75, TOP = 0.75; // half its width and depth; TOP: half the lantern
const GREEN = paint('#869a68', 'battens'), RED = '#7f302c', DARK_RED = '#662420', FOOT = '#4d4c49', PALE = '#d9d7ce', DOOR = '#a9b98a', GLASS = paint('#39444a', 'paneLit'), WHITE = '#eceae2';

/** A flat piece that faces N, whichever way round its corners are given. */
const face = (p) => (hex, a, b, c, d, N) => {
  const u = b.map((v, i) => v - a[i]), w = c.map((v, i) => v - a[i]), out = (u[1] * w[2] - u[2] * w[1]) * N[0] + (u[2] * w[0] - u[0] * w[2]) * N[1] + (u[0] * w[1] - u[1] * w[0]) * N[2] > 0;
  p.tris(out ? [...a, ...b, ...c, ...a, ...c, ...d] : [...a, ...c, ...b, ...a, ...d, ...c], hex);
};

/** Four slopes from a rectangle to a smaller one. */
function hipped(quad, hw, hd, y0, tw, td, y1, hex) {
  for (const [a, b] of [[1, 1], [-1, 1], [-1, -1], [1, -1]].map((q, i, all) => [q, all[(i + 1) % 4]])) {
    const N = [(a[0] + b[0]) / 2, 0.5, (a[1] + b[1]) / 2];
    quad(hex, [a[0] * hw, y0, a[1] * hd], [b[0] * hw, y0, b[1] * hd], [b[0] * tw, y1, b[1] * td], [a[0] * tw, y1, a[1] * td], N);
  }
}

function build(p) {
  const quad = face(p), low = Math.min(...[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => p.ground(a * HW, b * HD))), top = EAVES, w = HW + OUT, d = HD + OUT, y = top + RISE;
  p.block(-HW + 0.04, HW - 0.04, low - 0.3, 0.18, -HD + 0.04, HD - 0.04, FOOT);
  p.block(-HW, HW, 0.18, top, -HD, HD, GREEN);
  p.block(-w, w, top, top + 0.16, -d, d, DARK_RED); // the edge of the roof
  hipped(quad, w, d, top + 0.16, TOP + 0.12, TOP + 0.12, y, RED);
  p.block(-TOP, TOP, y - 0.1, y + 0.32, -TOP, TOP, DARK_RED);
  hipped(quad, TOP + 0.18, TOP + 0.18, y + 0.32, 0.04, 0.04, y + 0.75, RED);
  quad(DARK_RED, [-TOP - 0.18, y + 0.32, -TOP - 0.18], [TOP + 0.18, y + 0.32, -TOP - 0.18], [TOP + 0.18, y + 0.32, TOP + 0.18], [-TOP - 0.18, y + 0.32, TOP + 0.18], [0, -1, 0]);
  // Hatches with a shelf: two to the street, two to the tram stop, one to the pavement in the west
  const hatch = (P, u, wide) => {
    const box = (u0, u1, y0, y1, d1, hex) => { const a = P(u0, 0), b = P(u1, d1); p.block(Math.min(a[0], b[0]), Math.max(a[0], b[0]), y0, y1, Math.min(a[1], b[1]), Math.max(a[1], b[1]), hex); };
    box(u - wide / 2 - 0.08, u + wide / 2 + 0.08, 1.02, 2.28, 0.05, WHITE); box(u - wide / 2, u + wide / 2, 1.1, 2.2, 0.06, GLASS);
    box(u - 0.03, u + 0.03, 1.1, 2.2, 0.075, WHITE); box(u - wide / 2 - 0.1, u + wide / 2 + 0.1, 0.96, 1.02, 0.3, PALE);
  };
  const EAST = (u, o) => [HW + o, u], WEST = (u, o) => [-HW - o, u], NORTH = (u, o) => [u, -HD - o];
  hatch(EAST, -1.7, 2.2); hatch(EAST, 1.3, 1.6); hatch(NORTH, -1.4, 1.8); hatch(NORTH, 1.4, 1.8); hatch(WEST, -1.2, 2);
  p.block(1.5, 2.45, 0.18, 2.2, HD, HD + 0.04, DOOR); p.block(1.62, 2.33, 1.35, 2.05, HD + 0.04, HD + 0.05, GLASS); // the door in the wall towards the square
  p.block(-1.7, 1.7, top + 0.2, top + 0.85, d - 0.25, d - 0.17, RED);
  p.block(-1.75, 1.75, top + 0.14, top + 0.2, d - 0.28, d - 0.14, DARK_RED);
  for (const x of [-1.2, 1.2]) p.block(x - 0.03, x + 0.03, top + 0.16, top + 0.8, d - 0.55, d - 0.25, FOOT);
  capitals({ quad }, (u, v, o) => [u, top + 0.35 + v, d - 0.17 + o], 'GRILL', 0.06, 0.01, WHITE);
}

/** Its outline stays in the list of houses: which shop comes where depends on all of them. */
export function addMasthuggKiosk({ replace, site }) {
  const ring = replace(X, Z, { keep: 32 });
  if (ring) site('Kiosk on Masthuggstorget', X, Z, 0.159, ring, build);
}
