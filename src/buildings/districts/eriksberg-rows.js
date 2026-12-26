// The town houses on Eriksberg's plateau, sixteen rows in pairs round a garden lane. docs/reference/eriksberg-docks.md says what was
// read from the city's aerial photos and what is assumed. Every home opens to the west on its top floor: in the western row of a pair
// that is a pit behind the wall to the street, in the eastern one a terrace above the garden behind a low parapet.
import { LAMELLA } from '../styles.js';

const WHITE = '#dcdcd6', EDGE = '#dedfdb', PALE = ['#d6d8d8', '#cfd2d3'], DARK = '#70767a', FRAME = '#8d9294', LID = '#d9dbda', FENCE = '#77604d';
const LOW = 6.5, TOP = 8.8; // m: parapet of the terraces, and of the top floor
const HOME = 7.6, HEAD = 4.4, HEAD_HOME = 9; // m along the row: a home, the dark roof at the end of a row, and the home under it
const PIT = 2.7, WALL = 0.75; // m from the western edge: where the top floor begins, and how thick the wall before a pit is

// The western and the eastern edge of each row from north to south [x east, y north, ...], and the end with the dark roof.
// First the side the street is on: W for the western row of a pair. Last, for an eastern row with its head in the north, how far south its low wing reaches.
const ROWS = [
  ['W', 'N', [-3826.1, -920.8, -3823, -952.2], [-3815.1, -919.7, -3811.9, -951.2]],
  ['E', 'N', [-3798.1, -920, -3794.8, -949.2], [-3787.7, -918.9, -3784.6, -948.1], 5.4],
  ['W', 'S', [-3822.7, -954.5, -3819.6, -985.6], [-3811.7, -953.6, -3808.6, -984.5]],
  ['E', 'S', [-3795.6, -952, -3791.9, -983.7], [-3785.4, -950.8, -3781.8, -982.5]],
  ['W', 'N', [-3773.4, -916.6, -3769.8, -948], [-3763.4, -915.4, -3759.7, -946.8]],
  ['E', 'N', [-3746.4, -912.7, -3742.4, -951.8], [-3736.1, -911.7, -3732.1, -950.8], 7.3],
  ['W', 'S', [-3769.5, -949.7, -3765.6, -980.6], [-3760.1, -948.5, -3756.1, -979.3]],
  ['E', 'S', [-3740.6, -953.9, -3737.7, -974, -3740.6, -982], [-3730.3, -952.9, -3727.7, -974.9, -3731.3, -985.1]],
  ['W', 'N', [-3718.7, -912.3, -3715.5, -950.9], [-3708.5, -911.5, -3705.1, -949.6]],
  ['E', 'N', [-3690.9, -909.5, -3686.8, -955.3], [-3683, -908.8, -3678.8, -954.6], 5],
  ['W', 'S', [-3716.4, -953.5, -3713.1, -982.6, -3716.1, -991], [-3705.3, -952.3, -3701.4, -984.9, -3705.7, -995.5]],
  ['E', 'S', [-3687.4, -958.9, -3683.9, -996.6, -3685.6, -1002.8], [-3676.7, -957.5, -3672.9, -996.9, -3676.9, -1005.7]],
  ['W', 'N', [-3665.3, -905.2, -3661.1, -953.1], [-3656.8, -904.5, -3652.5, -952.3]],
  ['E', 'N', [-3639.4, -901.6, -3633.9, -957.6], [-3630.1, -900.8, -3624.6, -956.7], 5],
  ['W', 'S', [-3662, -957.1, -3657.3, -1004.1], [-3652.3, -956.1, -3647.7, -1003.1]],
  ['E', 'S', [-3633, -959.7, -3629.5, -1000.3], [-3623.4, -958.8, -3619.9, -999.5]],
];

// Solar panels, row by row from the aerial photo of 2025, which has these roofs 1 m too far west and 3.4 m too far south: [x, z, x, z, width] as in eriksberg-panels.js.
const PANELS = {
  13: [[-3659.9, 921.6, -3659.4, 927.1, 1.8], [-3657.3, 921.1, -3656.8, 926.6, 1.4]],
  14: [[-3631.7, 917.1, -3631.1, 923.9, 4.7], [-3630.7, 925.2, -3630.1, 932.2, 4.7], [-3629, 941.8, -3628.4, 947.9, 3.6]],
  16: [[-3624.9, 982.8, -3624.3, 988.4, 4], [-3623, 988.4, -3622.8, 991.2, 2.1]],
};

const upper = (y, u = 0.8) => [{ u, w: 2.2, win: 2, y: [y + 0.8, y + 2.3] }, { u: u + 3.6, w: 1.4, win: 1, y: [y + 0.8, y + 2.3] }].map((p) => (y > 5 ? { ...p, off: 0.03 } : p)); // before the edge of the roof below
const STREET = [{ u: 5, w: 1, door: '#5c6367', over: 1 }, { u: 0.4, w: 3.9, box: WHITE, roof: LID, h: 2.6, deep: 1.4, win: 2, y: [1.3, 2.1] }, ...upper(2.9), ...upper(5.6)];
const GARDEN = [{ u: 0.4, w: 3.8, box: WHITE, roof: LID, h: 2.6, deep: 2, win: 3, y: [0.15, 2.25] }, { u: 4.9, w: 1.8, win: 2, y: [0.15, 2.25] }, ...upper(2.9),
  { u: 1.2, w: 2.7, box: WHITE, roof: LID, h: 2.1, deep: 1.9, off: 5.3 }, // the shed by the lane, and fences between the gardens
  { u: 0, w: 0.07, box: FENCE, h: 1.2, deep: 4.6, off: 2.6 }, { u: 4.2, w: 3.3, box: FENCE, h: 1.2, deep: 0.07, off: 7.1 }];
/** The garden front beside a low wing `deep` metres long, which covers the rest. */
const corner = (deep) => [[0.15, 2.25], [3.7, 5.2]].map((y) => ({ u: deep + 0.4, w: Math.min(2.2, HEAD_HOME - deep - 0.8), win: 2, y }));
/** A home's `parts` along a front that bends `c` metres from its start: those before and those after the bend; what lies across it is cut off at the bend, on its longer side. */
const bent = (parts, c) => {
  const sides = [[], []];
  for (const p of parts) {
    const after = p.u + p.w / 2 > c, from = after ? Math.max(p.u, c + 0.3) : p.u, to = after ? p.u + p.w : Math.min(p.u + p.w, c - 0.3);
    if (to > from) sides[+after].push({ ...p, u: after ? from - c : from, w: to - from });
  }
  return sides;
};
/** Windows in an end wall: at these places along it, on these floors. */
const end = (us, floors) => floors.flatMap((y) => us.map((u) => ({ u, w: 1.4, win: 1, y: [y + 0.9, y + 2.2], off: y > 5 ? 0.1 : 0 })));

/** The top floor as slabs on the roof (the long strip with a box at the northern end of every home, the head, the wall before the pits), and the fronts home by home. */
function build([street, head, west, east, wing]) {
  const part = (line, i) => Math.hypot(line[2 * i + 2] - line[2 * i], line[2 * i + 3] - line[2 * i + 1]);
  const lens = Array.from({ length: west.length / 2 - 1 }, (_, i) => (part(west, i) + part(east, i)) / 2);
  let len = 0;
  const ends = lens.map((l) => (len += l)); // where each straight part ends: the bends, and the end of the row
  /** The place `s` metres along the row from the north, `t` metres from its western edge, or with `fromEast` from the eastern one. */
  const at = (s, t, fromEast) => {
    let i = 0, u = s;
    while (i < lens.length - 1 && u > lens[i]) u -= lens[i++];
    const on = (line) => [0, 1].map((k) => line[2 * i + k] + (line[2 * i + 2 + k] - line[2 * i + k]) * (u / lens[i]));
    const w = on(west), e = on(east), wide = Math.hypot(e[0] - w[0], e[1] - w[1]), f = (fromEast ? wide + t : t) / wide;
    return [w[0] + (e[0] - w[0]) * f, w[1] + (e[1] - w[1]) * f];
  };
  const bends = (s0, s1) => ends.slice(0, -1).filter((s) => s > s0 && s < s1);
  /** Corners of the slabs, never quite on the walls below; EAST for the eastern edge. */
  const spot = ([s, t]) => at(Math.min(len - 0.02, Math.max(0.02, s)), t, t < 0), EAST = -0.02;
  const line = (s0, s1, t) => [s0, ...bends(s0, s1), s1].map((s) => [s, t]);
  const strip = (s0, s1, tEast, tWest) => [...line(s0, s1, tEast), ...line(s0, s1, tWest).reverse()].flatMap(spot);

  const north = head === 'N', pits = street === 'W', from = north ? HEAD : 0, to = north ? len : len - HEAD, [box, out] = pits ? [1.5, WALL] : [2.4, 0.02];
  const count = Math.round((len - HEAD_HOME) / HOME), pitch = (len - HEAD_HOME) / count; // without the one under the head
  const homes = Array.from({ length: count }, (_, i) => (north ? HEAD_HOME : 0) + i * pitch), last = homes.at(-1) + pitch; // where each begins; `last`: the one under a southern head
  const boxes = [...homes, ...(north ? [] : [last])].map((s) => [s, s + box]);
  if (north && pits) boxes.push([len - WALL, len]); // the wall at the end of the last pit
  const edge = [ // the western side: round every box, and the bends between them
    ...boxes.flatMap(([a, b]) => [[b, PIT], [b, out], [a, out], [a, PIT]]),
    ...bends(from, to).filter((s) => !boxes.some(([a, b]) => s >= a && s <= b)).map((s) => [s, PIT]),
  ].sort((a, b) => b[0] - a[0]);

  const slab = { wall: WHITE, gable: WHITE, blind: 1, cap: EDGE, h: TOP, noPlant: 1 };
  const tower = [
    { ...slab, ring: [...line(from, to, EAST), [to, PIT], ...edge, [from, PIT]].flatMap(spot) },
    { ...slab, h: TOP + 0.3, deck: DARK, ring: north ? strip(0, HEAD - 0.02, EAST, 0.02) : strip(len - HEAD + 0.02, len, EAST, 0.02) },
  ];
  if (pits) tower.push({ ...slab, ring: strip(from, to, WALL, 0.02) });

  // The western walls run south, the eastern ones north, the southern ones east and the northern ones west.
  const fronts = [], put = (a, b, parts) => fronts.push({ line: [...a, ...b], parts });
  /** A front from `s0` to `s1` along the row: beyond a bend its two edges differ in length, and the parts with them. */
  const front = (s0, s1, parts, fromEast) => {
    const a = at(s0, 0, fromEast), b = at(s1, 0, fromEast), k = Math.hypot(b[0] - a[0], b[1] - a[1]) / Math.abs(s1 - s0);
    put(a, b, parts.map((p) => ({ ...p, u: p.u * k, w: p.w * k })));
  };
  const glass = (u, w) => ({ u, w, win: Math.round(w / 1.2), y: [5.9, 7.95], off: 0.12 - PIT }); // from the top floor to the terrace
  const spans = [...homes.map((s) => [s, s + pitch, glass(box + 0.4, pitch - box - 0.8 - (north && pits && s === homes.at(-1) ? WALL : 0))]), north ? [0, HEAD_HOME, glass((wing ?? HEAD) + 0.4, HEAD_HOME - (wing ?? HEAD) - 0.8)] : [last, len, glass(box + 0.4, HEAD_HOME - HEAD - box - 0.8)]];
  for (const [a, b, terrace] of spans) {
    const western = [...(pits ? STREET : north && !a ? corner(wing) : GARDEN), terrace], eastern = pits ? [...GARDEN, ...upper(5.6)] : STREET, [c] = bends(a, b);
    if (c) {
      const w = bent(western, c - a), e = bent(eastern, b - c);
      front(a, c, w[0]), front(c, b, w[1]), front(b, c, e[0], 1), front(c, a, e[1], 1);
    } else front(a, b, western), front(b, a, eastern, 1);
  }
  put(at(len, 0), at(len, 0, 1), [...end([1.4, 5.6], [0, 2.9]), ...end([3.4, 6.6], [5.6])]);
  put(at(0, 0, 1), at(0, 0), end([1.6, 5.2], [0, 2.9, 5.6]));
  if (north) { // the low wing along the street, 7 to 8 m long: its northern wall, and the southern one to the garden
    const [a, b] = pits ? [[7, 1], [0, 1]] : [[0, 0], [-7, 0]];
    put(at(0, ...a), at(0, ...b), end([1.6, 4.4], [0, 2.9]));
    put(at(5, ...b), at(5, ...a), end([1.6, 4.4], [0, 2.9]));
  }
  return { tower, terrace: { white: FRAME, homes: fronts } };
}

const rowLook = (row, i) => ({ style: LAMELLA, fresh: 1, plain: 1, blind: 1, gable: WHITE, walls: [WHITE], roof: 'flat', cap: EDGE, deck: PALE, ...build(row),
  solar: PANELS[i + 1] && { at: PANELS[i + 1].map((field) => [...field, TOP - LOW]) } });

export const LOOKS = Object.fromEntries(ROWS.map((row, i) => [`plateauRow${i + 1}`, rowLook(row, i)]));

/** For settlePostwar(): the middle of each row, its look, and the height of its terraces' parapet instead of the map's, which is that of the top floor in some rows and of the terrace in others. */
export const HOUSES = ROWS.map(([, , w, e], i) => [(w[0] + w[2] + e[0] + e[2]) / 4, (w[1] + w[3] + e[1] + e[3]) / 4, `plateauRow${i + 1}`, LOW, 1]);
