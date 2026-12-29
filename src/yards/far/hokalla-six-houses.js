// The terraces round the six houses at the edge of the wood in Hökälla, (-1645, -3590), with the walls that hold them and the fences between the gardens (T65). Off the city's aerial photo of 2025 (CC0), to about half a metre; how high the walls and fences are is a guess.
// The drives between them are in ./hokalla.js. src/yards/far.js says what is read here.
import { boards } from '../yard-things.js';

const SLABS = '#a59c8a', GREY = '#8a837a', WALL = '#a39d92', STONE = '#74777a', FENCE = '#7c6d5d';
const LONGEST = 1.2; // m: of a piece of wall, so that it goes down the slope in small steps

/** The line with more points on it, none further apart than LONGEST. */
const stepped = (line) => [line[0], ...line.slice(1).flatMap(([x, z], i) => {
  const [u, w] = line[i], n = Math.ceil(Math.hypot(x - u, z - w) / LONGEST);
  return Array.from({ length: n }, (_, k) => [u + (x - u) * (k + 1) / n, w + (z - w) * (k + 1) / n]);
})];
const wall = (colour, tall, thick, ...line) => boards(colour, tall, thick, stepped(line));

export const COURTS = [
  // the northern pair: behind it, towards the wood, and in front, by the drive
  [SLABS, [[-1645.5, -3639], [-1642.8, -3639], [-1640.6, -3629.8], [-1643.2, -3629.6]]], [SLABS, [[-1643.2, -3629.4], [-1640.5, -3629.6], [-1638.3, -3621], [-1640.6, -3621]]],
  [SLABS, [[-1630.3, -3642], [-1626.7, -3640.3], [-1625, -3634.5], [-1628.7, -3633.6]]], [SLABS, [[-1628.3, -3633], [-1624.5, -3632.6], [-1621.6, -3620.8], [-1622.9, -3621.9], [-1625.9, -3624.4]]],
  [GREY, [[-1638.2, -3621.2], [-1626, -3624.3], [-1622.9, -3621.7], [-1622, -3619.9], [-1638.2, -3619.4]]],
  // the middle pair: the corner by the wood, the walk down to the shed, and round the front
  [SLABS, [[-1640.6, -3618], [-1630, -3618], [-1629.4, -3616.8], [-1633.4, -3609.2], [-1634, -3609.5], [-1640.9, -3613.4]]],
  [SLABS, [[-1641.2, -3609.5], [-1638.4, -3609.5], [-1637.8, -3603], [-1635.4, -3595.5], [-1637.4, -3594.5], [-1640, -3600]]],
  [SLABS, [[-1618.1, -3610.8], [-1617.9, -3609], [-1617.2, -3605.6], [-1620.8, -3599], [-1624.6, -3592.9], [-1632.8, -3597.4], [-1632.4, -3598.4], [-1626.1, -3595.2], [-1622.3, -3602.4], [-1621.6, -3603.9]]],
  // the southern pair: behind it, and the walk along its southern end
  [GREY, [[-1633.6, -3575.7], [-1632, -3575.8], [-1629.8, -3567.2], [-1632.4, -3568]]], [SLABS, [[-1632.3, -3565.8], [-1629.4, -3566.4], [-1627.2, -3556.6], [-1626.9, -3555.4], [-1628.9, -3552.7], [-1631.4, -3555.5]]],
  [SLABS, [[-1627, -3556.5], [-1616.8, -3559.4], [-1616.5, -3558.3], [-1626.7, -3555.4]]],
];
export const LAWNS = [[[-1626.6, -3555.2], [-1619, -3557.4], [-1618.5, -3554.2], [-1617.3, -3549.4], [-1622.3, -3546.3], [-1628.6, -3552.4]]];

export const BLOCKS = [
  ...wall(WALL, 0.6, 0.3, [-1624.2, -3632.6], [-1621.4, -3620.8]), // beside the drive
  // round the middle pair: along the wood, and back up behind the drive
  ...wall(WALL, 0.7, 0.35, [-1641.4, -3619], [-1641.3, -3615.3], [-1641.8, -3609.7], [-1641.6, -3604.2], [-1640.5, -3599.1], [-1638, -3591], [-1634, -3584.5], [-1629.6, -3584.9], [-1625.4, -3590.6], [-1620.6, -3598.7]),
  ...wall(WALL, 0.7, 0.35, [-1628.8, -3552.2], [-1622.4, -3545.8], [-1613.4, -3549.4]), // round the lawn in the south
  ...wall(STONE, 1, 0.8, [-1617.2, -3652], [-1612.6, -3628]), // rough stone under the garden across the drive
  ...wall(FENCE, 1.5, 0.1, [-1641, -3619], [-1622.4, -3619.5]), ...wall(FENCE, 1.5, 0.1, [-1640.6, -3613.2], [-1633.8, -3609.4]), // between the gardens
];
/** The hedge behind the northern one of the southern pair. */
export const HEAPS = [[-1633.8, -3571.4, 3, 0.7, 1.2, -76, '#46582f']];
