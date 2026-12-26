// The ground in the entrance park of Slottsskogsvallen (2021), after the city's aerial photo of 2023, to about 0.3 m: lines of pale stone in the
// pink gravel, pale pads in the labyrinth and the yard, the floor of the old basin. Gravel, asphalt and lawns are in the map (pipeline/small_parks.py).
import { onGround } from './skar-play.js';

/** The basin, dry as in all the photos (2021, 2023 and 2025, each in spring), and its round floor: x, z, radius. */
export const BASIN = [[-1618.1, 3107.3], [-1632.2, 3108.6], [-1642.7, 3092.1], [-1634.9, 3079.7], [-1616.2, 3076.6], [-1608.8, 3089.2]];
/** The court, also in pipeline/small_parks.py. */
export const COURT = [[-1594.4, 3096], [-1583.2, 3101.6], [-1592, 3122], [-1595, 3120.6], [-1604.7, 3115.6]];

/** The yard, but for the lawn with trees beside it, as in pipeline/small_parks.py. */
const YARD = [[-1551, 3056.2], [-1541, 3056.6], [-1536, 3060], [-1535.2, 3067.4], [-1537.9, 3070], [-1540.4, 3068.8], [-1545.8, 3079.4], [-1541, 3081.9],
  [-1544.1, 3088], [-1546.2, 3087], [-1550.9, 3095.9], [-1545.5, 3098.7], [-1551.3, 3110.1], [-1546.1, 3113], [-1549.6, 3120], [-1545.9, 3122],
  [-1553.9, 3137.7], [-1558.6, 3135.6], [-1567, 3131.6], [-1577, 3130.4], [-1585, 3126.4], [-1590.6, 3122.6], [-1579, 3099.4], [-1570.4, 3100.6],
  [-1567.9, 3095.2], [-1562.4, 3090.6], [-1557.6, 3082], [-1558.2, 3079], [-1555.8, 3074], [-1556.6, 3067.4], [-1555, 3063], [-1550, 3066.6],
  [-1546.6, 3069.6], [-1543.4, 3066], [-1546, 3059.8]];
const RUN = [[-1569.6, 3103.8], [-1554, 3110.4], [-1551.1, 3111.9], [-1550, 3112.9], [-1549.5, 3113.9], [-1549.5, 3115.1], [-1549.9, 3116.3], [-1550.6, 3117.8], [-1560.4, 3137]]; // where people run round the stage

const LINES = [ // [m wide, ...points]
  [0.6, [-1675.2, 3071.2], [-1664, 3069], [-1640, 3064.9], [-1586.4, 3056.6], [-1573, 3054.6]], [0.6, [-1673.4, 3074.9], [-1640, 3069.6], [-1577.5, 3060.2]], // north
  [0.6, [-1675.2, 3072.6], [-1665, 3089.8], [-1628.6, 3146.2], [-1623.8, 3153.4]], [0.6, [-1674.4, 3063.2], [-1639.8, 3120], [-1621.6, 3148.6]], // west
  [0.6, [-1604.7, 3115.6], [-1619.3, 3146], [-1623.8, 3153.4]], [0.6, [-1577.7, 3054], [-1585, 3069], [-1609, 3114], [-1626.6, 3149.2]], // east
  [0.6, [-1670.2, 3061], [-1663.2, 3073]], [0.6, [-1583.6, 3052], [-1587.6, 3061.4]], // the ways in
  [0.7, [-1628.6, 3146.2], [-1628.6, 3172.6]], [0.7, [-1619.6, 3146.2], [-1619.6, 3172.6]], // the walk south
  [0.5, [-1651.6, 3091.8], [-1638.6, 3073.4], [-1613.6, 3068.5], [-1611, 3069.5], [-1601.3, 3086.4], [-1612.8, 3112], [-1618.3, 3115.7], [-1635.4, 3116.3], [-1651.6, 3091.8]], // round the lawn
];
/** A line as an outline, clockwise from above; it goes on for `more` m at both ends. */
export const bar = (ax, az, bx, bz, wide, more = 0) => {
  const l = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / l, uz = (bz - az) / l, h = wide / 2, x = ux * more, z = uz * more;
  return [[ax - x + uz * h, az - z - ux * h], [bx + x + uz * h, bz + z - ux * h], [bx + x - uz * h, bz + z + ux * h], [ax - x - uz * h, az - z + ux * h]];
};
/** One outline for each piece of a line; a piece goes on for half its width, so that corners close. */
const strips = (surface, lines) => lines.flatMap(([wide, ...p]) => p.slice(1).map((b, i) => [surface, bar(...p[i], ...b, wide, wide / 2).reverse()]));

/** A line d metres to the side of another. */
const aside = (p, d) => p.map(([x, z], i) => {
  const [ax, az] = p[Math.max(0, i - 1)], [bx, bz] = p[Math.min(p.length - 1, i + 1)], l = Math.hypot(bx - ax, bz - az);
  return [x - ((bz - az) / l) * d, z + ((bx - ax) / l) * d];
});

/** For BESIDE in features/pitches.js: surface and outline in metres, east and south. What comes later lies on top. */
export const ENTRANCE_GROUND = [
  ...strips('palestone', LINES), ['asphalt', YARD], ['palestone', COURT], ['concrete', BASIN],
  ['palestone', [[-1628.2, 3096], [-1622.2, 3096], [-1622.2, 3099.4], [-1627.2, 3101]]],                       // from the round floor to the southern rim
  ['palestone', [[-1581.7, 3081.2], [-1576.4, 3083.7], [-1580, 3090.8], [-1585.4, 3088.2]]],                  // in the labyrinth
  ['cream', [[-1551.4, 3068.8], [-1549.5, 3069.8], [-1553.8, 3079.8], [-1555.8, 3079]]], ['cream', [[-1551.2, 3081.8], [-1546.8, 3083.6], [-1551.4, 3093.4], [-1555.8, 3091.4]]], // the yard
  ['cream', [[-1551, 3098.3], [-1548.2, 3099.4], [-1551.7, 3106.8], [-1554.6, 3105.6]]],
  ...strips('painted', [-1, 0, 1].map((d) => [0.09, ...aside(RUN, d)])),
];

/** The swings on the middle pad, as a place for placePlay() in play.js. How many seats they have does not show from above. */
export const entrancePlay = (ctx) => ({ x: -1551.3, z: 3087.6, r: 4, edge: [], things: onGround(ctx, [['swings', -1551.3, 3087.6, 0.44, 0.3, 1]]) });
