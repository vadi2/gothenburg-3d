// Lunden on both sides of Danska Vägen: docs/reference/lunden.md. Blocks of three floors from the 1920s to the 1940s round their yards, under
// tiled roofs, and brick slabs on the slopes east of them. The map has no height for most of them, and guessed five floors.
import { LAMELLA, LANDSHOVDING } from '../styles.js';
import { settleHouses } from './settle.js';

export const LOOKS = {
  // Karlagatan: yellow from the pavement to the eaves, over a low grey foot.
  karlagatan: { style: LAMELLA, plain: 1, walls: ['#bd9f68', '#c4a876', '#b4945c', '#cbb68a'], roof: 'gabled', tiles: 1 },
  // Upright boards on a stone ground floor, `seed` as in bagaregarden.js: well kept, white window frames.
  lundenYellow: { style: LANDSHOVDING, walls: ['#c2a56e', '#cdb685', '#b8985f'], seed: 205, roof: 'gabled', tiles: 1 },
  lundenPale: { style: LANDSHOVDING, walls: ['#ddd3b6', '#d2d0c2', '#d8c493', '#c7ccbd'], seed: 217, roof: 'gabled', tiles: 1 },
  // De Geersgatan: dark red-brown brick, a hipped tiled roof, pale green balconies.
  deGeer: { style: LAMELLA, walls: ['#6b4136', '#74483b'], brick: 1, roof: 'hipped', tiles: 1, rail: '#a9b9a8' },
};

// The middle of the box round each house (metres east and south), its look, its height in decimetres where the map has none: the eaves as
// measured in the city's base map, or 98 where it has several levels, and 6 for the part of the roof that extrude.js counts in. Blocks of one
// outline that climb 9 m or more have no height here: at three floors their upper end would be under the ground. Cut them into houses first.
const HOUSES = [
  [2114, -385, 'karlagatan', 99], [2057, -424, 'karlagatan', 122], [2140, -326, 'karlagatan'], [2213, -286, 'karlagatan'],
  [2168, -459, 'karlagatan'], [2238, -444, 'karlagatan'], [2099, -236, 'karlagatan', 97], // Karlagatan, Schéelegatan, Lundgatan
  [2101, -582, 'lundenYellow', 104], [2079, -501, 'lundenPale', 115], [2186, -574, 'karlagatan'], [2145, -666, 'karlagatan'], // Wrangelsgatan
  [2148, -634, 'karlagatan'], [2241, -631, 'lundenYellow'], [2289, -269, 'lundenPale', 104], // Mäster Johansgatan, Svensksundsgatan, Hebegatan
  [2419, -726, 'lundenPale', 110], [2522, -721, 'lundenYellow', 104], [2434, -671, 'lundenYellow', 114], [2519, -663, 'lundenPale', 104], // Nobelgatan to
  [2589, -681, 'lundenYellow', 104], [2467, -589, 'lundenPale', 104], [2454, -507, 'lundenYellow', 104], // Räntmästaregatan and Torkelsgatan
  [2432, -434, 'lundenPale', 106], [2476, -431, 'lundenYellow', 106], [2354, -464, 'karlagatan'],
  [2568, -467, 'deGeer', 104], [2532, -423, 'deGeer', 104], [2519, -364, 'deGeer', 104], [2559, -382, 'deGeer', 104], // De Geersgatan
];

/** Sets look and height of the houses above. Returns how many were found. */
export const settle = (buildings) => settleHouses(buildings, HOUSES, LOOKS);
