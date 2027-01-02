// What stands in two yards of asphalt in northern Krokslätt (T65): the depot between the long hall and Nellickevägen, and the small car park at the corner of Framnäsgatan. Off the city's aerial photo of 2025, to about half a metre. Metres, x east and z south.
// Where things stand, how large they are and their colour is seen; what is in them is a guess. The car park has no lines: its cars stand as they came.

/** Where features/terrain-yards.js invents nothing: the depot, and the car park between the offices and the railway, whose bays are in bays.json (pipeline/krokslatt_bays.py). */
export const WORKS = [
  [1776, 1604, 1800, 1604, 1809, 1632, 1814, 1660, 1823, 1735, 1786, 1744, 1777, 1660],
  [2022, 2229, 2027, 2230, 2057, 2296, 2028, 2312, 1986, 2280, 1986, 2270],
];

const grid = (x0, z0, across, along, nx, nz, lean = 0) => Array.from({ length: nx * nz }, (_, i) => [x0 + (i % nx) * across + Math.floor(i / nx) * lean, z0 + Math.floor(i / nx) * along + (i % nx) * 0.1]);
const EAST = Math.PI / 2; // which way the long side lies

/** As in brunnsbo-works.js. */
export const GOODS = [
  // along the road, from the north: white bales in four rows, sheet metal, logs, a heap of earth, two of stone, a blue box, pallets
  ['stones', EAST, ['white', 'pale'], 1, [1, 0.8, 1], ...grid(1799.6, 1626.4, 1.5, 1.8, 6, 2), ...grid(1802, 1630, 1.5, 1.8, 4, 2)],
  ['timber', EAST, ['slate', 'sky', 'slate'], 1, null, [1806.2, 1634], [1806.4, 1635.6], [1806.6, 1637.2]],
  ['timber', EAST, ['wood', 'rust'], 2, null, [1804.6, 1639], [1804.8, 1640.4]],
  ['heap', 0.4, ['slate'], 1, null, [1805.6, 1646]],
  ['heap', 1.1, ['grey', 'wood'], 1, [0.5, 0.5, 0.5], [1804.8, 1655], [1809.8, 1656.4]],
  ['skip', EAST, ['blue'], 1, [1.2, 1.2, 0.7], [1808, 1667]],
  ['pallets', 0.1, null, 1, null, [1812.8, 1663.4], [1813, 1665], [1813.2, 1666.6], [1813.4, 1668.2]],
  ['pipes', 0.2, null, 1, null, [1813.6, 1684], [1814.4, 1687.5]],
  ['pallets', 0.1, null, 1, null, ...grid(1810.6, 1708.4, 1.7, 1.7, 5, 2)],
  ['skip', 0.1, ['yellow', 'rust'], 1, null, [1814.6, 1679.6], [1814, 1701.4]],
  // before the small workshop
  ['container', EAST, ['slate'], 1, null, [1778.6, 1640.3]],
  ['timber', 0.05, ['wood'], 1, null, [1780.4, 1636]],
  ['pallets', 0.1, ['teal'], 1, null, ...grid(1783.2, 1636, 1.1, 1.5, 2, 2), ...grid(1783.4, 1640.8, 1.1, 1.5, 2, 2)],
  ['drum', 0.3, null, 1, [2, 2, 2], [1779.8, 1652.6]],
  ['pallets', 0.1, null, 1, null, ...grid(1777.6, 1645, 1.6, 1.8, 3, 2)],
  // along the long hall, from the north: pallets, a tarpaulin, sheet metal, white crates in long rows, two containers
  ['pallets', 0.15, null, 1, null, ...grid(1781, 1660.4, 1.5, 1.9, 3, 4, 0.25)],
  ['container', 0.15, ['pale'], 1, [1.3, 0.55, 0.95], [1784.6, 1671.4]],
  ['timber', EAST + 0.15, ['rust', 'wood', 'rust'], 1, null, [1785.4, 1676], [1785.6, 1677.6], [1785.8, 1679.2]],
  ['timber', EAST + 0.15, ['white'], 1, [0.85, 0.8, 0.48], ...grid(1785.2, 1682.8, 2.6, 1.6, 2, 11, 0.24), ...grid(1794, 1680.8, 1, 1.6, 1, 5, 0.24)],
  ['container', 0.15, ['white'], 1, [1, 1, 0.75], [1789.4, 1703.4]],
  ['container', 0.15, ['green'], 1, null, [1791, 1716.4]],
];

const row = (turn, long, wide) => (...at) => at.map(([x, z]) => [x, z, turn, long, wide]); // the first number: degrees from east to north

/** The firm's white lorries of its long hall: vans here. */
export const VANS = row(12, 6, 2.6)([1792.2, 1721.9], [1792.6, 1724.7]);

/** The cars at the corner of Framnäsgatan, and those without bays on Meijerbergsgatan. */
export const CARS = [
  ...row(0, 4.9, 2.4)([1737.2, 2201.4]),
  ...row(12, 4.8, 2.4)([1739.2, 2211.2], [1740, 2214.8]),
  ...row(25, 4.8, 2.4)([1742.2, 2224.2], [1743.8, 2226.6]),
  ...row(28, 4.8, 2.4)([1757.4, 2218.6], [1758.8, 2220.8], [1760.8, 2223.6], [1762, 2226.4], [1763.2, 2229]),
  ...row(110, 4.9, 2.4)([1750.2, 2235.2], [1756.4, 2236.2]),
  // west of the slab on Meijerbergsgatan
  ...row(-63, 4.8, 2.4)([1138.3, 1957.7], [1143.1, 1966.2]),
  ...row(24, 4.8, 2.4)([1149, 1981.6], [1150.2, 1984.6], [1153, 1988.8]),
  ...row(34.5, 4.8, 2.4)([1142.4, 1991.6], [1144.4, 1995.8]),
];
