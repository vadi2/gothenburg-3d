// The villas and rows of Järnbrott, x -2720 to -2000, z 5765 to 6400: built by the city's own office for homes of one's own from 1951 on. Outlines and heights: the city's survey (pipeline/far/jarnbrott-villas.json). Walls: the city's survey of the
// district's heritage (Kulturmiljöunderlag Frölunda); roofs, dormers and solar cells: the aerial photo of 2025. Guesses: which villa has which of the walls that the survey names, the rows round Elektrongatan, garages, the new blocks. docs/reference/jarnbrott.md
import { all, floors, nameLooks, settleHouses } from './settle.js';
import { WOOD } from '../styles.js';
import { flat, garages, home, link, rails } from './jarnbrott-north.js';

const WHITE = '#e6e3da', BROWN = '#a37b68';
/** Slabs of 1952 along Antenngatan, two floors in pastel since the 1980s, white canopies over the doors; small gardens in front of the flats below. */
const slab = (wall, felt = BROWN) => home(wall, felt, { pitch: 0.36, plain: 1, balcony: undefined });
/** Homes in a row, two floors: render below tiles. */
const row = (walls, felt, more) => home(walls, felt, { pitch: 0.5, plain: 1, balcony: undefined, ...more });
/** Two rows of 1952 on Elektrongatan: boards in falu red under flat gables of sheet. */
const red = { style: WOOD, walls: ['#8a3a2c'], plain: 1, grounded: 1, sober: 1, roof: 'gabled', pitch: 0.22, sheet: '#808888', stack: 0 };
/** Two thick slabs of the Freemasons' home, 1961: brick laid in patterns, an attic with copper dormers under hipped roofs. */
const masons = home('#a8765a', '#b9693f', { brick: 1, roof: 'hipped', pitch: 0.7, balcony: rails('#6f8d80', { to: [0, -1] }) });
/** New blocks by Transistorgatan, black and white. */
const fresh = (wall, felt, more) => flat(wall, felt, { fresh: 1, noPlant: 1, balcony: rails('#3c4043', { every: 2, to: [0, -1] }), ...more });

const { LOOKS, named } = nameLooks('jarnbrottVillas', [
  ...floors(2, [
    ...all(slab('#e6dcc0'), [[-2175.3, 5823.9], [-2137.1, 5837.9], [-2150.9, 5914], [-2123.6, 5883.2], [-2155.8, 6040.3], [-2149.4, 6125.6]]),
    ...all(slab('#e0c3a8'), [[-2150.8, 5791.4], [-2103.7, 5850.4], [-2110.3, 5927.9], [-2082.4, 5954.3], [-2123.8, 6032.9], [-2114.7, 6109.1], [-2171.9, 6093.6]]),
    ...all(slab('#d9dccb'), [[-2117, 5805.4], [-2158.8, 5869], [-2090.3, 5895.6], [-2113.3, 5986.6], [-2101.3, 6060.6], [-2184, 6139.4], [-2165.4, 6171.9]]),
    ...all(slab('#e3cfa0'), [[-2040.9, 5922.9], [-2032.7, 5968.3], [-2140.7, 5964.2], [-2135.9, 6080.5], [-2129.4, 6154.9], [-2201.9, 6183.1], [-2146.7, 6202.2]]),
    ...all(slab('#e6dcc0', '#d8d8d2'), [[-2182.8, 6215.8]]), ...all(slab('#e6dcc0', '#cc7a48'), [[-2221.8, 6232.1], [-2165.2, 6246.8]]), ...all(slab('#e0c3a8', '#cc7a48'), [[-2202.4, 6260.5]]),
    // Rows round Elektrongatan, Radiomastgatan and Sändaregatan, 1951 to 1959
    ...all(red, [[-2269.2, 6267.9], [-2250.2, 6293.1]]),
    ...all(row([WHITE], '#a8674a'), [[-2426.3, 6291.9], [-2335.4, 6298.4], [-2305.1, 6294.8]]), ...all(row(['#dccfa8'], '#a8674a'), [[-2396, 6297], [-2365.8, 6299.1]]),
    ...all(row(['#c9a869'], '#7c5446', { brick: 1 }), [[-2499.5, 6277.4], [-2486.2, 6280.4], [-2473, 6283.4], [-2505.9, 6306.5], [-2492.6, 6309.5], [-2479.3, 6312.5], [-2508.5, 6336.4], [-2495.1, 6339.4], [-2481.7, 6342.4]]), ...all(row(['#d8cdb4'], '#7c5446'), [[-2443.2, 6327.8], [-2382.4, 6337.1], [-2313.3, 6334.7], [-2253.8, 6322.4]]),
    ...all(row(['#c9a869'], '#96664e', { brick: 1 }), [[-2110.2, 6236.8], [-2083.4, 6273.1], [-2123.7, 6274.3], [-2093.3, 6305.5]]), ...all(row(['#c9a869'], '#b0653f', { brick: 1 }), [[-2133.1, 6312.8], [-2132.3, 6352.2], [-2101.2, 6367.5]]),
  ]),
  // Chain houses by Antenngatan and Mottagaregatan, 1951: one floor and an attic, the roofs as they are today
  ...[[-2078.6, 5785.8, '#b8684c'], [-2068.7, 5787.1, '#b06a48'], [-2058.8, 5788.4, '#a86448'], [-2048.9, 5789.6, '#b06850'], [-2009.8, 5783.9, '#b87850'], [-2008.5, 5773.9, '#a86850'], [-2085.2, 5817.4, '#c0703c'], [-2075.3, 5818.7, '#b0683c'], [-2065.5, 5820, '#b06840'], [-2055.6, 5821.3, '#786e64'],
    [-2015.4, 5826.9, '#b87850'], [-2074.4, 5851.4, '#b06c3c'], [-2064.6, 5852.6, '#a06844'], [-2054.7, 5853.9, '#a07048'], [-2020.5, 5866.6, '#a06044'], [-2019.2, 5856.6, '#a06850'], [-2018, 5846.8, '#b07058'], [-2016.7, 5836.8, '#b87048'], [-2066, 5884.9, '#b0703c'], [-2056.2, 5886.1, '#8a5440'],
    [-2046.2, 5887.5, '#a86c48'], [-2036.4, 5888.9, '#a0503e'], [-2026.5, 5890.1, '#888c8c']].map(([x, z, k], i) => [x, z, link(['#cdb070', '#d9cda6', '#cdb070', '#c4c8c4', '#cbb27a'][(i * 7) % 5], { felt: k })]),
  // The Freemasons' home, the church of 1964 below it, the preschool, the home of 1967 in dark brick
  ...floors(3, all(masons, [[-2546.4, 5779.6], [-2536.1, 5821.6]])),
  ...all(flat('#96523d', '#8a908f', { brick: 1, plain: 1, noPlant: 1, cap: '#6c6f6c' }), [[-2571.7, 5912.4], [-2562.3, 5913.1]]), ...all(home('#c9b593', undefined, { tiles: 0, sheet: '#5e6b72', plain: 1, wings: 1, pitch: 0.3, balcony: undefined }), [[-2531.2, 5894.7]]),
  ...all(home('#5e4436', '#a06650', { brick: 1, plain: 1, pitch: 0.25, balcony: undefined }), [[-2563.7, 6002.1]]),
  // The school of today under red sheet, the preschool by the playing field, the care home of brown tiles, the villa Fridelund with its red roof
  ...floors(2, all(home('#d9cfba', undefined, { tiles: 0, sheet: '#a03a32', plain: 1, wings: 1, pitch: 0.3, balcony: undefined }), [[-2258, 5809.1]])), ...all(home('#c8b48e', undefined, { tiles: 0, sheet: '#6d7577', plain: 1, pitch: 0.2, balcony: undefined }), [[-2209.4, 6022]]),
  ...floors(2, all(home('#cdb27e', '#9a7a70', { brick: 1, plain: 1, wings: 1, pitch: 0.36, balcony: undefined }), [[-2237.6, 6179.8]])),
  // The new blocks
  ...floors(3, [...all(fresh(['#e2e0da'], '#a3a3a0'), [[-2462.8, 5791.2]]), ...all(fresh(['#3f4245'], '#66737b'), [[-2429.2, 5841.5]])]),
  // Garages: long sheds of sheet, those under the lids between the slabs
  ...all(garages('#c9c2b2', '#7d8788'), [[-2524.4, 5782.4], [-2104.4, 5771.4], [-2011.2, 5802.2], [-2088.3, 5993.7], [-2047.1, 6004.1], [-2066.2, 6069.2], [-2070.2, 6087.9], [-2080.4, 6120.8], [-2428.2, 6239.2], [-2411.9, 6245.1], [-2395, 6246.6], [-2246.5, 6267.8], [-2215.3, 6288.5], [-2181.8, 6273.6], [-2204.8, 6322.9], [-2193.4, 6316.6], [-2111.6, 5833.6], [-2099.2, 5879.1], [-2087.1, 5924.3], [-2100.2, 6041.9], [-2113.5, 6089.9], [-2126.7, 6136.4], [-2143.9, 6183.4], [-2160.9, 6228.4]]),
  ...all(home('#cfd6d2', undefined, { tiles: 0, roof: 'flat', felt: '#6fa08c', plain: 1, balcony: undefined }), [[-2535.4, 5796.9]]), // the glass passage between the two slabs
]);
export { LOOKS };

/** Looks and roofs for the villas and rows of Järnbrott; the villas themselves keep the walls that chance gives them. */
export function settle(buildings) {
  const names = new Set(Object.keys(LOOKS)), found = settleHouses(buildings, named, LOOKS);
  for (const b of buildings) if (names.has(b.look) && ['V', 'W', 'I'].includes(b.words)) b.gables = b.words; // a ridge the short way, one for each wing, one along a stepped outline
  return found;
}
