// Where birches are rare among the trees whose kind the survey does not tell. The old parks were planted with other trees (docs/reference/slottsskogen-parts.md, city-parks.md): Slottsskogen with oak, maple,
// rowan, elm and beech; the parks of the inner city with elm, lime, horse chestnut, maple and ash. Outlines in metres, x east, z south, to about 20 m.
import { pointInRing } from '../../core/geo.js';

const FEW = 0.8; // the lot above which a tree in these parks is a birch: about one in twenty is
const SLOTTSSKOGEN = [-947, 1848, -1095, 1836, -1120, 1922, -1208, 1906, -1216, 1835, -1283, 1805, -1277, 1773, -1241, 1777, -1234, 1644, -1206, 1628, -1258, 1491, -1480, 1526, -1510, 1640, -1614, 1679, -1697, 1641, -1696, 1552,
  -1756, 1434, -1742, 1620, -1770, 1628, -1766, 1658, -1730, 1661, -1758, 1683, -1712, 1790, -1624, 1851, -1628, 1881, -1692, 1901, -1788, 2032, -1938, 2023, -2030, 2146, -2017, 2182, -2069, 2258, -2090, 2252, -2122, 2456, -2089, 2541,
  -2104, 2585, -2031, 2602, -2061, 2666, -1969, 2726, -1949, 2834, -1826, 3053, -1699, 3036, -1356, 2900, -1294, 2906, -1052, 2659, -968, 2524, -900, 2330, -866, 1984, -898, 1888];
// Kungsparken, Nya Allén, Trädgårdsföreningen, Hagaparken, Vasaparken, Molinsparken, Johannebergs landeri and the hill of Stora Katrinelund. Fogelbergsparken has birches, and lies outside.
const INNER_CITY = [-950, 800, -620, 430, -250, 380, 230, -50, 700, -50, 760, 480, 1150, 250, 1400, 260, 1400, 420, 1180, 480, 1230, 1150, 1200, 1350, 1000, 1320, 900, 1250, 0, 1120, -400, 1250, -900, 1250];
const MIXED = { x: -1360, z: 1914, r: 130 }; // round the observatory in Slottsskogen birch is one of five kinds

/** The lot above which a leafy tree there is a birch. bar: the one outside these parks. */
export function birchBar(x, z, bar) {
  const few = (pointInRing(x, z, SLOTTSSKOGEN) && Math.hypot(x - MIXED.x, z - MIXED.z) > MIXED.r) || pointInRing(x, z, INNER_CITY);
  return few ? Math.max(bar, FEW) : bar;
}
