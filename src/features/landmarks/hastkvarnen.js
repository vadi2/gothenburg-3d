// The block Hästkvarnen, Ekelundsgatan between Kungsgatan and Drottninggatan: three office houses in a row, described in the city museum's "Moderna Göteborg: Centrum" (p. 204).
// South: six floors behind slabs of pale stone (Nils Einar Eriksson, 1964). Middle: a car park and offices behind bare concrete, on round pillars (the same, 1965).
// North: ten floors of yellow brick with windows from end to end and a round corner with copper (Lund & Valentin, 1964).
// Local frame: x east, z south, both from the corner of Kungsgatan. Heights are written as metres above the sea; Y() takes them to the model's own. See docs/reference/otterhallan.md.
import { paint } from '../../core/landmark-kit.js';
import { along, DOWN, field, ledge, moved, range, UP } from './boards.js';
import { edges, lid } from './facade.js';
import { counter } from './haga-dragonen.js';
import { ribbons } from './ribbons.js';

const STONE = paint('#b8ab99', 'ochre'), CONCRETE = paint('#a89f90', 'ochre'), BRICK = paint('#bca985', 'brick'), COPPER = paint('#8fb5a3', 'copper'), RIM = paint('#d9d8d2', 0), FRAME = paint('#59605f', 0);
const DARK = paint('#262a2c', 'pane'), SHOP = paint('#3a464c', 'paneLit'), GRILLE = paint('#6f7473', 0), SLAT = paint('#4d5252', 0), PALE = paint('#c6cbc9', 'roofing'), SLATE = paint('#4b535a', 'roofing'), BLUE = paint('#5d6d79', 'roofing');
const SOLAR = paint('#20262f', 0), WHITE = paint('#e6e5e0', 0), RED = paint('#a46b66', 'paving'), SOFFIT = paint('#8d877c', 0), PILLAR = paint('#b9b2a5', 'smooth'), PLANT = paint('#d3d2cc', 0);

const O = [-338.8, 396.8], SEA = 10, Y = (s) => s - SEA;
const L = (...q) => q.map(([x, z]) => [x - O[0], z - O[1]]);
const [S, SE, SW, YS, YE, YN, NE] = L([-337.9, 395.5], [-338.8, 396.8], [-362.8, 407.8], [-370.3, 391.8], [-356.7, 385.3], [-360.8, 347.6], [-343.9, 342.3]);
const [PS, PN, PW, PQ] = L([-341.5, 341.2], [-346.1, 282.5], [-365.1, 286.4], [-358.6, 346.9]);
const ARC = range(6).map((i) => { const a = (Math.PI * i) / 10; return [-360.6 + 5.4 * Math.sin(Math.PI / 2 - a), 231.6 - 5.5 * Math.cos(Math.PI / 2 - a)]; }); // the round corner, from the east wall to the north wall
const [BS, BW, B1, B2, B3, B4, B5, ...R] = L([-347.6, 282.7], [-368.1, 287.1], [-374.1, 249.3], [-376.1, 247.4], [-406.9, 245.8], [-406.7, 227], [-402.4, 223.1], ...ARC);
const wall = (a, b) => { const len = Math.hypot(b[0] - a[0], b[1] - a[1]); return { a, b, len, n: [-(b[1] - a[1]) / len, (b[0] - a[0]) / len] }; }; // with the house on the left hand on the way from a to b, so the outline runs from south to east to north
const out = (a, b) => { const e = wall(a, b); return { P: along(e), e, len: e.len }; };

function build(p, f, drop) {
  const foot = -drop;
  const flat = (hex, ring, s) => { const c = ring.reduce((q, [x, z]) => [q[0] + x / ring.length, q[1] + z / ring.length], [0, 0]); lid(f, ring, c, Y(s), hex); };
  const quad = (hex, x0, x1, z0, z1, s) => f.quad(hex, [x0, Y(s), z0], [x1, Y(s), z0], [x1, Y(s), z1], [x0, Y(s), z1], UP);
  const rim = (hex, a, b, s, d = 0.12) => { const w = out(a, b); ledge(f, w.P, hex, -d, w.len + d, Y(s - 0.3), Y(s + 0.12), d, -0.25); f.back(...[(a[0] + b[0]) / 2 - w.e.n[0] * 0.25, (a[1] + b[1]) / 2 - w.e.n[1] * 0.25], ...w.e.n, w.len, Y(s - 0.5), Y(s + 0.12), hex); };
  const face = (a, b, hex, s1, rows, s0 = null, seed = 1) => { const w = out(a, b); ribbons(f, w.P, w.len, s0 === null ? foot : Y(s0), Y(s1), hex, rows.map((r) => ({ hex: hex, ...r, y: Y(r.y), to: r.to ?? w.len - (r.from ?? 0) })), seed); return w; };
  const shopfront = (w, from, to, s0, s1, bay) => { // glass between posts, from the pavement up
    const n = Math.max(1, Math.round((to - from) / bay)), b = (to - from) / n;
    for (let i = 0; i < n; i++) { ledge(f, w.P, FRAME, from + b * i, from + b * (i + 1), foot, Y(s1), 0.05); field(f, w.P, SHOP, from + b * i + 0.12, from + b * (i + 1) - 0.12, Y(s0), Y(s1) - 0.15, 0.07); }
  };

  // South: slabs of pale stone, windows an arm's length apart. Along Ekelundsgatan the street climbs three metres, so the rows of the lower floors begin where the ground lets them.
  const four = [{ y: 15.9, h: 1.95, step: 1.39, post: 0.55, from: 0.5 }, { y: 19.75, h: 1.6, step: 1.39, post: 0.55, from: 0.5 }, { y: 22.8, h: 1.55, step: 1.39, post: 0.55, from: 0.5 }];
  const south = face(SW, SE, STONE, 27, [{ y: 11.6, h: 1.55, from: 9, to: 25.9, step: 1.7, post: 0.12, hex: FRAME, pair: 3 }, ...four], null, 3);
  shopfront(south, 1, 25.6, 6.8, 11.2, 3.1); ledge(f, south.P, WHITE, 6, 19.5, Y(13.5), Y(13.8), 1.7);
  face(SE, S, STONE, 27, [], null);
  const east = face(S, NE, STONE, 27, [{ y: 12.9, h: 1.75, step: 1.5, post: 0.4, from: 7 }, ...four], null, 5);
  shopfront(east, 1.2, 18, 7.6, 10.7, 3.4); shopfront(east, 22, 40, 9.6, 12.1, 3.6); ledge(f, east.P, RED, 23, 33, Y(12.2), Y(12.35), 1.3);
  rim(RIM, SW, SE, 27); rim(RIM, S, NE, 27);
  { // the plant on the roof behind a dark grille at the northern end
    ledge(f, east.P, GRILLE, east.len - 8.5, east.len - 0.3, Y(18.6), Y(28.2), 0.5);
    for (let t = east.len - 8.2; t < east.len - 0.5; t += 0.55) ledge(f, east.P, SLAT, t, t + 0.12, Y(18.7), Y(28.1), 0.58, 0.5);
  }
  flat(PALE, [SW, SE, S, NE, L([-356, 345])[0], L([-353, 383])[0], L([-366, 389.6])[0]], 26.75);
  const [t1, t2, t3, t4, t5] = L([-364.6, 403.96], [-343.2, 394.6], [-342.9, 391.5], [-347.6, 350], [-352.4, 350]); // the floor set back behind a terrace
  for (const [a, b, seed] of [[t1, t2, 7], [t2, t3, 8], [t3, t4, 9]]) { face(a, b, STONE, 31, [{ y: 28, h: 1.6, step: 1.39, post: 0.5, from: 0.4 }], 26.7, seed); rim(RIM, a, b, 31); }
  const rear = (n, y0, o = {}) => range(n).map((k) => ({ y: y0 + 3.1 * k, h: 1.5, step: 1.5, post: 0.35, from: 1, ...o }));
  for (const [a, b, n, y0, seed] of [[NE, YN, 0, 0, 1], [YN, YE, 3, 22, 11], [YE, YS, 3, 22, 12], [YS, t1, 5, 16, 13]]) face(a, b, BRICK, 31, rear(n, y0), null, seed);
  face(t1, SW, BRICK, 27, []);
  for (const [a, b] of [[t4, t5], [t5, YN]]) { const w = out(a, b); field(f, w.P, BRICK, 0, w.len, Y(26.7), Y(31)); }
  flat(PALE, [NE, t4, t5, YN], 26.74); flat(PALE, [PS, NE, YN, PQ], 26.72);
  flat(PLANT, [YS, YE, t3, t2, t1], 31); flat(PALE, [YE, YN, t5, t4, t3], 31.02);
  { // the western half of the long roof stands a storey higher
    const [a, b, c, d] = L([-360.2, 352], [-352.6, 352], [-349.4, 384], [-356.8, 384]);
    f.walls([a, b, c, d], Y(31), Y(34.2), PLANT); flat(PALE, [a, b, c, d], 34.2);
  }

  // Middle: decks behind belts of bare concrete. The ground floor stands back behind round pillars.
  const mid = out(PS, PN), deck = (y, o) => ({ y, h: 1.35, step: 2.6, post: 0.16, hex: CONCRETE, lit: 0.1, ...o });
  ribbons(f, mid.P, mid.len, Y(13.5), Y(29), CONCRETE, range(5).map((k) => ({ ...deck(Y(14.9 + 2.85 * k)), from: 0.4, to: mid.len - 0.4 })), 21);
  field(f, mid.P, STONE, 0, mid.len, foot, Y(13.5), -3); shopfront({ P: moved(mid.P, -3) }, 1, mid.len - 1, 10.3, 13.1, 4.2);
  f.quad(SOFFIT, mid.P(0, Y(13.5), 0), mid.P(mid.len, Y(13.5), 0), mid.P(mid.len, Y(13.5), -3), mid.P(0, Y(13.5), -3), DOWN);
  for (const [t, s] of [[0, 1], [mid.len, -1]]) f.quad(STONE, mid.P(t, foot, 0), mid.P(t, foot, -3), mid.P(t, Y(13.5), -3), mid.P(t, Y(13.5), 0), mid.P.u.map((v) => v * s));
  f.quad(STONE, mid.P(mid.len, foot, 0), mid.P(mid.len, foot, -3), mid.P(mid.len, Y(13.5), -3), mid.P(mid.len, Y(13.5), 0), mid.P.u);
  range(10).forEach((i) => { const [x, , z] = mid.P(2.4 + (i * (mid.len - 4.8)) / 9, 0, -0.75); f.walls(range(9).map((k) => [x + 0.34 * Math.cos((k * Math.PI) / 4.5), z + 0.34 * Math.sin((k * Math.PI) / 4.5)]), foot, Y(13.5), PILLAR); });
  for (const [a, b] of [[NE, PS], [PN, BS]]) { const w = out(a, b); field(f, w.P, CONCRETE, 0, w.len, foot, Y(29)); }
  rim(CONCRETE, PS, PN, 29, 0.1);
  const [m1, m2] = L([-346.6, 341.5], [-351, 283.6]);
  face(PQ, m1, CONCRETE, 38, [], 27); face(m1, m2, CONCRETE, 38, range(3).map((k) => deck(30 + 2.9 * k, { h: 1.5, step: 1.8, from: 0.4, lit: 0.35 })), 28.8, 23); face(m2, PW, CONCRETE, 38, [], 31);
  face(PW, PQ, CONCRETE, 38, range(5).map((k) => deck(23.4 + 2.9 * k, { from: 0.5 })), null, 24);
  flat(PLANT, [PS, PN, m2, m1], 28.75);
  for (const [z0, z1] of [[285, 287], [303, 305.5], [325, 328]]) { const k = (z0 - 282.5) / 58.7, x = -346.1 + 4.6 * k - O[0]; quad(DARK, x - 3.2, x - 0.6, z0 - O[1], z1 - O[1], 28.8); } // openings down to the decks
  flat(SLATE, [PQ, m1, m2, PW], 38); rim(RIM, m1, m2, 38, 0.08);

  // North: yellow brick with windows from end to end; copper under the windows of the round corner, the entrance drawn in below it.
  const [n0, n1, n2, n3] = L([-406.7, 230.6], [-361.6, 230.6], [-359.4, 232.4], [-352, 281.4]);
  const seven = range(6).map((k) => ({ y: 13.5 + 3 * k, h: 1.65, step: 1.45, post: 0.1, hex: FRAME, pair: 2 })), side = (from, more = 0) => seven.slice(from).map((r) => ({ ...r, from: more }));
  const north = face(R[5], B5, BRICK, 31, side(0, 0.8), null, 31), long = face(BS, R[0], BRICK, 31, side(0, 0.8), null, 32);
  shopfront(long, 1, long.len - 1, 9.2, 12.4, 3.6); shopfront(north, 0.6, 16, 11.6, 12.7, 3.2);
  range(5).forEach((i) => {
    const w = out(R[i], R[i + 1]);
    ribbons(f, w.P, w.len, Y(12.4), Y(31), COPPER, side(0).map((r) => ({ ...r, y: Y(r.y) })), 33 + i);
    const [x0, , z0] = w.P(0, 0, -2.2), [x1, , z1] = w.P(w.len, 0, -2.2);
    f.quad(i % 2 ? SHOP : FRAME, [x0, foot, z0], [x1, foot, z1], [x1, Y(12.4), z1], [x0, Y(12.4), z0], w.P.n);
    f.quad(SOFFIT, w.P(0, Y(12.4)), w.P(w.len, Y(12.4)), [x1, Y(12.4), z1], [x0, Y(12.4), z0], DOWN);
    rim(RIM, R[i], R[i + 1], 31, 0.1);
  });
  for (const [w, t, s] of [[north, 0, -1], [long, long.len, 1]]) f.quad(BRICK, w.P(t, foot, 0), w.P(t, foot, -2.2), w.P(t, Y(12.4), -2.2), w.P(t, Y(12.4), 0), w.P.u.map((v) => v * s));
  rim(RIM, R[5], B5, 31, 0.1); rim(RIM, BS, R[0], 31, 0.1);
  face(B5, B4, BRICK, 31, side(2, 0.6), null, 41); face(B4, n0, BRICK, 31, []); face(n0, B3, BRICK, 40, [...side(3, 1), ...range(3).map((k) => ({ ...seven[0], y: 32.3 + 2.8 * k, from: 1 }))], null, 42);
  const top = range(3).map((k) => ({ ...seven[0], y: 32.2 + 2.8 * k, h: 1.6, from: 0.4 }));
  for (const [a, b, s] of [[n1, n0, 43], [n2, n1, 44], [n3, n2, 45]]) { face(a, b, BRICK, 40, top, 30.8, s); rim(RIM, a, b, 40, 0.15); }
  for (const [a, b, s] of [[B1, BW, 46], [B2, B1, 47], [B3, B2, 48]]) { face(a, b, BRICK, 40, [...side(a === B2 ? 9 : 3, 0.8), ...(a === B2 ? [] : top)], null, s); rim(RIM, a, b, 40, 0.1); }
  face(BW, BS, BRICK, 31, []); face(BW, n3, BRICK, 40, [], 30.9);
  flat(RED, [R[0], BS, n3, n2], 30.8); flat(RED, [BS, L([-352, 283.65])[0], n3], 30.8); flat(BLUE, [B4, B5, ...[...R].reverse(), n2, n1, n0], 30.78);
  f.quad(BLUE, ...[n0, n1, B2, B3].map(([x, z]) => [x, Y(40), z]), UP); f.quad(BLUE, ...[n1, n2, B1, B2].map(([x, z]) => [x, Y(40), z]), UP); f.quad(BLUE, ...[n2, n3, BW, B1].map(([x, z]) => [x, Y(40), z]), UP);
  for (const [x0, x1, z0, z1] of [[-403, -392, 232, 236], [-390, -380, 232, 235], [-378, -366, 232, 235], [-403, -392.5, 239, 243.5]]) quad(SOLAR, x0 - O[0], x1 - O[0], z0 - O[1], z1 - O[1], 40.15);
  for (const [z0, z1] of [[236, 247], [249, 260], [262, 278]]) for (const u of [0.18, 0.62]) { // the cells along the street, in the slant of the wing
    const x = (z) => -359.4 + ((z - 232.4) * 7.4) / 49 - O[0], w = 13.2;
    f.quad(SOLAR, [x(z0) - w * u - 3.2, Y(40.15), z0 - O[1]], [x(z0) - w * u + 1.4, Y(40.15), z0 - O[1]], [x(z1) - w * u + 1.4, Y(40.15), z1 - O[1]], [x(z1) - w * u - 3.2, Y(40.15), z1 - O[1]], UP);
  }
  for (const [x, z, w, d] of [[-386, 237, 5, 3.4], [-369, 238, 3, 3], [-366, 252, 2, 2.6]]) p.box(w, 1.8, d, BLUE, x - O[0], Y(40.9), z - O[1]);
}

const SOUTH = wall(SW, SE), EAST = wall(S, NE);
export default [{ name: 'Hästkvarnen, offices', at: [-352, 320], origin: O, heading: 0, sea: SEA - 0.15, gates: false, build,
  shops: [counter(SOUTH, [], 5.5, Y(11), Y(11.6), true), counter(SOUTH, [], 13.5, Y(11), Y(11.6), true), counter(SOUTH, [], 21.5, Y(11), Y(11.6), true), counter(EAST, [], 8, Y(10.8), Y(12.6), true), counter(EAST, [], 28, Y(12.2), Y(12.85), true)] }];
