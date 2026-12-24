// The curved block at Krokslätt: seven sections under low brown roofs, a ground floor with a red roof of its own that stands out towards the
// tracks. Outline, eaves and ground floor off the city's base map, roofs off its aerial photo of 2025, the walls to the street off a photo from the hill across
// the valley; docs/reference/krokslatt.md says what is a guess.
import { paint } from '../../core/landmark-kit.js';
import { edges } from './facade.js';
import { balconies, floors } from './buras-steps.js';
import { piece } from './lyckholms.js';

const BRICK = paint('#b0a183', 'brick'), CLAY = paint('#c0a08a', 0), TILES = paint('#7c6a5f', 'tile'), RED = paint('#b57862', 'copper'), WHITE = paint('#dad8cf', 0), STONE = paint('#8f8a80', 'granite'), DOOR = paint('#5d4a40', 0), GREY = paint('#a7a39c', 0);

// Corners along the street and along the garden, from the north; every pair is the wall between two sections.
const OUT = [[-20.2, -81.4], [-3.2, -60.9], [9.5, -39.1], [18.7, -15.6], [24.1, 9], [25.6, 34.2], [23.2, 59.1], [19.6, 72.8]];
const IN = [[-29.9, -73.3], [-13.7, -53.7], [-1.8, -33.4], [6.6, -11.8], [11.6, 10.8], [12.8, 34.2], [10.6, 56.8], [9.2, 62.2]];
const END = [[-4.2, 78.1], [-6.9, 65.8]]; // the short wing at the southern end
const SHOPS = [[[-15.3, -78.7], [-1.6, -62.2], [11.2, -40.3], [20.6, -16.5], [26, 8.5], [27.3, 29.8]], [[27.2, 37.7], [25.1, 59.3]]]; // the ground floor's outer wall, with a way in between
const BEHIND = [[[25.4, 29.9], [24.1, 9], [18.7, -15.6], [9.5, -39.1], [-3.2, -60.9], [-16.8, -77.4]], [[23.2, 59.1], [25.3, 37.5]]];

const PLAN = [...OUT, ...END, ...[...IN].reverse()], mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
// Closed for the bike on both sides of the footpath that runs through the house at z 34.
const NORTH = [...OUT.slice(0, 5), mix(OUT[4], OUT[5], 0.92), mix(IN[4], IN[5], 0.92), ...IN.slice(0, 5).reverse()], SOUTH = [mix(OUT[5], OUT[6], 0.08), ...OUT.slice(6), ...END, IN[7], IN[6], mix(IN[5], IN[6], 0.08)];
export default [{ name: 'Krokslätt, curved block', at: [1702, 2140], origin: [1690, 2171], heading: 0, door: [30, 10], solids: [NORTH, SOUTH], build }];

const pane = { frame: WHITE, bar: WHITE, fw: 0.07, out: 0.02, depth: 0.12, bars: [1, 0], lit: 0.3 };
const up = ([x, z], y) => [x, y, z];

function build(p, f, drop) {
  const E = 24.6, TOP = E + 2.5, UP = [0, 1, 0], ring = PLAN, W = edges(ring), rows = [0, 1, 2, 3, 4, 5, 6].map((i) => 6.8 + 2.6 * i), all = [4.2, ...rows], slabs = rows.map((y) => y - 0.72); // `all` = with the ground floor's windows
  f.walls(ring, -drop, E, BRICK); f.band(ring, E - 0.75, E - 0.05, 0.05, CLAY); f.band(ring, E - 0.05, E + 0.1, 0.35, GREY); f.band(ring, -drop, 3, 0.04, STONE);
  const mid = OUT.map((o, i) => mix(o, IN[i], 0.5)), corner = [13.4, 69.6], tail = [-0.6, 72.6]; mid[0] = mix(mid[0], mid[1], 0.22); mid[7] = corner;
  const lip = (q, i) => mix(mid[i], q, 1.05), face = (a, b, c, d) => f.quad(TILES, up(a, E + 0.1), up(b, E + 0.1), up(c, TOP), up(d, TOP), UP);
  for (let i = 0; i < 7; i++) { face(i ? lip(OUT[i], i) : OUT[0], lip(OUT[i + 1], i + 1), mid[i + 1], mid[i]); face(i ? lip(IN[i], i) : IN[0], lip(IN[i + 1], i + 1), mid[i + 1], mid[i]); }
  f.tri(TILES, up(OUT[0], E + 0.1), up(IN[0], E + 0.1), up(mid[0], TOP), UP); face(OUT[7], END[0], tail, corner); face(IN[7], END[1], tail, corner); f.tri(TILES, up(END[0], E + 0.1), up(END[1], E + 0.1), up(tail, TOP), UP);
  // The walls between the sections show as pale strips, on both fronts and over the roof.
  for (let i = 1; i < 7; i++) {
    for (const q of [OUT[i], IN[i]]) p.limb(up(lip(q, i), E + 0.25), up(mid[i], TOP + 0.15), 0.24, 0.24, CLAY, 4);
    for (const e of [W[i], W[17 - i]]) piece(p, e, 0, 0.9, 0, E - 0.1, 0.1, 0.06, CLAY);
  }
  for (let i = 0; i < 7; i++) {
    const street = W[i], yard = W[16 - i], n = Math.max(2, Math.round(street.len / 3)), P = (t, s) => mix(mix(OUT[i], OUT[i + 1], t), mix(IN[i], IN[i + 1], t), s);
    floors(f, street, n, rows, 1.55, 1.35, pane);
    if (i === 6) { floors(f, yard, 1, all, 1.4, 1.35, pane); continue; }
    const m = Math.round(yard.len / 3.1); floors(f, yard, m, rows, 1.55, 1.35, pane); f.row(yard, m, 4.2, 1.55, 1.35, { ...pane, skip: (k) => Math.abs(((k + 0.5) * yard.len) / m - yard.len + 3.6) < 2.1 }); balconies(p, yard, yard.len * 0.42, 7.6, slabs, WHITE);
    piece(p, yard, yard.len - 4.4, yard.len - 2.8, 2.4, 4.7, 0, 0.08, DOOR); piece(p, yard, yard.len - 4.8, yard.len - 2.4, 4.8, 5, 0, 1.3, GREY);
    // A room for lift and laundry on the street side of every roof but the last, and flues along the ridge.
    const box = [P(0.62, 0.06), P(0.84, 0.06), P(0.84, 0.44), P(0.62, 0.44)], B = edges(box); f.walls(box, E, TOP + 0.55, CLAY); p.prism(p.grow(box, 0.2), TOP + 0.5, TOP + 0.68, GREY, CLAY);
    if (B[0].len > 3) f.row(B[0], 2, E + 1.4, 1.3, 1, pane);
    for (const t of [0.3, 0.7]) { const [x, z] = P(t, 0.56); p.box(1.3, 1.4, 0.9, CLAY, x, TOP + 0.2, z); }
  }
  for (const e of [W[7], W[8], W[9]]) { const n = Math.round(e.len / 3.4); floors(f, e, n, all, 1.55, 1.35, pane); if (e !== W[8]) for (let i = 1; i < n; i += 3) balconies(p, e, ((i + 0.5) * e.len) / n, 3, slabs, WHITE); }
  floors(f, W[17], 3, all, 1.4, 1.35, pane);
  SHOPS.forEach((wall, k) => {
    const low = [...wall, ...BEHIND[k]], L = edges(low); f.walls(low, -drop, 5.7, BRICK); p.prism(p.grow(low, 0.2), 5.7, 5.95, RED, RED); f.band(low, -drop, 0.5, 0.05, STONE);
    for (const e of L.slice(0, wall.length - 1)) { const n = Math.round(e.len / 3.1); f.row(e, n, 1, 1.9, 1.7, { ...pane, bars: [2, 0], lit: 0.5 }); f.row(e, n, 3.9, 1.5, 1, pane); }
  });
}
