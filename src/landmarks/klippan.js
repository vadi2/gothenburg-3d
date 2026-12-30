// The south bank from Stigberget to Klippan: Amerikaskjulet and Röda Sten Konsthall.
// All draw with the sculptor of landmarks-river.js, in world metres (east, north) with heights above the ground.
// Röda Sten follows photographs. For the others none were at hand: each comment says what is published, everything else is interpreted.

import { capitals } from '../features/landmarks/stroke-letters.js';
import { uv } from './graffiti.js';

const glass = (hex, g = 1, lit = 0.35) => ({ hex, g, lit });
const TAU = Math.PI * 2, PANE = glass('#3f5260', 1, 0.35), HALL = glass('#5f7884', 1, 0.8), LIGHT = glass('#f3efe2', 0.05, 1.2);
const MILK = glass('#93a3a8', 1, 1.01), DIM = glass('#3f5260', 1, 0), BRIGHT = glass('#3f5260', 1, 1.01); // for windows that are lit as a whole or not at all
const chance = (k) => Math.abs(Math.sin(k * 127.1) * 43758.5453) % 1;

/** Frame of a roughly rectangular outline: u along its longest wall, +v to the side facing `north` most. */
function frame(ring) {
  let best = 0, A = 0;
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (l > best) { best = l; A = Math.atan2(b[1] - a[1], b[0] - a[0]); }
  });
  if (Math.cos(A) < 0) A += Math.PI;
  const c = Math.cos(A), s = Math.sin(A), u = ring.map(([e, n]) => e * c + n * s), v = ring.map(([e, n]) => n * c - e * s);
  const [u0, u1, v0, v1] = [Math.min(...u), Math.max(...u), Math.min(...v), Math.max(...v)], cu = (u0 + u1) / 2, cv = (v0 + v1) / 2;
  return { e: cu * c - cv * s, n: cu * s + cv * c, A, l: (u1 - u0) / 2, w: (v1 - v0) / 2 };
}
const rect = (l, w) => [[-l, -w], [l, -w], [l, w], [-l, w]];


/**
 * Amerikaskjulet, 1912: terminal of the liners to America until 1975, offices since, one of the city's first buildings
 * in reinforced concrete, built upwards in 1959 and 1988. Published: granite plinth, plastered walls, and a continuous band
 * of yellow glazed tiles on the ground floor. Bays, storey heights, set-back top floor and canopy are interpreted.
 */
export function amerikaskjulet(s, ring) {
  if (!ring) return;
  const f = frame(ring), WALL = '#e3dccd', PIER = '#d2c9b7', TILE = '#d8a739', EDGE = '#b9831f', GRANITE = '#7f7a75', FRAME = '#40515a', ROOF = '#74777a', TOP = '#c9ccc8';
  s.finish([TILE, EDGE], 0.25); s.finish([FRAME], 0.45); // glazed tiles
  s.photo([WALL, PIER, TOP], 'plaster-rough'); s.photo([GRANITE], 'granite-blocks');
  s.at(f.e, f.n, f.A);
  const p = rect(f.l, f.w), BAY = 6.65, G = 5.4, H = 3.45, EAVES = G + 3 * H;
  s.prism(p, -3, EAVES, WALL, ROOF);
  s.prism(offsetRect(f, 0.16), -3, 0.75, GRANITE, GRANITE);
  s.windows(p, 0.75, 1.65, TILE, { step: 1e3, gap: 0, out: 0.07 });
  for (const y of [0.98, 1.2, 1.42]) s.windows(p, y, y + 0.025, EDGE, { step: 1e3, gap: 0, out: 0.085 });
  s.windows(p, 1.65, 1.77, PIER, { step: 1e3, gap: 0, out: 0.13 });
  // Ground floor of the old luggage hall: broad paned openings between concrete piers.
  for (let i = 0; i < 4; i++) {
    const [a, b] = [p[i], p[(i + 1) % 4]], len = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(len / BAY), w = len / n;
    s.along(...[a, b].map(([u, v]) => [f.e + u * Math.cos(f.A) - v * Math.sin(f.A), f.n + u * Math.sin(f.A) + v * Math.cos(f.A)]));
    const door = (j) => i % 2 === 0 && [Math.floor(n / 6), Math.floor(n / 2), n - 1 - Math.floor(n / 6)].includes(j);
    for (let j = 0; j < n; j++) {
      const x = -len / 2 + (j + 0.5) * w;
      const pane = (x0, x1, y0, y1, k, o) => s.quad([x0, -o, y0], [x1, -o, y0], [x1, -o, y1], [x0, -o, y1], k);
      pane(x - 2.6, x + 2.6, 1.95, 4.55, FRAME, 0.05);
      for (let k = 0; k < 4; k++) for (const [y0, y1] of [[2.04, 3.66], [3.74, 4.46]]) pane(x - 2.5 + k * 1.26, x - 1.32 + k * 1.26, y0, y1, HALL, 0.08);
      if (door(j)) {
        s.box(x - 1.9, x + 1.9, -0.3, 0, 0, 3.6, FRAME);
        for (const d of [-1.3, 0, 1.3]) pane(x + d - 0.58, x + d + 0.58, 0.12, 3.4, HALL, 0.33);
        s.box(x - 2.9, x + 2.9, -2.4, 0, 3.75, 4.05, PIER, ROOF);
      }
      // Three windows a bay on every office floor, the middle one wider.
      for (let k = 0; k < 3; k++) {
        const y = G + k * H + 0.85;
        for (const [d, h] of [[-2.05, 0.62], [0, 1.1], [2.05, 0.62]]) {
          pane(x + d - h - 0.09, x + d + h + 0.09, y - 0.09, y + 1.84, FRAME, 0.04);
          if (h > 1) { pane(x - h, x - 0.05, y, y + 1.75, PANE, 0.07); pane(x + 0.05, x + h, y, y + 1.75, PANE, 0.07); } else pane(x + d - h, x + d + h, y, y + 1.75, PANE, 0.07);
          s.box(x + d - h - 0.16, x + d + h + 0.16, -0.16, 0, y - 0.24, y - 0.09, PIER);
        }
      }
    }
    for (let j = 0; j <= n; j++) { const x = -len / 2 + j * w; s.box(Math.max(-len / 2, x - 0.36), Math.min(len / 2, x + 0.36), -0.24, 0, 1.77, EAVES - 0.3, PIER); }
  }
  s.at(f.e, f.n, f.A);
  s.prism(offsetRect(f, 0.3), G - 0.25, G + 0.1, PIER, PIER, PIER);
  s.prism(offsetRect(f, 0.55), EAVES - 0.35, EAVES + 0.3, PIER, ROOF, PIER);
  // Later top storey, set back behind a railing.
  const up = rect(f.l - 4, f.w - 3);
  s.prism(up, EAVES, EAVES + 3.4, TOP, ROOF);
  s.windows(up, EAVES + 0.8, EAVES + 2.7, PANE, { step: 1.9, gap: 0.16, out: 0.05, inset: 0.4 });
  s.prism(rect(f.l - 3.5, f.w - 2.5), EAVES + 3.4, EAVES + 3.75, PIER, ROOF, PIER);
  s.railing(offsetRect(f, 0.1), EAVES + 0.3, 0.9, FRAME, 3.3);
  for (let i = -2; i <= 2; i++) s.box(i * 24 - 3, i * 24 + 3, -2.2, 2.2, EAVES + 3.75, EAVES + 5.4, TOP, ROOF);
  s.at(0, 0, 0);
}
const offsetRect = (f, d) => rect(f.l + d, f.w + d);

/**
 * Röda Sten Konsthall, 1940, the brick boiler house by the bridge. Heights and the size of the annex are measured in the
 * city's base map; windows, doors, tower, stair and container follow photos of all four sides on the hall's own site and
 * goteborg.com. The paint is made up. `extra`: the map's outlines of the annex, which is larger than there, and of the tower.
 */
export function rodaSten(s, ring, ground, extra = []) {
  if (!ring) return;
  const BRICK = '#886b59', BLACK = '#3b3b3c', TAR = '#262527', ROOF = '#7b8187', FRAME = '#26282a', PALE = '#c4c2ba', BLIND = '#d8d6cf', BARE = '#a58a6e', GREY = '#3b3a3b', STEEL = '#8b9094', CAN = '#4f6f86', H = 15.6, FOOT = 4.7;
  s.photo([BRICK, BLACK], 'brick-red', 0.85); // black paint on the bricks
  s.finish([TAR, FRAME, PALE, CAN], 0.5); s.finish([STEEL], 0.45, true);
  const wall = (u0, u1, y0, y1, out, k) => s.quad([u0, -out, y0], [u1, -out, y0], [u1, -out, y1], [u0, -out, y1], k);
  /** Steel window, one pane wide and `rows` high, around u. */
  const pane = (u, w, y0, y1, rows, milk = 0) => {
    wall(u - w / 2 - 0.08, u + w / 2 + 0.08, y0 - 0.08, y1 + 0.08, 0.03, FRAME);
    for (let i = 0; i < rows; i++) wall(u - w / 2, u + w / 2, y0 + ((y1 - y0) * i) / rows + 0.035, y0 + ((y1 - y0) * (i + 1)) / rows - 0.035, 0.05, chance(u * 2.3 + y1 + i) < milk ? MILK : chance(u * 1.7 + y0) < 0.6 ? BRIGHT : DIM);
    s.box(u - w / 2 - 0.12, u + w / 2 + 0.12, -0.12, 0, y0 - 0.18, y0 - 0.08, FRAME); // sill
  };
  /** A piece of the painted sheet on the wall, x0 to x1 (0..1) of a part. */
  const art = (u0, u1, y0, y1, out, part, x0 = 0, x1 = 1) => s.art([[u0, -out, y0], [u1, -out, y0], [u1, -out, y1], [u0, -out, y1]], [[x0, 0], [x1, 0], [x1, 1], [x0, 1]].map((p) => uv(part, ...p)));
  const TALL = [5.9, 12.6, 7], FLOORS = [2.3, 6.1, 9.8, 13.5];
  const len = ([a, b]) => Math.hypot(b[0] - a[0], b[1] - a[1]), edges = (r) => r.map((p, i) => [p, r[(i + 1) % r.length]]), side = edges(ring);
  /** How far out in the direction (e, n) a wall looks, and the one of `list` longer than `over` that looks there most. */
  const looks = ([a, b], e, n) => ((b[1] - a[1]) * e - (b[0] - a[0]) * n) / len([a, b]);
  const facing = (e, n, over = 0, list = side) => list.filter((q) => len(q) > over).sort((p, q) => looks(q, e, n) - looks(p, e, n))[0];
  const north = facing(0, 1, 30), west = facing(-1, 0, 15), east = facing(1, 0, 15), south = facing(0, -1, 20), corner = side.find((q) => len(q) > 7 && ![north, west, east, south].includes(q));
  for (const q of side) {
    const l = len(q) / 2, foot = q === north || q === east ? l : q === west ? -2.3 : -l; // the paint ends at the annex
    s.along(...q);
    if (foot > -l) { wall(-l, foot, -3, FOOT, 0, BLACK); wall(-l, foot, FOOT, H, 0, BRICK); }
    if (foot < l) wall(foot, l, -3, H, 0, BRICK);
  }
  s.at(0, 0, 0);
  const slab = (r, y, d) => { const e = s.offset(r, d); s.skin(e, () => y, e, () => y + 0.45, TAR); s.cap(e, y, FRAME, true); s.cap(e, y + 0.45, ROOF); };
  slab(ring, H, 0.35);
  // The large pale triangle painted on the roof, its corners off the air photo of 2025.
  s.cap([[-3877.5, -1999], [-3885.8, -2012.3], [-3870.6, -2013]], H + 0.47, '#e3d795');

  // River front: nine windows, three of them short over the black box that carries the name.
  s.along(...north);
  for (let i = 0; i < 9; i++) {
    const u = -14.6 + i * 3.85, short = i > 3 && i < 7, blind = i === 2 || i === 5, row = (TALL[1] - TALL[0]) / 7;
    pane(u, 1.6, short ? TALL[1] - 3 * row : TALL[0], TALL[1], short ? 3 : 7, 0.25);
    if (blind) wall(u - 0.84, u + 0.84, TALL[1] - row, TALL[1] + 0.1, 0.07, BLIND);
    if (i < 2 || i === 3 || i > 6) pane(u, 1.5, 1.5, 3.7, 2);
  }
  s.box(-1.7, 10.2, -1.7, 0, 4.1, 8.1, TAR);
  for (const y of [4.12, 8.08]) s.box(-1.75, 10.25, -1.75, 0, y - 0.05, y + 0.05, FRAME);
  ['RÖDA STEN', 'KONSTHALL'].forEach((name, i) => capitals({ quad: (k, ...p) => s.quad(...p.slice(0, 4), k) }, (u, v, d) => [3.6 + u, -1.7 - d, 6.3 - i * 1.65 + v], name, 0.19, 0.03, BLIND, 1.6));
  s.box(3, 6.2, -0.1, 0, 0, 2.9, FRAME); for (const u of [3.85, 5.35]) wall(u - 0.68, u + 0.68, 0.1, 2.75, 0.13, BRIGHT);
  for (const u of [0.6, 4.6, 8.6]) { s.box(u - 0.15, u + 0.15, -1.25, -0.95, 4.01, 4.1, LIGHT); s.lamp(u, -1.1, 3.95, 0, -1); }

  // East end: two windows on each floor, glass doors in a pale frame.
  s.along(...east);
  for (const y of FLOORS.slice(1)) for (const u of [-2.5, 3]) pane(u, 2, y - 0.75, y + 0.75, 2);
  s.box(-4.35, -1.15, -0.12, 0, 0, 3.1, PALE); wall(-4.05, -1.45, 0.05, 2.8, 0.13, FRAME);
  for (const u of [-3.4, -2.1]) wall(u - 0.56, u + 0.56, 0.15, 2.7, 0.15, BRIGHT);

  // The side to the park: six windows close together, round ones over every other; beyond the tower two on each floor.
  s.along(...south);
  const half = len(south) / 2;
  for (let i = 0; i < 6; i++) {
    const u = 2.3 - half + i * 3.83;
    pane(u, 1.55, ...TALL, 0.35);
    if (i % 2) for (const [r, out, k] of [[0.7, 0.03, FRAME], [0.58, 0.05, DIM]]) s.poly(Array.from({ length: 16 }, (_, j) => [u + Math.cos((j / 16) * TAU) * r, -out, 14.1 + Math.sin((j / 16) * TAU) * r]), k);
    art(u + 0.95, u + 2.85, 5.2, 8.6, 0.05, 'outline', i / 7, (i + 1) / 7);
  }
  for (let i = 0; i < 4; i++) art(((i - 2) * half) / 2, ((i - 1) * half) / 2, 0, 3.1, 0.05, i % 2 ? 'tags' : 'more', i > 1 ? 1 : 0, i > 1 ? 0 : 1);
  art(-half + 0.3, 0, 2.7, 5.8, 0.06, 'second'); art(0, half - 0.3, 2.7, 5.7, 0.06, 'piece');
  if (corner) {
    s.along(...corner);
    const c = len(corner) / 2;
    for (const y of FLOORS) for (const u of [2.9, 7.2]) pane(u - c, 1.8, y - 0.75, y + 0.75, 2);
    art(-c + 0.2, c - 0.1, 0, 1.3, 0.05, 'tags', 0, 1); art(-c + 0.2, c - 0.1, 3.2, 5.2, 0.05, 'outline', 1, 0); art(-c + 0.3, c - 0.3, 7, 8.7, 0.05, 'piece');
  }

  // West end: a tall window on each side of the annex, a door and a window to the terrace; behind the annex a steel stair.
  s.along(...west);
  const [a, b] = west, W = (u, v) => { const t = Math.atan2(b[1] - a[1], b[0] - a[0]); return [(a[0] + b[0]) / 2 + u * Math.cos(t) - v * Math.sin(t), (a[1] + b[1]) / 2 + u * Math.sin(t) + v * Math.cos(t)]; };
  const box = (u0, u1, v0, v1) => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map((p) => W(...p));
  for (const u of [-5.5, 5.4]) pane(u, 1.65, ...TALL, 0.8);
  pane(-7.5, 1.6, 1.5, 3.6, 2); wall(-4.5, -2.95, 0, 2.2, 0.04, FRAME); wall(-4.4, -3.75, 0.2, 2.05, 0.06, BRIGHT);
  s.box(9, 9.14, -0.14, 0, 0, H, TAR); // rain pipe
  art(-2.6, 2.2, 13.7, 15, 0.06, 'piece'); art(4.2, 8.8, 13.5, 14.7, 0.06, 'outline');
  art(2.3, 9.6, 0, 3.1, 0.05, 'tags'); art(4.3, 9.3, 3.2, 4.6, 0.05, 'second');
  const LAND = 4.3, OUT = 6, DEEP = 1.3, U = [2.42, 3.75], STEPS = 21;
  wall(2.6, 3.6, LAND, LAND + 2.1, 0.06, TAR);
  s.box(...U, -DEEP, 0, LAND - 0.12, LAND, STEEL);
  for (let i = 0; i < STEPS; i++) { const t = i / STEPS, v = -OUT + (OUT - DEEP) * t; s.box(...U, v, v + 0.26, LAND * (t + 1 / STEPS) - 0.05, LAND * (t + 1 / STEPS), STEEL); }
  for (const u of U) {
    s.beam([u, -OUT, 0], [u, -DEEP, LAND - 0.1], 0.07, 0.07, STEEL, 4);
    for (const h of [0.5, 1]) { s.beam([u, -OUT, h], [u, -DEEP, LAND + h], 0.025, 0.025, STEEL, 4); s.beam([u, -DEEP, LAND + h], [u, 0, LAND + h], 0.025, 0.025, STEEL, 4); }
    for (let i = 0; i <= 4; i++) { const v = -OUT + ((OUT - DEEP) * i) / 4, y = (LAND * i) / 4; s.beam([u, v, y], [u, v, y + 1], 0.025, 0.025, STEEL, 4); }
    s.beam([u, -DEEP, -1], [u, -DEEP, LAND], 0.05, 0.05, STEEL, 4);
  }
  // The painted container by the corner.
  const can = box(4.85, 10.95, -6.5, -4.05), foot = Math.min(...can.map((p) => ground(...p)));
  s.box(4.85, 10.95, -6.5, -4.05, foot - 0.3, foot + 2.6, CAN);

  const annex = box(-2.3, 2.3, -6.2, 0), tower = extra.find((r) => r.h > 14)?.ring, AT = 13, TT = 17.7;
  s.at(0, 0, 0);
  s.skin(annex, () => -3, annex, () => AT, BLACK); slab(annex, AT, 0.18);
  annex.forEach((p, i) => {
    if (i === 2) return; // against the hall
    const l = i ? 6.2 : 4.6, hole = i === 1 ? 1 : -1; // where the small window is
    s.along(p, annex[(i + 1) % 4]);
    // The black paint has come off with its plaster, mostly up at the corners; lower down it was painted over in grey.
    for (let k = 0, n = Math.round(l * 4); k < n; k++) {
      const f = (j) => chance(k * 3.7 + i * 11.3 + j * 5.1), high = k % 3 > 0, u = (high ? (f(1) < 0.5 ? -1 : 1) * (0.5 - f(2) * f(2) * 0.3) : f(1) - 0.5) * (l - 0.9), z = high ? AT - 0.5 - f(3) * f(4) * 4.5 : 3.6 + f(3) * 2.6, r = high ? 0.1 + f(5) * f(6) * 0.5 : 0.5 + f(5) * 0.7;
      if (i && Math.abs(u - hole) < 0.55 + 1.1 * r && Math.abs(z - 11.5) < 0.55 + 1.45 * r) continue;
      s.poly(Array.from({ length: 9 }, (_, j) => { const t = (j / 9) * TAU, d = r * (0.6 + 0.5 * f(j + 7)); return [u + Math.max(-l / 2 - u, Math.min(l / 2 - u, Math.cos(t) * d)), high ? -0.045 : -0.03 - k * 1e-4, z + Math.sin(t) * d * (high ? 1.3 : 0.6)]; }), high ? BARE : GREY);
    }
    if (i) { pane(hole, 0.8, 11.1, 11.9, 1); art(-l / 2 + 0.1, l / 2 - 0.1, 0.2, 2.7, 0.05, 'outline', i === 1 ? 0 : 0.4, i === 1 ? 0.6 : 1); } else art(-2.1, 2, 0.3, 4.4, 0.05, 'second', 0, 0.42);
  });
  can.forEach((p, i) => { s.along(p, can[(i + 1) % 4]); const l = i % 2 ? 1.2 : 3.02; art(-l, l, foot + 0.05, foot + 2.55, 0.03, i % 2 ? 'tags' : 'more', i % 2 ? 0.3 : 0, i % 2 ? 0.7 : 1); });

  if (tower) {
    s.at(0, 0, 0);
    s.skin(tower, () => -3, tower, () => TT, BRICK); slab(tower, TT, 0.25);
    const front = facing(0, -1, 0, edges(tower)), w = len(front) / 2 - 0.35;
    s.along(...front);
    wall(-w, w, 0.2, 16.8, 0.04, TAR);
    for (const y of [4.7, 8.5, 12.2, 16]) { wall(-w, w, y - 0.22, y + 0.22, 0.06, PALE); if (y < 16) wall(-w + 0.1, w - 0.1, y + 1.3, y + 2.9, 0.06, DIM); }
    art(-w - 0.3, w + 0.3, 0, 3, 0.08, 'more', 0.3, 0.75); art(-w - 0.2, w + 0.2, 3, 4.4, 0.08, 'second', 0, 0.4);
  }
  // The walls where anyone may paint, one with a round hole. That they stand here, on the grass behind the hall, is a guess.
  const solid = (r, high) => Object.assign(r, { high }), solids = [ring, solid(annex, AT), solid(can, 2.6), solid(box(U[0], U[1], -OUT, 0), LAND), ...(tower ? [tower] : [])], BOARD = '#b9c2b4';
  for (const [e, n, turn, l, hole, front, back] of [[-3876, -2042, 0.42, 6.4, true, 'tags', 'more'], [-3886.5, -2050.5, 0.42, 7.2, false, 'mural', 'tags'], [-3866, -2050, 1.9, 6.4, false, 'more', 'mural']]) {
    const h = 3.1, d = 0.2, R = 1.12, c = [0.35, 1.5], y = ground(e, n) - 0.05, u1 = l / 2;
    s.at(e, n, turn);
    for (const [q, part] of [[-1, front], [1, back]]) {
      const P = ([u, z]) => [u, q * (d + 0.004), y + z], T = ([u, z]) => uv(part, 0.5 - (q * u) / l, z / h);
      const lay = (pts) => { const p = q < 0 ? pts : pts.slice().reverse(); s.poly(p.map(([u, z]) => [u, q * d, y + z]), BOARD); s.art(p.map(P), p.map(T)); };
      if (!hole) { lay([[-u1, 0], [u1, 0], [u1, h], [-u1, h]]); continue; }
      // From the rim of the hole straight out to the edge of the board, corners included.
      const turns = [...Array.from({ length: 28 }, (_, i) => (i / 28) * TAU), ...[[-u1, 0], [u1, 0], [u1, h], [-u1, h]].map((p) => (Math.atan2(p[1] - c[1], p[0] - c[0]) + TAU) % TAU)].sort((a, b) => a - b);
      const rim = (t) => [c[0] + Math.cos(t) * R, c[1] + Math.sin(t) * R];
      const edge = (t) => { const x = Math.cos(t), z = Math.sin(t), k = Math.min(x > 1e-6 ? (u1 - c[0]) / x : x < -1e-6 ? (-u1 - c[0]) / x : 1e9, z > 1e-6 ? (h - c[1]) / z : z < -1e-6 ? -c[1] / z : 1e9); return [c[0] + x * k, c[1] + z * k]; };
      turns.forEach((t, i) => {
        const w = turns[(i + 1) % turns.length];
        lay([rim(t), edge(t), edge(w), rim(w)]);
        if (q < 0) { const [a, b] = [rim(t), rim(w)]; s.quad([a[0], -d, y + a[1]], [b[0], -d, y + b[1]], [b[0], d, y + b[1]], [a[0], d, y + a[1]], BLIND); }
      });
    }
    s.quad([-u1, -d, y + h], [u1, -d, y + h], [u1, d, y + h], [-u1, d, y + h], BLIND);
    s.quad([u1, -d, y], [u1, d, y], [u1, d, y + h], [u1, -d, y + h], BOARD); s.quad([-u1, d, y], [-u1, -d, y], [-u1, -d, y + h], [-u1, d, y + h], BOARD);
    solids.push(solid([[-u1, -d], [u1, -d], [u1, d], [-u1, d]].map(([u, v]) => [e + u * Math.cos(turn) - v * Math.sin(turn), n + u * Math.sin(turn) + v * Math.cos(turn)]), h));
  }
  // The red stone the place is named after, on bare rock at the shore, with broken stone along the water. The spot is
  // worked out from a photo that has the hall in the background: about 120 m west of it.
  s.at(0, 0, 0);
  const E = -4005, N = -2052.4, y0 = ground(E, N), RED = ['#d3142c', '#c51027', '#dc2338'], STONES = ['#8f7f6c', '#7d766c', '#9b8063', '#6f6b66', '#a08c74'], SLAB = ['#80756a', '#776d64', '#887a6b'];
  s.finish(RED, 0.24);
  s.photo([...STONES, ...SLAB], 'rock', 0.85);
  /** A blasted block: a box with every corner pushed out of place, its edges broken off. */
  const block = (e, n, y, size, k, paint) => {
    const turn = chance(k) * TAU, tip = (chance(k + 0.4) - 0.5) * 0.9, c = [];
    for (let i = 0; i < 8; i++) {
      const j = (q) => 0.74 + 0.42 * chance(k * 1.3 + i * 2.7 + q * 7.1), [x, z, h] = [(i & 1 ? 1 : -1) * size[0] * j(1), (i & 2 ? 1 : -1) * size[1] * j(2), (i & 4 ? 1 : -1) * size[2] * j(3)];
      const u = x * Math.cos(tip) - h * Math.sin(tip), v = x * Math.sin(tip) + h * Math.cos(tip);
      c.push([e + u * Math.cos(turn) - z * Math.sin(turn), n + u * Math.sin(turn) + z * Math.cos(turn), y + v]);
    }
    const FACES = [[0, 1, 5, 4], [1, 3, 7, 5], [3, 2, 6, 7], [2, 0, 4, 6], [4, 5, 7, 6]], at = {}; // nobody sees the underside
    FACES.forEach((f, i) => {
      const mid = [0, 1, 2].map((q) => f.reduce((sum, p) => sum + c[p][q] / 4, 0));
      const p = f.map((p) => (at[`${i},${p}`] = c[p].map((v, q) => v + (mid[q] - v) * 0.17)));
      s.quad(...p, paint);
    });
    const edge = (f, g, p, q) => s.quad(at[`${f},${q}`], at[`${f},${p}`], at[`${g},${p}`], at[`${g},${q}`], paint);
    for (let i = 0; i < 4; i++) {
      const [, p, q] = FACES[i], g = (i + 1) % 4, low = p, high = q;
      s.quad(at[`${i},${low}`], at[`${g},${low}`], at[`${g},${high}`], at[`${i},${high}`], paint);
      edge(4, i, FACES[i][3], FACES[i][2]);
      s.tri(at[`${i},${high}`], at[`${g},${high}`], at[`4,${high}`], paint);
    }
  };
  // Bare rock, worn round by the ice: it dives into the grass on all sides and into the water in front.
  s.grid(Array.from({ length: 9 }, (_, j) => Array.from({ length: 27 }, (_, i) => {
    const t = -((i % 26) / 26) * TAU, q = -0.7 + (j / 8) * (Math.PI / 2 + 0.7), x = Math.cos(q) * Math.cos(t), z = Math.cos(q) * Math.sin(t), h = Math.sin(q);
    const w = 1 + 0.09 * (Math.sin(x * 2.7 + 1) + Math.sin(z * 3.1 + h * 2 + 2) + 0.6 * Math.sin(x * 5.3 - z * 4.1 + h * 3 + 3) + 0.35 * Math.sin(z * 9 + x * 7 + h * 6 + 1));
    return [E + 1 + 8.6 * w * x, N + 1.9 + 4.4 * w * z, y0 - 1.15 + 1.5 * w * h];
  })), () => SLAB[0]);
  // The stone: split sides that meet in blunt edges, under many coats of gloss paint. [direction, distance] of each side.
  const SIDES = [[[-1, -0.35, 0.12], 1.75], [[-0.35, -1, 0.3], 1.3], [[0.75, -0.8, -0.1], 1.5], [[1, 0.25, 0.35], 1.65], [[0.3, 1, 0.2], 1.35], [[-0.7, 0.8, 0.35], 1.45],
    [[-0.5, -0.1, 1], 1.55], [[0.45, -0.25, 1], 1.4], [[0.1, 0.6, 1], 1.45], [[-1, -0.4, -0.7], 1.45], [[0.6, -0.7, -0.8], 1.35], [[0.2, 1, -0.8], 1.3], [[0, 0, -1], 1.2]].map(([d, l]) => { const m = Math.hypot(...d); return [d.map((v) => v / m), l]; });
  s.grid(Array.from({ length: 17 }, (_, j) => Array.from({ length: 37 }, (_, i) => {
    const t = -((i % 36) / 36) * TAU, q = -1 + (j / 16) * (Math.PI / 2 + 1), d = [Math.cos(q) * Math.cos(t), Math.cos(q) * Math.sin(t), Math.sin(q)];
    // How far a ray gets before a side stops it; the sum of powers rounds off the edges.
    const far = SIDES.reduce((sum, [n, l]) => sum + Math.max(0, d[0] * n[0] + d[1] * n[1] + d[2] * n[2]) ** 14 / l ** 14, 0) ** (-1 / 14);
    const w = far * (1 + 0.012 * (Math.sin(d[0] * 13 + d[2] * 9) + Math.sin(d[1] * 15 - d[2] * 11 + 2)));
    return [E + w * d[0] * 1.08, N + 0.7 + w * d[1], y0 + 1.15 + w * d[2]];
  })), () => RED[0]);
  // Broken stone from the edge of the grass down into the water: big blocks at the foot, smaller ones wedged on top.
  for (let i = 0; i < 74; i++) {
    const down = chance(i * 5.7), r = (0.42 + 0.4 * chance(i * 2.3)) * (0.75 + 0.5 * down);
    block(-4021 + 27 * ((i + 0.6 * chance(i + 0.5)) / 74), -2050.1 + 3.6 * down, y0 - 0.25 - 1.55 * down, [r * 1.35, r, r * 0.8], i * 1.9 + 3, STONES[i % STONES.length]);
  }
  return [...solids, Array.from({ length: 12 }, (_, i) => [E + 1 + 7 * Math.cos((i / 12) * TAU), N + 1.6 + 3.4 * Math.sin((i / 12) * TAU)])];
}
