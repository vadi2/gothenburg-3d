// Gamla Ullevi, 2009: a football ground in a ring. Towards the avenue a white base of two storeys with an open deck on top; above it the
// bare concrete underside of the stand, a strip of glass and a roof in four folds, held by white steel claws, in pairs with crosses between.
// Plan: the map's own outline and yard. Colours, claws, folds and tiers read off two photos (one from the air, one from a seat); heights
// solved from the first by its perspective, so good to a metre or so. The north and east sides, the ground floors and the kiosks are guesses.
// Reference only: docs/reference/landmarks-compared.md. Names and adverts are left out.
// Local frame: metres east and south of the middle of the pitch, y = 0 on the pavement of the west side.
import { paint } from '../../core/landmark-kit.js';
import { ROOM, UNLIT, LIT } from './facade.js';

const WHITE = paint('#dcdcd7', 'ochre'), STEEL = paint('#e2e4e3', 'smooth'), WEB = paint('#aab0b2', 0), RAIL = paint('#8f9697', 0), DARK = paint('#26292b', 0);
const RAW = paint('#b3b5b7', 'ochre'), BEAM = paint('#a19d93', 'ochre'), DECK = paint('#76736d', 'paving'), RECESS = paint('#4b4a47', 0), RISER = paint('#b3b1ab', 0);
const FOLDS = [paint('#a39c89', 'copper'), paint('#827d74', 'copper'), paint('#6b6764', 'copper'), paint('#454248', 'copper')], SHEET = paint('#b9b8b0', 0), PURLIN = paint('#6f7070', 0);
const SEATS = [paint('#4b7187', 52), paint('#505f88', 52), paint('#55808a', 52)], GREY = paint('#9b9c9b', 52), YELLOW = paint('#b99a3e', 0);
const GRASS = [paint('#4d6f35', 0), paint('#456630', 0)], LINE = paint('#e6e9e2', 0), LAMP = paint('#f0f3f4', 42), SCREEN = paint('#2f6f49', 0), KIOSK = paint('#2e5a40', 0), FLAG = paint('#c4d3e4', 0);
const VIEW = paint('#74857a', 'pane'), BLACK = paint('#191d1f', 'enamel'), BLACK_LIT = paint('#23292c', 'paneRoom');

const MID = [792.4, 104.5], HX = 36.2, HZ = 54.5; // every line round the ring is this rectangle, grown by `s` metres
const EAVE = [22, 18.4], ROOF = [[6, 21.7], [12.5, 21.5], [16, 20.9], [19.3, 19.8], EAVE], GLASS = 21.4, FLOOR = 8, OUT = 24;
const TIER = [[9.5, 7.6], [21.3, 14.5]], LOW = [2, 10.5]; // upper tier: front and back; lower tier: from and to

const node = (x, z, a) => ({ c: [x, z], d: [Math.round(Math.cos(a) * 1e6) / 1e6, Math.round(Math.sin(a) * 1e6) / 1e6] });
const at = (n, s) => [n.c[0] + n.d[0] * s, n.c[1] + n.d[1] * s];
const Q = Math.PI / 2, steps = (n) => Array.from({ length: n + 1 }, (_, i) => i / n);
// Straight sides, then corners. Going round: east side southwards, south-east corner, south side westwards, and so on.
const SIDES = [
  { id: 'e', n: 7, node: (t) => node(HX, -HZ + 2 * HZ * t, 0) }, { id: 's', n: 8, node: (t) => node(HX - 2 * HX * t, HZ, Q) },
  { id: 'w', n: 7, node: (t) => node(-HX, HZ - 2 * HZ * t, 2 * Q) }, { id: 'n', n: 8, node: (t) => node(-HX + 2 * HX * t, -HZ, 3 * Q) },
];
const CORNERS = [['se', HX, HZ, 0], ['sw', -HX, HZ, 1], ['nw', -HX, -HZ, 2], ['ne', HX, -HZ, 3]].map(([id, x, z, k]) => ({ id, n: 3, node: (t) => node(x, z, (k + t) * Q) }));
const ALL = [SIDES[0], CORNERS[0], SIDES[1], CORNERS[1], SIDES[2], CORNERS[2], SIDES[3], CORNERS[3]];
const cut = (part, n, t0 = 0, t1 = 1) => steps(n).slice(1).map((t, i) => ({ part: part.id, i, a: part.node(t0 + ((t1 - t0) * i) / n), b: part.node(t0 + (t1 - t0) * t) }));
const BAYS = ALL.flatMap((part) => cut(part, part.n));
// The white base: the west side and a third of the corner at each end. The rest stands on a plain ground floor, set back under the stand.
const [SE, SW, NW, NE] = CORNERS, [EAST, SOUTH, WEST, NORTH] = SIDES;
const BASE = [...cut(SW, 4, 0.62, 1), ...cut(WEST, 7), ...cut(NW, 4, 0, 0.38)];
const REAR = [...cut(NW, 5, 0.38, 1), ...cut(NORTH, 8), ...cut(NE, 6), ...cut(EAST, 7), ...cut(SE, 6), ...cut(SOUTH, 8), ...cut(SW, 5, 0, 0.62)];
const FRONT = [...cut(SOUTH, 2, 0.75, 1), ...cut(SW, 6, 0, 0.62)]; // the curved glass front over the south-west corner
const BACK = 18.5, POST = 20.9;
// Claws: pairs on the long sides, single ones round the corners, a close row at the short ends.
const CLAWS = [
  ...[WEST, EAST].flatMap((s) => [-3, -2, -1, 0, 1, 2, 3].flatMap((k) => [-2, 2].map((o) => ({ n: s.node(0.5 + (k * 15.57 + o) / 109), pair: k, o, deck: s === WEST })))),
  ...CORNERS.flatMap((c) => [1 / 3, 2 / 3].map((t) => ({ n: c.node(t), deck: (c === SW && t > 0.5) || (c === NW && t < 0.38) }))),
  ...[SOUTH, NORTH].flatMap((s) => steps(8).map((t) => ({ n: s.node(t) }))),
];

function arena(p, f, drop, ground, quality) {
  const P = (n, s, y) => { const [x, z] = at(n, s); return [x, y, z]; }, low = (n, s) => ground(...at(n, s));
  const mix = (u, v, t) => u.map((q, i) => q + (v[i] - q) * t), UP = [0, 1, 0], DOWN = [0, -1, 0];
  /** Tools for one stretch of the ring between the sections a and b; every line is [distance, height] or a function of the section. */
  const stretch = ({ a, b }) => {
    const out = [a.d[0] + b.d[0], 0, a.d[1] + b.d[1]], inw = out.map((q) => -q), g = (l, n) => (typeof l === 'function' ? l(n) : l);
    const strip = (hex, u, v, n, t0 = 0, t1 = 1) => {
      const q = (l, t) => mix(P(a, ...g(l, a)), P(b, ...g(l, b)), t);
      f.quad(hex, q(u, t0), q(u, t1), q(v, t1), q(v, t0), n);
    };
    return { a, b, out, inw, strip, len: (s) => Math.hypot(...at(a, s).map((v, i) => v - at(b, s)[i])), tilt: (u, v) => [inw[0], 4, inw[2]] };
  };
  const base = (s, h) => (n) => [s, low(n, s) + h];

  for (const [k, bay] of BAYS.entries()) {
    const { a, b, out, inw, strip, len } = stretch(bay), corner = bay.part.length > 1, short = bay.part === 's' || bay.part === 'n';
    // Roof: four folds with a fine white edge outside, the lip inside, pale sheet underneath.
    ROOF.slice(1).forEach((v, i) => { strip(FOLDS[i], ROOF[i], v, UP); strip(SHEET, [ROOF[i][0], ROOF[i][1] - 0.4], [v[0], v[1] - 0.4], DOWN); });
    strip(STEEL, [EAVE[0], EAVE[1] - 0.4], EAVE, out); strip(FOLDS[0], [ROOF[0][0], ROOF[0][1] - 0.4], ROOF[0], inw);
    for (const [s, y] of [[9.2, 21.1], [12.5, 21], [16, 20.4], [19.3, 19.3]]) { strip(PURLIN, [s, y - 0.25], [s, y], inw); strip(PURLIN, [s, y - 0.25], [s + 0.2, y - 0.25], DOWN); }
    // Seams of the sheets, one to every three metres.
    const seams = Math.round(len(14) / 3); // thin, only where a rider or the camera can see them: on the two outer folds
    for (let i = 1; i < seams; i++) for (const m of [2, 3]) { const t = i / seams, w = 0.03 / len(18), lift = ([s, y]) => [s, y + 0.03]; strip(FOLDS[2 + (m === 2)], lift(ROOF[m]), lift(ROOF[m + 1]), UP, t - w, t + w); }
    // The strip of glass under the eaves, its bars and rail.
    strip(VIEW, [GLASS, 14.7], [GLASS, 18.05], out); strip(VIEW, [GLASS - 0.05, 14.7], [GLASS - 0.05, 18.05], inw);
    const bars = Math.max(2, Math.round(len(GLASS) / 2.6));
    for (let i = 0; i < bars; i++) { const t = i / bars, w = 0.05 / len(GLASS); strip(RAIL, [GLASS + 0.08, 14.7], [GLASS + 0.08, 18.05], out, t, t + 2 * w); }
    for (const y of [15.7, 17.9]) strip(RAIL, [GLASS + 0.1, y], [GLASS + 0.1, y + 0.08], out);
    // Concrete beam, and the underside of the stand.
    strip(BEAM, [GLASS + 0.2, 13.5], [GLASS + 0.2, 14.7], out); strip(BEAM, [GLASS + 0.2, 14.7], [GLASS - 0.1, 14.7], UP);
    strip(RAW, [21.6, 13.5], [13.2, 8.5], [out[0], -4, out[2]]);
    for (let i = 1; i < 5; i++) { const v = [21.6 - i * 1.68, 13.5 - i]; strip(RECESS, [v[0] + 0.05, v[1]], [v[0] - 0.02, v[1] - 0.05], [out[0], -4, out[2]]); } // joints of the slabs
    // Upper tier: seats between yellow stairs, a dark board along its front under a white rail.
    const wide = len(15), stair = 0.6 / wide, every = short ? (k % 2 ? [0, 1] : [1, 0]) : corner ? [bay.i === 0 ? 0 : 1, 0] : [1, 1];
    const t0 = every[0] * stair, t1 = 1 - every[1] * stair, seat = SEATS[(k * 7 + (k >> 2)) % 3], tilt = [inw[0] * 3, 8, inw[2] * 3];
    strip(seat, ...TIER, tilt, t0, t1);
    if (t0) strip(YELLOW, ...TIER, tilt, 0, t0); if (t1 < 1) strip(YELLOW, ...TIER, tilt, t1, 1);
    strip(RISER, [GLASS - 0.1, 14.7], [21.3, 14.5], tilt);
    strip(DARK, [9.5, 6.9], [9.5, 8], inw); strip(WHITE, [9.5, 8], [9.5, 8.35], inw); strip(WHITE, [9.5, 8.35], [9.75, 8.35], UP); strip(WHITE, [9.75, 7.7], [9.75, 8.35], out);
    strip(WHITE, [9.5, 6.55], [9.5, 6.9], inw); strip(RISER, [9.5, 6.55], [13.2, 6.55], DOWN);
    // Lower tier; grey at the north end, where they stand. Behind it a gallery with doors.
    const field = (n) => [LOW[0], low(n, 2) + 1], last = [LOW[1], 4.9];
    strip(WHITE, base(LOW[0], -0.6), field, inw);
    strip(bay.part === 'n' ? GREY : seat, field, last, tilt, t0, t1);
    if (t0) strip(YELLOW, field, last, tilt, 0, t0); if (t1 < 1) strip(YELLOW, field, last, tilt, t1, 1);
    strip(RISER, last, [13, 4.9], UP); strip(k % 3 ? RISER : ROOM, [13, 4.9], [13, 7], inw, 0.12, 0.88); for (const [u, v] of [[0, 0.12], [0.88, 1]]) strip(WHITE, [12.95, 4.9], [12.95, 7], inw, u, v);
    // Mouth of a stair in the upper tier, with white walls beside it.
    if (!corner && (!short || k % 2)) {
      const T = 0.5, w = 1.1 / wide, y = (s) => 7.6 + ((s - 9.5) * 6.9) / 11.8, q = (t, s, h) => mix(P(a, s, h), P(b, s, h), t), along = [b.c[0] - a.c[0], 0, b.c[1] - a.c[1]];
      f.quad(DARK, q(T - w, 13, y(13)), q(T + w, 13, y(13)), q(T + w, 13, y(13) + 2.1), q(T - w, 13, y(13) + 2.1), inw);
      for (const s of [-1, 1]) f.quad(WHITE, q(T + s * w, 12.95, y(12.95)), q(T + s * w, 16.4, y(16.4)), q(T + s * w, 16.4, y(16.4) + 1), q(T + s * w, 12.95, y(13) + 2.3), along.map((v) => v * s));
      for (const s of [-1, 1]) f.quad(WHITE, q(T + s * w, 12.95, y(13)), q(T + s * w * 1.25, 12.95, y(13)), q(T + s * w * 1.25, 12.95, y(13) + 2.3), q(T + s * w, 12.95, y(13) + 2.3), inw);
      f.quad(WHITE, q(T - w * 1.25, 12.94, y(13) + 2.05), q(T + w * 1.25, 12.94, y(13) + 2.05), q(T + w * 1.25, 12.94, y(13) + 2.3), q(T - w * 1.25, 12.94, y(13) + 2.3), inw);
      f.quad(RISER, q(T - w, 13, y(13) + 2.2), q(T + w, 13, y(13) + 2.2), q(T + w, 16.4, y(16.4) + 0.1), q(T - w, 16.4, y(16.4) + 0.1), UP);
    }
  }

  // The white base: ground floor with shops and doors, a dark band of windows between white posts, a parapet, the deck.
  for (const [k, bay] of BASE.entries()) {
    const { strip, out, len, a, b } = stretch(bay), n = Math.max(1, Math.round(len(OUT) / 3.9)), inner = OUT - 0.35;
    strip(WHITE, base(OUT, -1.5), base(OUT, 0.25), out); strip(WHITE, [OUT, 3.5], [OUT, 5], out); strip(WHITE, [OUT, 6.7], [OUT, FLOOR + 0.75], out);
    strip(WHITE, [OUT, FLOOR + 0.75], [OUT - 0.25, FLOOR + 0.75], UP); strip(WHITE, [OUT - 0.25, FLOOR], [OUT - 0.25, FLOOR + 0.75], out.map((v) => -v));
    strip(WHITE, [OUT, 5], [inner, 5], UP); strip(WHITE, [OUT, 6.7], [inner, 6.7], DOWN); strip(WHITE, [OUT, 3.5], [inner, 3.5], DOWN);
    strip(DECK, [OUT - 0.25, FLOOR], [15.2, FLOOR], UP); strip(RECESS, [15.2, FLOOR], [15.2, 10.2], out);
    for (let i = 0; i < n; i++) {
      const t0 = i / n, t1 = (i + 1) / n, w = 0.17 / len(OUT), seed = (k * 5 + i * 3) % 8, ends = n === 1 && len(OUT) < 5;
      strip(seed % 3 ? UNLIT : ROOM, [inner, 5], [inner, 6.7], out, t0, t1);
      for (const [u, v] of [[t0, t0 + w], [t1 - w, t1]]) strip(WHITE, [OUT, 5], [OUT, 6.7], out, u, v);
      // Ground floor: glazed shop, plain wall, or a door in the wall.
      if (ends || seed === 1 || seed === 4 || seed === 6) { strip(WHITE, base(OUT, 0.25), [OUT, 3.5], out, t0, t1); if (!ends && seed !== 4) { const m = (t0 + t1) / 2, d = 0.6 / len(OUT); strip(RAIL, base(OUT + 0.03, 0.02), base(OUT + 0.03, 2.35), out, m - d * 1.15, m + d * 1.15); strip(RECESS, base(OUT + 0.05, 0.02), base(OUT + 0.05, 2.25), out, m - d, m + d); } continue; }
      strip(seed % 2 ? LIT : ROOM, base(inner, 0.25), [inner, 3.5], out, t0, t1);
      for (const [u, v] of [[t0, t0 + w], [t1 - w, t1]]) strip(WHITE, base(OUT, 0.25), [OUT, 3.5], out, u, v);
      for (const u of [0.33, 0.67]) { const m = t0 + (t1 - t0) * u; strip(RAIL, base(inner + 0.05, 0.25), [inner + 0.05, 3.5], out, m - w * 0.2, m + w * 0.2); }
      strip(RAIL, [inner + 0.05, 2.75], [inner + 0.05, 2.85], out, t0, t1);
    }
  }
  // Both ends of the base are closed by a wall.
  for (const [n, s] of [[BASE[0].a, -1], [BASE.at(-1).b, 1]]) f.quad(WHITE, P(n, BACK - 0.5, low(n, BACK) - 1.5), P(n, OUT, low(n, OUT) - 1.5), P(n, OUT, FLOOR + 0.75), P(n, BACK - 0.5, FLOOR + 0.75), [-n.d[1] * s, 0, n.d[0] * s]);

  // Everywhere else: a plain white ground floor set back under the stand, a slab, and an open gallery in shadow above it.
  for (const [k, bay] of REAR.entries()) {
    const { strip, out, len } = stretch(bay), n = Math.max(1, Math.round(len(BACK) / 4.5)), w = 0.2 / len(BACK);
    for (let i = 0; i < n; i++) {
      const t0 = i / n, t1 = (i + 1) / n, seed = (k * 3 + i * 5) % 7, hex = seed < 3 ? WHITE : seed < 4 ? LIT : seed < 6 ? ROOM : RECESS;
      strip(hex, base(BACK, 0.2), [BACK, 3.9], out, t0, t1);
      if (hex !== WHITE) for (const [u, v] of [[t0, t0 + w], [(t0 + t1 - w / 2) / 2, (t0 + t1 + w / 2) / 2], [t1 - w, t1]]) strip(WHITE, base(BACK + 0.08, 0), [BACK + 0.08, 3.9], out, u, v);
    }
    strip(RISER, base(BACK, -1.5), base(BACK, 0.2), out);
    strip(BEAM, [21, 3.9], [21, 4.5], out); strip(BEAM, [BACK, 3.9], [21, 3.9], DOWN); strip(DECK, [21, 4.5], [16.5, 4.5], UP);
    strip(k % 4 ? RAW : ROOM, [16.5, 4.5], [16.5, 10.6], out);
    for (const y of [5, 5.55]) strip(RAIL, [20.9, y], [20.9, y + 0.06], out);
  }
  // The front of dark glass round the south-west corner, on white columns.
  for (const [k, bay] of FRONT.entries()) {
    const { strip, out, inw, a } = stretch(bay), s = 22.2, y0 = 4, y1 = 10.2;
    for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) strip((k * 5 + i * 3 + j) % 4 ? BLACK : BLACK_LIT, [s, y0 + j * 3.1], [s, y0 + (j + 1) * 3.1], out, i / 4, (i + 1) / 4);
    for (const y of [y0 - 0.15, 7.02, y1]) strip(RAIL, [s + 0.05, y], [s + 0.05, y + 0.14], out);
    strip(DARK, [s, y0], [20.5, y0], DOWN); strip(DARK, [s, y1 + 0.14], [18, y1 + 0.14], UP); strip(DARK, [s - 0.1, y0], [s - 0.1, y1], inw);
    p.limb(P(a, 21.6, low(a, 21.6) - 0.5), P(a, 21.6, y0), 0.26, 0.26, STEEL, 10);
  }

  // Beams under the roof: curved, white, deep at the back and thin at the lip.
  const arch = [[20.9, 13.4, 0.7], [20.6, 17.2, 0.7], [18.2, 18.7, 0.75], [14.5, 19.9, 0.7], [10, 20.6, 0.55], [5.6, 21, 0.4]];
  for (const { a, i, part } of [...BAYS, ...SIDES.slice(0, 1).flatMap(() => cut(EAST, 14).concat(cut(WEST, 14)).filter((b) => b.i % 2).map((b) => ({ ...b, i: 0 })))]) {
    const S = [-a.d[1] * 0.17, a.d[0] * 0.17], q = (j, e, s) => { const [r, y, h] = arch[j], v = P(a, j ? r : r, y + (j > 1 ? e * h * 0.5 : 0)); const lean = j < 2 ? e * 0.35 : 0; return [v[0] + S[0] * s + a.d[0] * lean, v[1], v[2] + S[1] * s + a.d[1] * lean]; };
    for (let j = 0; j < 5; j++) {
      f.quad(STEEL, q(j, -1, -1), q(j, -1, 1), q(j + 1, -1, 1), q(j + 1, -1, -1), j < 2 ? [-a.d[0], -0.2, -a.d[1]] : DOWN);
      for (const s of [-1, 1]) f.quad(STEEL, q(j, -1, s), q(j, 1, s), q(j + 1, 1, s), q(j + 1, -1, s), [S[0] * s, 0, S[1] * s]);
    }
    f.quad(STEEL, q(5, -1, -1), q(5, -1, 1), q(5, 1, 1), q(5, 1, -1), [-a.d[0], 0, -a.d[1]]);
    // A loudspeaker under every beam and a lamp on the lip.
    const [x, y, z] = P(a, 8, 19.6); p.limb([x, y, z], [x, 20.6, z], 0.04, 0.04, DARK, 4); p.box(0.7, 1, 0.7, DARK, x, y - 0.3, z);
  }
  for (const bay of BAYS) for (const t of [0.17, 0.5, 0.83]) {
    const o = P(bay.a, 6.1, 22), e = P(bay.b, 6.1, 22), v = mix(o, e, t), [dx, dz] = bay.a.d;
    p.limb([v[0], 21.6, v[2]], [v[0], 22.5, v[2]], 0.05, 0.05, RAIL, 4);
    p.limb([v[0], 22.5, v[2]], [v[0] - dx * 0.35, 22.3, v[2] - dz * 0.35], 0.28, 0.28, DARK, 6); p.limb([v[0] - dx * 0.35, 22.3, v[2] - dz * 0.35], [v[0] - dx * 0.4, 22.27, v[2] - dz * 0.4], 0.24, 0.24, LAMP, 6);
  }

  for (const c of CLAWS) claw(f, P, c, c.deck ? FLOOR : low(c.n, POST) - 0.8);
  // Crosses between every other pair.
  for (const c of CLAWS) if (c.pair !== undefined && c.pair % 2 === 0 && c.o < 0) {
    const o = CLAWS.find((v) => v !== c && v.pair === c.pair && v.o > 0 && v.n.d[0] === c.n.d[0]), y0 = c.deck ? FLOOR + 0.1 : low(c.n, POST) + 0.1;
    for (const [y, z] of [[y0, 13], [13, y0], [13.2, 13.2], [14.4, 17.6], [17.6, 14.4]]) p.limb(P(c.n, POST + (y > 13.5 ? 0.6 : 0), y), P(o.n, POST + (y > 13.5 ? 0.6 : 0), z), 0.09, 0.09, STEEL, 6);
  }
  // On the deck: flagpoles along the parapet, and kiosks against the wall.
  for (let i = 0; i < 12; i++) {
    const n = WEST.node((i + 0.5) / 12), [x, y, z] = P(n, OUT - 0.7, FLOOR), h = 6;
    p.limb([x, y, z], [x, y + h, z], 0.06, 0.04, STEEL, 6);
    for (const s of [-1, 1]) f.quad(i % 3 ? FLAG : WHITE, [x, y + h - 0.1, z], [x + 0.25, y + h - 0.35, z + 0.75], [x + 0.2, y + h - 2.1, z + 0.6], [x, y + h - 2, z], [s, 0, -0.3 * s]);
  }
  for (const [t, w, hex] of [[0.1, 5, WHITE], [0.27, 2.4, KIOSK], [0.41, 5.5, WHITE], [0.56, 4, RISER], [0.73, 6, WHITE], [0.9, 3, KIOSK]]) {
    const [x, , z] = P(WEST.node(t), 16.6, 0);
    p.block(x - 1.3, x + 1.3, FLOOR, FLOOR + 2.5, z - w / 2, z + w / 2, hex);
    if (w > 3) { f.quad(ROOM, [x - 1.32, FLOOR + 1.1, z - w * 0.4], [x - 1.32, FLOOR + 1.1, z + w * 0.25], [x - 1.32, FLOOR + 2.1, z + w * 0.25], [x - 1.32, FLOOR + 2.1, z - w * 0.4], [-1, 0, 0]); p.block(x - 1.75, x - 1.3, FLOOR + 2.15, FLOOR + 2.25, z - w / 2, z + w / 2, DARK); }
  }
  // The big screen hangs under the roof at the north end.
  p.block(16, 24, 15.6, 20, -HZ - 13.4, -HZ - 13, DARK); f.quad(SCREEN, [16.3, 15.9, -HZ - 12.98], [23.7, 15.9, -HZ - 12.98], [23.7, 19.7, -HZ - 12.98], [16.3, 19.7, -HZ - 12.98], [0, 0, 1]);
  field(p, f, ground);
}

/** One claw: a post, a horn that swells out past the eaves, and a raking beam from its foot back in under the seats. */
function claw(f, P, { n }, y0) {
  const w = 0.24, side = [-n.d[1], n.d[0]], N = (s) => [side[0] * s, 0, side[1] * s], O = (v, s) => { const q = P(n, ...v); return [q[0] + side[0] * s, q[1], q[2] + side[1] * s]; };
  const face = (hex, a, b, dir) => f.quad(hex, O(a, -w), O(a, w), O(b, w), O(b, -w), dir), out = [n.d[0], 0, n.d[1]], inw = out.map((v) => -v);
  // Post.
  face(STEEL, [POST + 0.28, y0], [POST + 0.28, 13], out); face(STEEL, [POST - 0.28, y0], [POST - 0.28, 13], inw);
  for (const s of [-1, 1]) f.quad(STEEL, O([POST - 0.28, y0], s * w), O([POST + 0.28, y0], s * w), O([POST + 0.28, 13], s * w), O([POST - 0.28, 13], s * w), N(s));
  // The curved flange, from the eaves out, round and in under the stand.
  const line = [[22, 18.5], [22.75, 17.95], [23.45, 17.05], [23.95, 16], [24.1, 15.1], [23.95, 14.35], [23.4, 13.65], [22.4, 12.95], [21.2, 12.2], [14.4, 8.3]];
  const inner = [[21.7, 18.3], [22.35, 17.75], [22.95, 16.95], [23.4, 16], [23.55, 15.2], [22.6, 14.95], [21.75, 14.85], [21.75, 14.5], [21.2, 13.3], [14.4, 9.3]];
  for (let i = 1; i < line.length; i++) {
    const [a, b, c, d] = [line[i - 1], line[i], inner[i], inner[i - 1]], dir = [a[1] - b[1], b[0] - a[0]]; // outwards: right of the way down
    face(STEEL, a, b, [n.d[0] * dir[0], dir[1], n.d[1] * dir[0]]);
    if (i < 6) face(STEEL, d, c, [-n.d[0] * dir[0], -dir[1], -n.d[1] * dir[0]]);
    for (const s of [-1, 1]) f.quad(STEEL, O(a, s * w), O(b, s * w), O(c, s * w), O(d, s * w), N(s));
  }
  // The web: grey mesh with a zigzag of thin bars.
  const web = [[21.75, 18.2], [22.35, 17.75], [22.95, 16.95], [23.4, 16], [23.55, 15.2], [22.6, 14.95], [21.75, 14.85]];
  for (const s of [-1, 1]) {
    for (let i = 1; i < web.length - 1; i++) f.tri(WEB, O(web[0], s * 0.04), O(web[i], s * 0.04), O(web[i + 1], s * 0.04), N(s));
    for (const [a, b] of [[[21.75, 17.2], [22.95, 16.95]], [[21.75, 16.9], [23.5, 15.3]], [[21.75, 15.9], [23.4, 16]], [[21.75, 15.6], [22.7, 14.95]]]) f.quad(STEEL, O(a, s * 0.06), O(b, s * 0.06), O([b[0], b[1] + 0.09], s * 0.06), O([a[0], a[1] + 0.09], s * 0.06), N(s));
  }
}

/** The pitch, 105 by 68 metres, mown in stripes and laid on the terrain, with its lines, two goals and the boards round it. */
function field(p, f, ground) {
  const L = 52.5, W = 34, lay = (hex, x0, x1, z0, z1, h) => {
    const nx = Math.ceil((x1 - x0) / 5), nz = Math.ceil((z1 - z0) / 5), q = (i, k) => { const x = x0 + ((x1 - x0) * i) / nx, z = z0 + ((z1 - z0) * k) / nz; return [x, ground(x, z) + h, z]; };
    for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) f.quad(hex, q(i, k), q(i + 1, k), q(i + 1, k + 1), q(i, k + 1), [0, 1, 0]);
  };
  for (let i = 0; i < 20; i++) lay(GRASS[i % 2], -W - 2.5, W + 2.5, -L - 2 + ((2 * L + 4) * i) / 20, -L - 2 + ((2 * L + 4) * (i + 1)) / 20, 0.07);
  const t = 0.07, line = (x0, x1, z0, z1) => lay(LINE, Math.min(x0, x1) - t, Math.max(x0, x1) + t, Math.min(z0, z1) - t, Math.max(z0, z1) + t, 0.1);
  const arc = (x, z, r, a0, a1) => { const n = Math.ceil(((a1 - a0) * r) / 1.2), q = (i, d) => { const a = a0 + ((a1 - a0) * i) / n, u = x + Math.cos(a) * (r + d), v = z + Math.sin(a) * (r + d); return [u, ground(u, v) + 0.1, v]; }; for (let i = 0; i < n; i++) f.quad(LINE, q(i, -t), q(i + 1, -t), q(i + 1, t), q(i, t), [0, 1, 0]); };
  for (const s of [-1, 1]) {
    line(s * W, s * W, -L, L); line(-W, W, s * L, s * L);
    for (const [w, d] of [[20.16, 16.5], [9.16, 5.5]]) { line(-w, w, s * (L - d), s * (L - d)); for (const e of [-1, 1]) line(e * w, e * w, s * L, s * (L - d)); }
    line(-0.05, 0.05, s * (L - 11), s * (L - 11));
    const a = Math.acos(5.5 / 9.15); arc(0, s * (L - 11), 9.15, -s * Q - a, -s * Q + a);
    // Goal: white posts, the net a few threads.
    const y = ground(0, s * L), z = s * L, back = z + s * 1.8;
    for (const e of [-3.66, 3.66]) { p.limb([e, y - 0.2, z], [e, y + 2.44, z], 0.06, 0.06, LINE, 8); p.limb([e, y + 2.44, z], [e, y, back], 0.025, 0.025, LINE, 4); p.limb([e, y + 0.08, z], [e, y + 0.08, back], 0.025, 0.025, LINE, 4); }
    p.limb([-3.66, y + 2.44, z], [3.66, y + 2.44, z], 0.06, 0.06, LINE, 8); p.limb([-3.66, y + 0.08, back], [3.66, y + 0.08, back], 0.025, 0.025, LINE, 4);
    for (let i = 1; i < 12; i++) { const x = -3.66 + (7.32 * i) / 12; p.limb([x, y + 2.44, z], [x, y + 0.1, back], 0.008, 0.008, LINE, 3); }
    for (let i = 1; i < 5; i++) p.limb([-3.66, y + 2.44 * (1 - i / 5), z + (s * 1.8 * i) / 5], [3.66, y + 2.44 * (1 - i / 5), z + (s * 1.8 * i) / 5], 0.008, 0.008, LINE, 3);
  }
  line(-W, W, 0, 0); arc(0, 0, 9.15, 0, 4 * Q); line(-0.05, 0.05, 0, 0);
  // Boards without any names on them: behind the goals and along the east side.
  const board = (x0, z0, x1, z1, dir, i) => { const a = ground(x0, z0), b = ground(x1, z1); for (const s of [-1, 1]) f.quad(s < 0 ? DARK : [DARK, FLAG, KIOSK, WHITE][i % 4], [x0, a - 0.1, z0], [x1, b - 0.1, z1], [x1, b + 0.9, z1], [x0, a + 0.9, z0], dir.map((v) => v * s)); };
  for (const s of [-1, 1]) for (let i = 0; i < 10; i++) board(-30 + i * 6, s * (L + 3.4), -24.1 + i * 6, s * (L + 3.4), [0, 0, -s], i * 3);
  for (let i = 0; i < 16; i++) board(W + 3, -48 + i * 6, W + 3, -42.1 + i * 6, [-1, 0, 0], i * 3 + 1);
}

const box = ([x, z], r) => [[x - r, z - r], [x + r, z - r], [x + r, z + r], [x - r, z + r]];
/** What the bike meets: the stands from the first row to the wall of the ground floor, the base, the claws and the columns. */
const SOLIDS = [
  ...BAYS.map(({ a, b }) => [at(a, LOW[0]), at(a, BACK), at(b, BACK), at(b, LOW[0])]),
  ...BASE.map(({ a, b }) => [at(a, BACK - 0.6), at(a, OUT), at(b, OUT), at(b, BACK - 0.6)]),
  ...CLAWS.filter((c) => !c.deck).map((c) => box(at(c.n, POST), 0.35)), ...FRONT.map(({ a }) => box(at(a, 21.6), 0.3)),
];

// ---------------------------------------------------------------------------------------------------------------------------------------------
// The office south of it: a slab of pale blue glass with one upright fold in its broad side. Five floors are cut out of the corner towards the
// arena; there black glass with thin white waves stands back under the overhang. Height and outline from the map, the rest from the same photo;
// its east side is a guess, and the low wing to the south is not on the map, so it is not here.
const PANELS = ['#778591', '#6c7b88', '#818e99', '#647481'].map((c) => paint(c, 'enamel')), PANEL_LIT = paint('#53636f', 'paneRoom'), JOINT = paint('#626b72', 0), UNDER = paint('#93a2b0', 0), RIM = paint('#d9dcdc', 0), LACE = paint('#dfe1df', 0), SEDUM = paint('#6a5237', 0), GRAVEL = paint('#8c8d8b', 'roofing');
const HERE = [731, 236], loc = ([x, z]) => [x - HERE[0], z - HERE[1]];
const SLAB = [[724.1, 205.2], [742.4, 205.4], [742.6, 267.7], [724.8, 267.7], [718.9, 239.3]].map(loc);
const FOLD = 227, onFace = (z) => 718.9 + ((239.3 - z) * 5.2) / 34.1; // x of the broad side at z, north of the fold
const LEG = [[onFace(FOLD), FOLD], [742.45, FOLD], [742.6, 267.7], [724.8, 267.7], [718.9, 239.3]].map(loc), GLASSED = [[724.2, 213.4], [742.4, 213.4], [742.4, FOLD], [722.6, FOLD]].map(loc);

function office(p, f, drop, ground) {
  const TOP = 43, CUT = 20.2, FLOORS = 11, h = TOP / FLOORS, up = [0, 1, 0];
  const edges = (ring) => ring.map((a, i) => { const b = ring[(i + 1) % ring.length], len = Math.hypot(b[0] - a[0], b[1] - a[1]); return { a, b, len, n: [(b[1] - a[1]) / len, -(b[0] - a[0]) / len] }; });
  const P = (e, t, y, d) => [e.a[0] + (e.b[0] - e.a[0]) * t + e.n[0] * d, y, e.a[1] + (e.b[1] - e.a[1]) * t + e.n[1] * d], N = (e) => [e.n[0], 0, e.n[1]];
  const tone = (i, k, s) => { const v = Math.sin(i * 12.9 + k * 78.2 + s * 37.7) * 43758.5; return v - Math.floor(v); };
  /** A wall of glass panels in flat rows: each row its own tone, some panels off it. */
  const panels = (e, y0, y1, s) => {
    const n = Math.round(e.len / 1.35), rows = Math.round((y1 - y0) / h), r = (y1 - y0) / rows;
    f.quad(JOINT, P(e, 0, y0, 0), P(e, 1, y0, 0), P(e, 1, y1, 0), P(e, 0, y1, 0), N(e));
    for (let k = 0; k < rows; k++) for (let i = 0; i < n; i++) {
      const v = tone(i, k, s), row = Math.round(y0 / h) + k, hex = v > 0.93 ? PANEL_LIT : PANELS[(row + (v < 0.1 ? 1 + Math.floor(v * 29) : 0)) % 4], g = 0.025 / e.len;
      f.quad(hex, P(e, i / n + g, y0 + r * k + 0.05, 0.04), P(e, (i + 1) / n - g, y0 + r * k + 0.05, 0.04), P(e, (i + 1) / n - g, y0 + r * (k + 1) - 0.05, 0.04), P(e, i / n + g, y0 + r * (k + 1) - 0.05, 0.04), N(e));
    }
  };
  /** Black glass by the floor, with thin white bands that run in waves. */
  const waves = (e, y0, y1, s) => {
    const n = Math.max(1, Math.round(e.len / 1.6)), rows = Math.round((y1 - y0) / h);
    for (let k = 0; k < rows; k++) for (let i = 0; i < n; i++) f.quad(tone(i >> 1, k, s) > 0.7 ? BLACK_LIT : BLACK, ...[[i, k], [i + 1, k], [i + 1, k + 1], [i, k + 1]].map(([a, b]) => P(e, a / n, y0 + ((y1 - y0) * b) / rows, 0)), N(e));
    const m = Math.max(3, Math.round(e.len / 1.5));
    for (let k = 0; k < rows * 2 + 1; k++) {
      const from = (k % 3 === 1 ? 0.25 : k % 5 === 3 ? 0.14 : 0), y = (t) => y0 + 1.1 + k * h * 0.48 + 0.16 * Math.sin(t * 7 + k * 0.5);
      if (y(0) > y1 - 0.4) break;
      for (let i = Math.floor(from * m); i < m; i++) {
        const a = i / m, b = (i + 1) / m, q = (t, v, d) => P(e, t, y(t) + v, d);
        f.quad(LACE, q(a, 0, 0.35), q(b, 0, 0.35), q(b, 0.2, 0.35), q(a, 0.2, 0.35), N(e));
        f.quad(LACE, q(a, 0.2, 0.02), q(b, 0.2, 0.02), q(b, 0.2, 0.35), q(a, 0.2, 0.35), up); f.quad(LACE, q(a, 0, 0.02), q(b, 0, 0.02), q(b, 0, 0.35), q(a, 0, 0.35), [0, -1, 0]);
      }
    }
  };
  edges(SLAB).forEach((e, i) => panels(e, CUT, TOP, i));
  f.quad(UNDER, ...[SLAB[0], SLAB[1], [11.45, -9], [onFace(FOLD) - HERE[0], -9]].map(([x, z]) => [x, CUT, z]), [0, -1, 0]); // the overhang from below
  const legs = edges(LEG); legs.forEach((e, i) => (i ? panels(e, i === 0 ? 0 : 0.3, CUT, i + 9) : f.quad(JOINT, P(e, 0, -1, 0), P(e, 1, -1, 0), P(e, 1, CUT, 0), P(e, 0, CUT, 0), N(e))));
  for (const e of legs) if (e !== legs[0]) f.quad(DARK, P(e, 0, -drop - 1.5, 0.02), P(e, 1, -drop - 1.5, 0.02), P(e, 1, 0.35, 0.02), P(e, 0, 0.35, 0.02), N(e));
  edges(GLASSED).forEach((e, i) => { if (i !== 2) waves(e, 0, CUT, i); if (i !== 2) f.quad(DARK, P(e, 0, -drop - 1.5, 0), P(e, 1, -drop - 1.5, 0), P(e, 1, 0, 0), P(e, 0, 0, 0), N(e)); });
  // Way in from the street, in the black glass; a white canopy over it.
  const west = edges(GLASSED)[3], g = ground(...west.a);
  for (const t of [0.42, 0.56]) f.quad(LIT, P(west, t, g, 0.05), P(west, t + 0.12, g, 0.05), P(west, t + 0.12, g + 2.5, 0.05), P(west, t, g + 2.5, 0.05), N(west));
  { const [x, y, z] = P(west, 0.55, g + 2.75, 0.8); p.box(1.6, 0.18, 5, LACE, x, y, z); }
  // Roof: a white line round the parapet, gravel, brown sedum at the south end, and the white box with its door.
  const g0 = p.grow(SLAB, -0.35), flat = (ring, y, hex) => { for (let i = 1; i < ring.length - 1; i++) f.tri(hex, [ring[0][0], y, ring[0][1]], [ring[i][0], y, ring[i][1]], [ring[i + 1][0], y, ring[i + 1][1]], up); };
  f.walls(SLAB, TOP, TOP + 0.35, RIM); f.walls(g0, TOP - 0.6, TOP + 0.35, RIM, true); flat(g0, TOP - 0.6, GRAVEL);
  SLAB.forEach((a, i) => { const k = (i + 1) % SLAB.length, b = SLAB[k]; f.quad(RIM, [a[0], TOP + 0.35, a[1]], [b[0], TOP + 0.35, b[1]], [g0[k][0], TOP + 0.35, g0[k][1]], [g0[i][0], TOP + 0.35, g0[i][1]], up); });
  p.block(-5.4, 11, TOP - 0.6, TOP - 0.45, 21, 31, SEDUM);
  p.block(-3.5, 7.5, TOP - 0.6, TOP + 4.6, 8, 19, RIM); p.block(-3.9, 7.9, TOP + 4.6, TOP + 4.75, 7.6, 19.4, GRAVEL);
  for (let i = 0; i < 12; i++) for (let k = 0; k < 6; k++) { const o = (k % 2) * 0.45; f.quad(JOINT, [-3.52, TOP + 0.1 + k * 0.72, 8.3 + i * 0.88 + o], [-3.52, TOP + 0.1 + k * 0.72, 8.55 + i * 0.88 + o], [-3.52, TOP + 0.35 + k * 0.72, 8.55 + i * 0.88 + o], [-3.52, TOP + 0.35 + k * 0.72, 8.3 + i * 0.88 + o], [-1, 0, 0]); }
  f.quad(DARK, [-3.55, TOP - 0.5, 14.5], [-3.55, TOP - 0.5, 17], [-3.55, TOP + 1.9, 17], [-3.55, TOP + 1.9, 14.5], [-1, 0, 0]);
  for (const [x, z, w, d] of [[2, -20, 5, 2], [4, -12, 3, 3], [1, -3, 6, 1.6], [6, 2, 2.4, 2.4]]) p.block(x - w / 2, x + w / 2, TOP - 0.6, TOP + 0.7, z - d / 2, z + d / 2, RIM);
}

export default [
  { name: 'Gamla Ullevi', at: [742, 100], origin: MID, heading: 0, door: [-61.5, 0], open: true, hollow: true, solids: SOLIDS, build: arena },
  { name: 'Glass office by Gamla Ullevi', at: [733, 250], origin: HERE, heading: 0, door: [-8.8, -8], open: true, solids: [LEG, GLASSED], build: office },
];
