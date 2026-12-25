// The courts of the eight terraces in Kärralund's new quarter (T66): small paved yards in front of the homes and behind them, between the sheds, and closed towards the next home by a wall of its own where no shed stands there.
// Walls of the houses and the sheds: the city's survey; paving, lawn, beds and the walls between: its aerial photo of 2025. How high those walls are is a guess. docs/reference/karralund.md

import { rowsIn } from './karralund-gardens.js';

/**
 * One side of a terrace: [x, z] of the two ends of its wall, how deep the courts are (m), the sheds along the wall as [from, to] in metres from the first end, and what the ground is:
 * 'lawn' (grass in the outer half), 'bed' (a round bed in every court) or 'paved'. The courts lie to the right of the way from the first end to the second.
 */
const SIDES = [
  [[2771.7, 848.7], [2790.6, 883.5], 5.3, [[17.9, 21.3], [31.1, 34.5]], 'lawn'],
  [[2800.2, 878.4], [2781.2, 843.1], 6.3, [[4.5, 9.2], [17.5, 22.4], [30.9, 33.4], [37.4, 40]], 'paved'],
  [[2796.8, 834.8], [2815.1, 870], 7.4, [[0, 2.7], [6.6, 9.2], [17.8, 22.5], [30.9, 35.7]], 'bed'],
  [[2825.2, 865], [2807, 829.7], 4, [[5.2, 8.5], [18.3, 21.7], [31.4, 33.3], [38, 39.7]], 'paved'],
  [[2819.3, 820.7], [2837.6, 855.9], 5, [[0, 1.7], [6.7, 8.4], [18.2, 21.5], [31.3, 34.7]], 'lawn'],
  [[2847.6, 850.1], [2829.1, 815.3], 6, [[3.8, 8.5], [17, 21.7], [30.1, 32.7], [36.8, 39.4]], 'paved'],
  [[2844.7, 807], [2862.9, 842.3], 7.6, [[0, 2.8], [6.5, 9.2], [17.6, 22.4], [30.8, 35.7]], 'bed'],
  [[2872.9, 837.3], [2854.8, 801.8], 3.6, [[5.2, 8.6], [18.3, 21.8], [31.5, 33.3], [38.1, 39.8]], 'paved'],
  [[2868.6, 794.2], [2888, 830.9], 6.4, [[0, 1.8], [6.1, 8.3], [12.9, 15], [19.7, 21.7], [26.5, 28.4], [33.2, 35.3], [40.1, 41.5]], 'lawn'],
  [[2897.7, 825.5], [2878.4, 789], 4.4, [[0, 2], [12.5, 15.3], [26, 28.8], [39.4, 41.3]], 'paved'],
  [[2892.9, 781.3], [2912.3, 817.6], 9.3, [[0, 1.9], [12.4, 15.2], [26, 28.7], [39.4, 41.2]], 'bed'],
  [[2922, 812.4], [2902.7, 775.9], 4.5, [[0, 1.2], [6, 8], [12.8, 14.8], [19.5, 21.5], [26.4, 28.4], [33.1, 35.1], [39.6, 41.3]], 'paved'],
  [[2916.1, 771.2], [2935.5, 807.5], 7.3, [[0, 1.7], [6.1, 8.1], [12.8, 14.7], [19.5, 21.5], [26.3, 28.4], [33.1, 35.2], [40, 41.2]], 'lawn'],
  [[2945.2, 802.4], [2925.8, 765.9], 4.6, [[0, 2.1], [12.5, 15.3], [26, 28.8], [39.4, 41.3]], 'paved'],
  [[2940.5, 758.2], [2959.9, 794.4], 9.3, [[0, 1.8], [12.3, 15.1], [25.9, 28.6], [39.1, 41.1]], 'bed'],
  [[2969.6, 789.3], [2950.2, 752.8], 4.5, [[0, 1.2], [6.1, 8], [12.8, 14.8], [19.6, 21.6], [26.4, 28.4], [33.2, 35.2], [39.7, 41.3]], 'paved'],
];
const LEAST = 1.5, HOMES = 6, HIGH = 1.8, INSIDE = 0.3; // m: the narrowest court; homes in every row, all as wide; m: how high the walls between them are, how far in front of the house they begin
const LAWN_FROM = 0.52, BED = [1.1, 0.6]; // of the depth: where the grass begins; a bed's least radius (m), and how far out its middle lies (of the depth)

const paving = [], beds = [], walls = [];
for (const [[ax, az], [bx, bz], deep, sheds, kind] of SIDES) {
  const long = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / long, uz = (bz - az) / long;
  const at = (u, v) => [ax + ux * u - uz * v, az + uz * u + ux * v];
  const out = kind === 'lawn' ? deep * LAWN_FROM : deep, borders = Array.from({ length: HOMES - 1 }, (_, i) => ((i + 1) * long) / HOMES);
  let from = 0;
  for (const [start, end] of [...sheds, [long, long]]) {
    if (start - from > LEAST) {
      paving.push([at(from, 0), at(start, 0), at(start, out), at(from, out)]);
      const own = borders.filter((u) => u > from + LEAST && u < start - LEAST), ends = [from, ...own, start];
      for (const u of own) walls.push([HIGH * 10, ...[at(u, INSIDE), at(u, deep)].flatMap(([x, z]) => [x * 10, -z * 10])]);
      if (kind === 'bed') for (let i = 0; i + 1 < ends.length; i++) {
        const r = BED[0] + 0.15 * (beds.length % 3), mid = (ends[i] + ends[i + 1]) / 2;
        beds.push(Array.from({ length: 12 }, (_, k) => at(mid + r * Math.cos((k * Math.PI) / 6), deep * BED[1] + r * Math.sin((k * Math.PI) / 6))));
      }
    }
    from = end;
  }
}

/** For BESIDE in features/pitches.js; the later is seen. */
export const COURTS = [...paving.map((ring) => ['concrete', ring]), ...beds.map((ring) => ['mud', ring])];
/** One more district for placeSurveyed() in surveyed-edges.js, with its walls alone: [height, x, y, x, y] in decimetres. */
export const COURT_EDGES = { area: [], wall: walls, blocks: [], hedge: [], fence: [], steel: [], railing: [] };
/** Shrubs in the round beds, for yards/place.js. */
export const COURT_ROWS = rowsIn(beds);
