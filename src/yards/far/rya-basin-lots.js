// The car park at the basin of Rya harbour (-4110, 1540) and the builder's yard east of the pipe bridge (-3995, 1600), beyond the western edge of the map (T61).
// Traced on the city's aerial photo of 2025 (CC0), metres, x east and z south, to about half a metre; how high things are, off their shadows. Format as in ../far.js.
// The bays are in ../far-yards-nya-varvet-quays.js, the asphalt in pipeline/asphalt_yards.py.
import { container, cores } from '../stacks.js';

const RUST = '#a5643c', RED = '#b0665e', BLUE = '#2f7fb8', WHITE = '#e2e3e0', DARK = '#3c4145', ORANGE = '#d98a35', SLABS = '#a39a88', SHEET = '#8f999e', TARP = '#2f8fb5';

/** Containers end to end, two high: the middle of the row, one's length and turn, and the colours, the lower ones first. */
const high = (x, z, long, turn, ...rows) => rows.flatMap((colours, up) => colours.map((colour, i) => {
  const on = (i - (colours.length - 1) / 2) * long, a = (turn * Math.PI) / 180;
  return [x + Math.cos(a) * on, z - Math.sin(a) * on, long - 0.08, 2.44, 2.55, turn, colour, ...(up ? [2.6] : [])];
}));

export const GOODS = [['skip', -4027.2, 1585.2, 22, '#77756c', 5.8, 2.3], ['skip', -3982, 1600, -80, '#6b6a63', 5.8, 2.3], ['skip', -4001.6, 1623.6, 20, '#7a6a4f', 3.6, 1.8], ['skip', -4021, 1600.3, 25, BLUE, 2.8, 2.1]];
export const BLOCKS = [
  // By the car park: a box, and bins
  [-4125.5, 1519, 2.8, 2.6, 2.4, 10, WHITE], [-4121.7, 1517.4, 2, 1.6, 1.5, 10, BLUE], [-4136, 1526.4, 1.2, 1.2, 1.3, 10, BLUE],
  // The yard: containers two high in an angle, what they shelter, and what stands round them
  ...high(-3997.2, 1590.4, 5.2, 20, [RUST, SLABS], ['#a98566', '#b5aa9a']), ...high(-3998.6, 1601.4, 5.67, -66, ['#8f7a63', RUST, SLABS], ['#b7a893', '#a4835f', '#b39a7c']), [-3994.6, 1600.4, 7, 2.4, 2.6, -66, RUST],
  [-3988.5, 1599.4, 12.2, 2.5, 2.6, -65, DARK], container(-3990, 1607.6, 18, RED), [-4004.8, 1594, 2.8, 2.9, 2.6, 20, '#a9acad'], [-4003.6, 1597.4, 2.6, 2.2, 2.2, 10, '#c98a55'],
  container(-4024, 1591.4, 20, RED), [-4006.4, 1621.6, 6, 2.4, 2.6, 22, '#5b7fa8'], [-4007.4, 1627.4, 4.2, 3.4, 2.4, -64, '#d08a80'], [-4003.8, 1626.4, 5, 2, 1.8, -62, '#56a39c'],
  [-3981.4, 1617, 2.4, 1.8, 1.6, 20, BLUE], [-3977, 1564.9, 4.4, 2.4, 2.6, 5, WHITE], [-3976.2, 1567.8, 3.8, 2.4, 2.6, 5, BLUE], container(-3975, 1572.4, -76, ORANGE),
  // The low building at the southern end: four bays of sheet, the northern two darker
  ...[-4026.2, -4023.3, -4020.4, -4017.5].map((x, i) => [x, 1643.6 - i * 1.42, 8.8, 3.2, 3.2, -64, i < 2 ? SHEET : '#5c666b']),
  ...cores(GOODS),
];
export const HEAPS = [[-3991.6, 1626, 4.2, 3, 1.1, 20, TARP]];
