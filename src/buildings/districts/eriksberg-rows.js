// The town houses on Eriksberg's plateau, sixteen rows in pairs round a garden lane. docs/reference/eriksberg-docks.md says what was
// read from the city's aerial photos and what is assumed. Every home opens to the west on its top floor: in the western row of a pair
// that is a pit behind the wall to the street, in the eastern one a terrace above the garden behind a low parapet.
import { LAMELLA } from '../styles.js';

const WHITE = '#dcdcd6', EDGE = '#dedfdb', PALE = ['#d6d8d8', '#cfd2d3'], DARK = '#70767a', FRAME = '#8d9294', LID = '#d9dbda', FENCE = '#77604d';
const LOW = 6.5, TOP = 8.8; // m: parapet of the terraces, and of the top floor
const HOME = 7.6, HEAD = 4.4, HEAD_HOME = 9; // m along the row: a home, the dark roof at the end of a row, and the home under it
const PIT = 2.7, WALL = 0.75; // m from the western edge: where the top floor begins, and how thick the wall before a pit is

// The western and the eastern edge of each row from north to south [x east, y north, ...], and the end with the dark roof.
// `street` is the side the street is on: W for the western row of a pair.
const ROWS = [
  ['W', 'N', [-3826.1, -920.8, -3823, -952.2], [-3815.1, -919.7, -3811.9, -951.2]],
  ['E', 'N', [-3798.1, -920, -3794.8, -949.2], [-3787.7, -918.9, -3784.6, -948.1]],
  ['W', 'S', [-3822.7, -954.5, -3819.6, -985.6], [-3811.7, -953.6, -3808.6, -984.5]],
  ['E', 'S', [-3795.6, -952, -3791.9, -983.7], [-3785.4, -950.8, -3781.8, -982.5]],
  ['W', 'N', [-3773.4, -916.6, -3769.8, -948], [-3763.4, -915.4, -3759.7, -946.8]],
  ['E', 'N', [-3746.4, -912.7, -3742.4, -951.8], [-3736.1, -911.7, -3732.1, -950.8]],
  ['W', 'S', [-3769.5, -949.7, -3765.6, -980.6], [-3760.1, -948.5, -3756.1, -979.3]],
  ['E', 'S', [-3740.6, -953.9, -3737.7, -974, -3740.6, -982], [-3730.3, -952.9, -3727.7, -974.9, -3731.3, -985.1]],
  ['W', 'N', [-3718.7, -912.3, -3715.5, -950.9], [-3708.5, -911.5, -3705.1, -949.6]],
  ['E', 'N', [-3690.9, -909.5, -3686.8, -955.3], [-3683, -908.8, -3678.8, -954.6]],
  ['W', 'S', [-3716.4, -953.5, -3713.1, -982.6, -3716.1, -991], [-3705.3, -952.3, -3701.4, -984.9, -3705.7, -995.5]],
  ['E', 'S', [-3687.4, -958.9, -3683.9, -996.6, -3685.6, -1002.8], [-3676.7, -957.5, -3672.9, -996.9, -3676.9, -1005.7]],
  ['W', 'N', [-3665.3, -905.2, -3661.1, -953.1], [-3656.8, -904.5, -3652.5, -952.3]],
  ['E', 'N', [-3639.4, -901.6, -3633.9, -957.6], [-3630.1, -900.8, -3624.6, -956.7]],
  ['W', 'S', [-3662, -957.1, -3657.3, -1004.1], [-3652.3, -956.1, -3647.7, -1003.1]],
  ['E', 'S', [-3633, -959.7, -3629.5, -1000.3], [-3623.4, -958.8, -3619.9, -999.5]],
];

/** The top floor as slabs on the roof: the head, the long strip with a box at the northern end of every home, the wall before the pits. */
function topFloor([street, head, west, east]) {
  const part = (line, i) => Math.hypot(line[2 * i + 2] - line[2 * i], line[2 * i + 3] - line[2 * i + 1]);
  const lens = Array.from({ length: west.length / 2 - 1 }, (_, i) => (part(west, i) + part(east, i)) / 2), len = lens.reduce((a, b) => a + b, 0);
  /** `s` metres along the row from the north, `t` metres from its western edge, or from the eastern one where it is below 0; never quite on the wall below. */
  const at = (s, t) => {
    let i = 0, u = Math.min(len - 0.02, Math.max(0.02, s));
    while (i < lens.length - 1 && u > lens[i]) u -= lens[i++];
    const on = (line, k) => line[2 * i + k] + (line[2 * i + 2 + k] - line[2 * i + k]) * (u / lens[i]);
    const w = [on(west, 0), on(west, 1)], e = [on(east, 0), on(east, 1)], wide = Math.hypot(e[0] - w[0], e[1] - w[1]), f = (t < 0 ? wide + t : t) / wide;
    return [w[0] + (e[0] - w[0]) * f, w[1] + (e[1] - w[1]) * f];
  };
  const between = (s0, s1) => lens.slice(0, -1).map((_, i) => lens.slice(0, i + 1).reduce((a, b) => a + b, 0)).filter((s) => s > s0 && s < s1);
  /** Round from the north-east down the eastern side and back up the western one, `edge` its corners from south to north. */
  const ring = (s0, s1, t1, edge) => [[s0, t1], ...between(s0, s1).map((s) => [s, t1]), [s1, t1], ...edge].flatMap(([s, t]) => at(s, t));

  const north = head === 'N', from = north ? HEAD : 0, to = north ? len : len - HEAD;
  const homes = 1 + Math.round((len - HEAD_HOME) / HOME), pitch = (len - HEAD_HOME) / (homes - 1), box = street === 'W' ? 1.5 : 2.4, out = street === 'W' ? WALL : 0.02;
  const starts = Array.from({ length: homes }, (_, i) => (north ? (i ? HEAD_HOME + (i - 1) * pitch : null) : i * pitch)).filter((s) => s !== null);
  const bends = between(from, to), edge = [[to, PIT]];
  for (const s of [...starts, ...bends].sort((a, b) => b - a)) {
    if (bends.includes(s)) { if (!starts.some((o) => s >= o && s <= o + box)) edge.push([s, PIT]); } else edge.push([s + box, PIT], [s + box, out], [s, out], [s, PIT]);
  }
  edge.push([from, PIT]);
  const slab = { wall: WHITE, gable: WHITE, blind: 1, cap: EDGE, h: TOP, noPlant: 1 };
  const slabs = [{ ...slab, ring: ring(from, to, -0.02, edge) }];
  slabs.push({ ...slab, h: TOP + 0.3, deck: DARK, ring: north ? ring(0, HEAD - 0.02, -0.02, [[HEAD - 0.02, 0.02], [0, 0.02]]) : ring(len - HEAD + 0.02, len, -0.02, [[len, 0.02], [len - HEAD + 0.02, 0.02]]) });
  if (street === 'W') slabs.push({ ...slab, ring: ring(from, to, WALL, [[to, 0.02], ...between(from, to).reverse().map((s) => [s, 0.02]), [from, 0.02]]) });
  return slabs;
}

const TO = { N: [0.1, 0.995], S: [-0.1, -0.995], W: [-0.995, 0.1], E: [0.995, -0.1] };
const upper = (y, u = 0.8) => [{ u, w: 2.2, win: 2, y: [y + 0.8, y + 2.3] }, { u: u + 3.6, w: 1.4, win: 1, y: [y + 0.8, y + 2.3] }];
const STREET = [{ u: 5, w: 1, door: '#5c6367', over: 1 }, { u: 0.4, w: 3.9, box: WHITE, roof: LID, h: 2.6, deep: 1.4, win: 2, y: [1.3, 2.1] }, ...upper(2.9), ...upper(5.6)];
const GARDEN = [{ u: 0.4, w: 3.8, box: WHITE, roof: LID, h: 2.6, deep: 2, win: 3, y: [0.15, 2.25] }, { u: 4.9, w: 1.8, win: 2, y: [0.15, 2.25] }, ...upper(2.9),
  { u: 1.2, w: 2.7, box: WHITE, roof: LID, h: 2.1, deep: 1.9, off: 5.3 }, // the shed by the lane, and fences between the gardens
  { u: 0, w: 0.07, box: FENCE, h: 1.2, deep: 4.6, off: 2.6 }, { u: 4.2, w: 3.6, box: FENCE, h: 1.2, deep: 0.07, off: 7.1 }];
const end = (floors) => floors.flatMap((y) => [{ u: 1.6, w: 1.4, win: 1, y: [y + 0.9, y + 2.2] }, { u: 5, w: 1.4, win: 1, y: [y + 0.9, y + 2.2] }]);
const ENDS = [{ to: TO.N, parts: end([0, 2.9]) }, { to: TO.S, parts: end([0, 2.9, 5.6]) }]; // the northern wall runs on along the low wing
const GLASS = { u: 0.6, w: 4.6, win: 4, y: [5.9, 7.95], off: -(PIT - 0.02) }; // from the top floor to the terrace

const rowLook = (row) => ({
  style: LAMELLA, fresh: 1, plain: 1, blind: 1, gable: WHITE, walls: [WHITE], roof: 'flat', cap: EDGE, deck: PALE, tower: topFloor(row),
  terrace: {
    unit: 7.8, white: FRAME, alike: 1,
    fronts: row[0] === 'W'
      ? [{ to: TO.W, parts: STREET }, { to: TO.E, parts: [...GARDEN, ...upper(5.6)] }, ...ENDS]
      : [{ to: TO.E, parts: STREET }, { to: TO.W, parts: [...GARDEN, GLASS] }, ...ENDS],
  },
});

export const LOOKS = Object.fromEntries(ROWS.map((row, i) => [`plateauRow${i + 1}`, rowLook(row)]));

/** For settlePostwar(): the middle of each row, its look, and the height of its terraces' parapet instead of the map's, which is that of the top floor in some rows and of the terrace in others. */
export const HOUSES = ROWS.map(([, , w, e], i) => [(w[0] + w[2] + e[0] + e[2]) / 4, (w[1] + w[3] + e[1] + e[3]) / 4, `plateauRow${i + 1}`, LOW, 1]);
