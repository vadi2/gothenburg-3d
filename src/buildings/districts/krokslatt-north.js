// Krokslätt north of z 2300: the large buildings by the river, after the city's aerial photo of 2025 and the heights in its base map,
// docs/reference/krokslatt-north.md. Cut into their parts by pipeline/blocks/krokslatt_works.py. What stands on the roofs is placed to about a metre.
import { LAMELLA, MODERN } from '../styles.js';
import { settleHouses } from './settle.js';

const YELLOW = '#bca26e', BRICK = '#bda26c', BEIGE = '#a89c80', GREY = '#737f87';

/** A box on a roof: three of its corners, going round, x east and z south. */
const box = (ax, az, bx, bz, cx, cz, skin, walls) => ({ at: [ax, az, bx, bz, cx, cz, ax + cx - bx, az + cz - bz], skin, walls });
const northLight = (...corners) => ({ ...box(...corners, 'glass', 0.5), rise: 0.7 });

/** A roof of blue glass over a court, from its four edges up to a short ridge: corners in order, then the ridge from the side of the first corner to that of the last. */
const glassRoof = ([a, b, c, d], [e, f], rise) => [[a, b, e, e], [b, c, f, e], [c, d, f, f], [d, a, e, f]]
  .map((at) => ({ at: at.flat(), skin: 'blueglass', rise, ridge: 1 }));

/** A dark flat hall with north-lights. */
const hall = (works) => ({ style: MODERN, walls: ['#3c4144'], roof: 'flat', felt: '#69767d', cap: '#3c4144', works });

export const LOOKS = {
  // Six floors of yellow brick round two courts under glass, with white houses for the ventilation across every wing.
  northOffice: { style: LAMELLA, hall: 6, walls: [YELLOW], brick: 1, tight: 1, plain: 1, roof: 'flat', felt: GREY, cap: '#d9d8d2', board: 0.5,
    works: [
      box(1701, 1966, 1722, 1959.5, 1724.7, 1968.7, 'white', 3), box(1709, 2007, 1735, 1998.8, 1737.8, 2007.6, 'white', 3),
      box(1730, 2032, 1745, 2027.5, 1748, 2038, 'white', 3), box(1741, 2065, 1756, 2060.3, 1758.8, 2070.6, 'white', 3),
      box(1729, 1979, 1739, 1975.9, 1742.8, 1987.6, 'dark', 2.8), box(1745, 2042, 1758.5, 2037.8, 1764.6, 2057, 'dark', 2.8),
      box(1694.8, 1984.6, 1705.8, 1981, 1710.6, 1996.6, 'cream', 0.15), // a terrace beside the northern court
      ...glassRoof([[1705.5, 1980], [1721.5, 1974.8], [1729, 1998.5], [1713, 2003.7]], [[1709.5, 1987], [1711, 1992.5]], 4),
      ...glassRoof([[1735, 2048], [1745, 2044.5], [1750.5, 2060.5], [1740, 2064]], [[1737, 2051.5], [1737.8, 2054]], 3),
    ],
    solar: { at: [[1703, 1971.8, 1710.5, 1969.5, 4, 3], [1715, 1968, 1721.5, 1966, 4, 3], [1728, 1965, 1733.5, 1976.5, 4.5], [1735, 1991.5, 1740, 2003, 3.5], [1739.5, 2009.5, 1748.5, 2028.5, 5.5], [1762.2, 2072, 1765.2, 2081, 5.5]] } },
  northTerrace: { style: LAMELLA, walls: [YELLOW], brick: 1, plain: 1, shut: 1, roof: 'flat', felt: '#8a7a62', cap: '#8a7a62', board: 0.9, noPlant: 1 },
  // The old works: yellow brick, tiles, with sheds of copper on the slope to the north (TOPS in krokslatt-north-roofs.js); behind it a dark hall with three rows of north-lights.
  northWorks: { style: LAMELLA, felt: '#caa28c', walls: [BRICK], brick: 1, tight: 1, plain: 1, wings: 1, pitch: 0.62 },
  northWorksSouth: { style: LAMELLA, felt: '#b09c95', walls: [BRICK], brick: 1, tight: 1, plain: 1, roof: 'skillion', falls: [1830, -2210], lights: 1 },
  northHall: hall([
    northLight(1798.7, 2177.1, 1823.2, 2164.8, 1824, 2166.4), northLight(1801.2, 2181.6, 1824.5, 2170, 1825.3, 2171.6),
  ]),
  northHallBack: hall([
    northLight(1796.3, 2171, 1821.5, 2158.4, 1822.3, 2160), box(1822.6, 2150.5, 1826.4, 2148.7, 1829.6, 2155, 'copper', 0.2),
  ]),
  // The office at the crossing, and the low part behind it, by the river, with a wooden terrace.
  northCorner: { style: LAMELLA, walls: [BEIGE], brick: 1, tight: 1, plain: 1, roof: 'flat', felt: '#6a7884', cap: '#59636b', board: 0.4, works: [
    box(1836, 2231.5, 1839.5, 2229.8, 1848.6, 2242.4, 'white', 1), box(1840, 2224.6, 1845.5, 2223, 1846.6, 2227, 'sheet', 1.4),
  ] },
  northDeck: { style: LAMELLA, walls: [BEIGE], brick: 1, plain: 1, blind: 1, gable: BEIGE, shut: 1, roof: 'flat', felt: '#5f6d78', cap: '#59636b', board: 0.4, noPlant: 1, works: [box(1857, 2234.6, 1863.2, 2232.6, 1865.4, 2238, 'drab', 0.15)] },
  // Two floors along the road under pale sheet, four across the end of it.
  northLow: { style: MODERN, seed: 60, walls: ['#a8a08c'], roof: 'flat', felt: '#8c9eaa', cap: '#d9d8d2', bands: { col: '#e4e5e2', from: 0, to: 0.3 }, works: [
    box(1951.8, 2225.8, 1961, 2233.3, 1956.3, 2239, 'dark', 3.4),
  ] },
  // Between the two rows by the brewery: two floors of brown brick under one dark roof.
  northRowBrick: { style: LAMELLA, walls: ['#9a7a68'], brick: 1, plain: 1, roof: 'flat', felt: '#5d6970', cap: '#4d565c', board: 0.2, noPlant: 1 },
  northHigh: { style: MODERN, walls: ['#dcdcd6'], roof: 'hipped', pitch: 0.14, sheet: '#545d63' },
};

// [x, z of the middle of the house, look], as in settle.js
const HOUSES = [
  [1731, 2020, 'northOffice'], [1729, 2023, 'northTerrace'],
  [1803, 2158, 'northWorks'], [1810, 2161, 'northHallBack'], [1810, 2172, 'northHall'], [1818, 2186, 'northWorksSouth'],
  [1847, 2240, 'northCorner'], [1863, 2245, 'northDeck'],
  [1954, 2231, 'northLow'], [1998, 2242, 'northHigh'], [1918.8, 2207.8, 'northRowBrick'],
];

export const settle = (buildings) => settleHouses(buildings, HOUSES, LOOKS);
