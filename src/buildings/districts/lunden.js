// Lunden on both sides of Danska Vägen: docs/reference/lunden.md. Blocks of three floors from the 1920s to the 1940s round their yards, under
// tiled roofs, and brick slabs on the slopes east of them. The map has no height for most of them, and guessed five floors.
import { LAMELLA, LANDSHOVDING, MODERN } from '../styles.js';
import { houseAt, settleHouses } from './settle.js';
import { TOPS } from './lunden-tops.js';
import { TOPS as BLOCKS } from './rantmastaregatan-tops.js';

export const LOOKS = {
  // Karlagatan: yellow from the pavement to the eaves, over a low grey foot.
  karlagatan: { style: LAMELLA, plain: 1, walls: ['#bd9f68', '#c4a876', '#b4945c', '#cbb68a'], roof: 'gabled', tiles: 1 },
  // Upright boards on a stone ground floor, `seed` as in bagaregarden.js: well kept, white window frames.
  lundenYellow: { style: LANDSHOVDING, walls: ['#c2a56e', '#cdb685', '#b8985f'], seed: 205, roof: 'gabled', tiles: 1 },
  lundenPale: { style: LANDSHOVDING, walls: ['#ddd3b6', '#d2d0c2', '#d8c493', '#c7ccbd'], seed: 217, roof: 'gabled', tiles: 1 },
  // Two preschools: red sheet with three fields of solar cells on the slope to the yard, and a flat planted roof. Walls: not found in a photo.
  lundenSunRoof: { style: MODERN, walls: ['#c9b48c'], roof: 'gabled', sheet: '#8a4a3a', plain: 1, cells: [
    { at: [[1872, 109.3], [1881, 102.7], [1877.8, 97.7], [1868.7, 104]], rows: 4, cols: 8, fill: [0.96, 0.97] },
    { at: [[1882, 102.5], [1891.8, 96], [1888.5, 90.5], [1878.7, 97.2]], rows: 4, cols: 9, fill: [0.96, 0.97] },
    { at: [[1892.6, 94], [1896.1, 90.6], [1893.3, 85.8], [1889.6, 88.5]], rows: 4, cols: 4, fill: [0.96, 0.97] }] },
  lundenGreenRoof: { style: MODERN, walls: ['#d8d4c8'], roof: 'flat', deck: ['#6b5b3a'], plain: 1 },
  lundenShed: { style: MODERN, walls: ['#7b6a55'], roof: 'gabled', sheet: '#66727d', plain: 1 },
  // De Geersgatan: dark red-brown brick, a hipped tiled roof, pale green balconies.
  deGeer: { style: LAMELLA, walls: ['#6b4136', '#74483b'], brick: 1, roof: 'hipped', tiles: 1, rail: '#a9b9a8' },
};

// The middle of the box round each house (metres east and south), its look, its height in decimetres where the map has none: the eaves as
// measured in the city's base map, or 98 where it has several levels, and 6 for the part of the roof that extrude.js counts in.
const HOUSES = [
  [1880, 97, 'lundenSunRoof'], [2802, 253, 'lundenGreenRoof'], [2794, 295, 'lundenShed'], // preschools
  [2114, -385, 'karlagatan', 99], [2057, -424, 'karlagatan', 122],
  [2099, -236, 'karlagatan', 97], // Karlagatan, Schéelegatan, Lundgatan
  [2101, -582, 'lundenYellow', 104], [2079, -501, 'lundenPale', 115], // Wrangelsgatan
  [2289, -269, 'lundenPale', 104], // Mäster Johansgatan, Svensksundsgatan, Hebegatan
  [2419, -726, 'lundenPale', 110], [2522, -721, 'lundenYellow', 104], [2434, -671, 'lundenYellow', 114], [2519, -663, 'lundenPale', 104], // Nobelgatan to
  [2589, -681, 'lundenYellow', 104], [2467, -589, 'lundenPale', 104], [2454, -507, 'lundenYellow', 104], // Räntmästaregatan and Torkelsgatan
  [2432, -434, 'lundenPale', 106], [2476, -431, 'lundenYellow', 106],
  [2568, -467, 'deGeer', 104], [2532, -423, 'deGeer', 104], [2519, -364, 'deGeer', 104], [2559, -382, 'deGeer', 104], // De Geersgatan
  // The blocks on the slopes, house by house as pipeline/split_blocks.py cuts them. Each group starts with the middle of its block.
  // 2213,-286
  [2162, -263, 'karlagatan'], [2219, -306, 'karlagatan'], [2221, -263, 'karlagatan'], [2214, -255, 'karlagatan'], [2184, -238, 'karlagatan'],
  // 2140,-326: Karlagatan
  [2128, -284, 'karlagatan'], [2102, -278, 'karlagatan'], [2089, -288, 'karlagatan'], [2106, -310, 'karlagatan'], [2120, -323, 'karlagatan'],
  [2130, -334, 'karlagatan'], [2145, -348, 'karlagatan'], [2159, -362, 'karlagatan'], [2173, -368, 'karlagatan'], [2192, -346, 'karlagatan'],
  [2171, -319, 'karlagatan'], [2150, -298, 'karlagatan'],
  // 2168,-459: Lundgatan
  [2168, -418, 'karlagatan'], [2184, -425, 'karlagatan'], [2198, -446, 'karlagatan'], [2207, -471, 'karlagatan'], [2204, -486, 'karlagatan'],
  [2153, -442, 'karlagatan'], [2151, -477, 'karlagatan'], [2171, -477, 'karlagatan'], [2168, -465, 'karlagatan'],
  // 2238,-444
  [2267, -410, 'karlagatan'], [2259, -382, 'karlagatan'], [2224, -375, 'karlagatan'], [2197, -396, 'karlagatan'], [2221, -438, 'karlagatan'],
  [2246, -493, 'karlagatan'], [2278, -486, 'karlagatan'], [2270, -441, 'karlagatan'],
  // 2354,-464: Danska Vägen
  [2341, -501, 'karlagatan'], [2355, -500, 'karlagatan'], [2377, -498, 'karlagatan'], [2381, -481, 'karlagatan'], [2379, -461, 'karlagatan'],
  [2377, -443, 'karlagatan'], [2367, -428, 'karlagatan'], [2336, -436, 'karlagatan'],
  // 2186,-574: Wrangelsgatan
  [2219, -562, 'karlagatan'], [2202, -604, 'karlagatan'], [2187, -622, 'karlagatan'], [2172, -609, 'karlagatan'], [2160, -593, 'karlagatan'],
  [2159, -567, 'karlagatan'], [2184, -558, 'karlagatan'], [2187, -544, 'karlagatan'], [2178, -527, 'karlagatan'], [2152, -532, 'karlagatan'],
  [2148, -549, 'karlagatan'],
  // 2148,-634
  [2153, -632, 'karlagatan'], [2141, -638, 'karlagatan'],
  // 2145,-666: Mäster Johansgatan
  [2168, -648, 'karlagatan'], [2163, -663, 'karlagatan'], [2156, -674, 'karlagatan'], [2143, -682, 'karlagatan'], [2124, -661, 'karlagatan'],
  // 2241,-631: Svensksundsgatan, Karlagatan, Sankt Pauligatan
  [2187, -678, 'lundenYellow'], [2197, -662, 'lundenYellow'], [2212, -638, 'lundenYellow'], [2235, -601, 'lundenYellow'],
  [2258, -556, 'lundenYellow'], [2285, -532, 'lundenYellow'], [2296, -547, 'lundenYellow'], [2300, -567, 'lundenYellow'],
  [2302, -598, 'lundenYellow'], [2289, -623, 'lundenYellow'], [2279, -639, 'lundenYellow'], [2272, -651, 'lundenYellow'],
  [2262, -666, 'lundenYellow'], [2253, -681, 'lundenYellow'], [2247, -691, 'lundenYellow'], [2238, -705, 'lundenYellow'],
  [2231, -717, 'lundenYellow'], [2218, -728, 'lundenYellow'], [2198, -720, 'lundenYellow'], [2181, -709, 'lundenYellow'],
];

/** Sets look and height of the houses above, and what stands on the roofs by Kärralundsgatan and Räntmästaregatan. Returns how many were found. */
export function settle(buildings) {
  for (const b of buildings) {
    const [x, y] = b.r[0], east = x > 31500 && x < 33700 && y > 3900 && y < 5700, west = x > 23500 && x < 25600 && y > 6300 && y < 7600;
    const tops = (east || west) && houseAt(east ? TOPS : BLOCKS, b.r[0])?.[2];
    if (tops) { b.tops = tops; b.panes = ''; } // no other roof windows than those in the photo
    if (tops && houseAt([[3289, -449]], b.r[0])) b.rs = 'hipped';
  }
  return settleHouses(buildings, HOUSES, LOOKS);
}
