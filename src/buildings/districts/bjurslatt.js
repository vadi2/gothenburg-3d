// Bjurslätts Torg and the streets round it in Tolered: Arvid Lindmansgatan, Fyrklöversgatan, Rågåkern and the wooden houses on Gamla Björlandavägen.
// What each house is: Göteborgs stadsmuseum's conservation programme, part 1, pages 348 to 353. Heights: eaves in the city's base map
// (docs/reference/open-geodata.md). Roofs, and the coloured north fronts of Fyrklöversgatan 11 to 25: the city's aerial photo of 2025.
// Not known, so a guess: the colour of the plaster round the yards and west of the square, of the terraces on Rågåkern and of the wooden houses.
import { LAMELLA, MODERN, WOOD } from '../styles.js';
import { settlePostwar } from '../postwar.js';

const TILE = { roof: 'gabled', tiles: 1 }, SLATE = ['#474a4e', '#4c4f53'];
const fresh = (wall) => ({ style: MODERN, walls: [wall], seed: 150, roof: 'flat', cap: '#6a6f74', deck: ['#575d63'] });

export const LOOKS = {
  // The square, 1950 to 1952: yellow brick over a floor of stone with arcades, and a house of nine floors with a hipped roof of green copper.
  bjurSquare: { ...TILE, style: LAMELLA, plain: 1, walls: ['#b39c6a'], brick: 1, foot: [3.3, '#a8a396'], pitch: 0.5 },
  bjurShop: { style: LAMELLA, hall: 1, plain: 1, walls: ['#a8a396'], roof: 'flat', cap: '#6d6a62' }, // one floor beside them
  bjurTower: { style: LAMELLA, plain: 1, walls: ['#b39c6a'], brick: 1, roof: 'hipped', pitch: 0.55, sheet: ['#7fae9b'] },
  bjurYard: { ...TILE, style: LAMELLA, walls: ['#d9cba2', '#dcd2b4'], pitch: 0.5 }, // three floors round open yards
  bjurSlab: { style: LAMELLA, walls: ['#ddd4bc', '#d8cda9', '#e0dbcb'], foot: [0.7, '#a39e92'], ...TILE, pitch: 0.5 },
  bjurPoint: { style: LAMELLA, plain: 1, walls: ['#dfdacb', '#e2ddd0'], foot: [0.7, '#a39e92'], roof: 'hipped', pitch: 0.5 }, // three floors, plastered
  // The three trial houses of 1951. Malmö's: yellow brick, a steep roof with dormers. Stockholm's and Gothenburg's: yellow roughcast.
  malmoHouse: { ...TILE, style: LAMELLA, walls: ['#b89f68'], brick: 1, pitch: 0.95, dormers: 1 },
  trialHouse: { style: LAMELLA, walls: ['#d9bf7c'], roof: 'gabled', pitch: 0.5 },
  bjurTerrace: { ...TILE, style: LAMELLA, plain: 1, walls: ['#d8cba6'], pitch: 0.6 },
  // Fyrklöversgatan, 1959 to 1960: four floors of grey concrete elements, white balconies, a low dark roof.
  clover: { style: LAMELLA, hall: 4, walls: ['#949a9e', '#9a9fa1'], rail: '#dcdeda', roof: 'gabled', pitch: 0.2, sheet: SLATE },
  // The new houses beside them, each with a colour of its own to the north.
  cloverOchre: fresh('#ab8a50'), cloverBrick: fresh('#94584a'), cloverRed: fresh('#87504a'), cloverWine: fresh('#70454a'), cloverOrange: fresh('#b98a55'),
  cloverPale: fresh('#aaaaae'), // the east half
  ragaker: { style: LAMELLA, plain: 1, walls: ['#d6d2c6'], roof: 'gabled', pitch: 0.3, sheet: SLATE }, // terraces of two floors
  bjurCare: { style: LAMELLA, fresh: 1, walls: ['#dfe0dc'], roof: 'gabled', pitch: 0.35, sheet: SLATE },
  // Ten flats of wood in two floors, 1948: upright boards with cover strips, tiles.
  bjurWood: { style: WOOD, walls: ['#84483b', '#7f463a'], roof: 'gabled', pitch: 0.55 },
};

// A point inside each house (metres east and north), its look, its height in metres where the map's is not used.
const HOUSES = [
  [-2401, 2512, 'bjurTower'], // Karl Staaffsgatan 12
  [-2415, 2475, 'bjurSquare'], [-2387, 2445, 'bjurSquare'], [-2340, 2470, 'bjurSquare'], [-2330, 2477, 'bjurShop'], [-2342, 2436, 'bjurShop'], // Bjurslätts Torg, Arvid Lindmansgatan 15
  [-2304, 2446, 'bjurYard'], // Karl Staaffsgatan 8A
  [-2221, 2446, 'bjurYard'], // Arvid Lindmansgatan 7A
  [-2139, 2439, 'bjurYard'], // Arvid Lindmansgatan 5A
  [-2054, 2437, 'bjurYard'], // Arvid Lindmansgatan 3A
  [-1937, 2164, 'clover'], // Fyrklöversgatan 14
  [-1908, 2173, 'clover'], // Fyrklöversgatan 10
  [-2126, 2243, 'clover'], // Fyrklöversgatan 66
  [-2083, 2179, 'clover'], // Fyrklöversgatan 58
  [-2157, 2186, 'clover'], // Fyrklöversgatan 92
  [-2130, 2183, 'clover'], // Fyrklöversgatan 84
  [-2056, 2174, 'clover'], // Fyrklöversgatan 50
  [-2011, 2170, 'clover'], // Fyrklöversgatan 42
  [-1983, 2169, 'clover'], // Fyrklöversgatan 34
  [-1975, 2228, 'clover'], // Fyrklöversgatan 22
  [-2204, 2190, 'clover'], // Fyrklöversgatan 100
  [-2230, 2204, 'clover'], // Fyrklöversgatan 108
  [-2293, 2235, 'ragaker'], // Rågåkern 21
  [-2278, 2272, 'ragaker'], // Rågåkern 10
  [-2263, 2230, 'ragaker'], // Rågåkern 27
  [-2331, 2280, 'ragaker'], // Rågåkern 1
  [-2323, 2245, 'ragaker'], // Rågåkern 17
  [-2403, 2262, 'bjurCare'],
  [-2474, 2322, 'bjurWood'], // Gamla Björlandavägen 111A
  [-2506, 2337, 'bjurWood'], // Gamla Björlandavägen 113A
  [-2537, 2350, 'bjurWood'], // Gamla Björlandavägen 115A
  [-2599, 2389, 'bjurWood'], // Gamla Björlandavägen 119A
  [-2567, 2371, 'bjurWood'], // Gamla Björlandavägen 117A
  [-2114, 2366, 'malmoHouse'], // Arvid Lindmansgatan 10A
  [-2199, 2373, 'trialHouse'], // Arvid Lindmansgatan 12A
  [-2278, 2381, 'trialHouse'], // Arvid Lindmansgatan 14A
  [-1915, 2350, 'bjurSlab'], // Arvid Lindmansgatan 2A
  [-1987, 2357, 'bjurSlab'], // Arvid Lindmansgatan 4A
  [-2354, 2389, 'bjurSlab'], // Klövervallsgatan 3A
  [-2522, 2462, 'bjurSlab'], // Arvid Lindmansgatan 20A
  [-2580, 2491, 'bjurSlab'], // Arvid Lindmansgatan 22A
  [-2459, 2472, 'bjurSlab'], // Arvid Lindmansgatan 17A
  [-2565, 2531, 'bjurSlab'], // Arvid Lindmansgatan 21D
  [-2437, 2528, 'bjurSlab'], [-2482, 2513, 'bjurSlab'], [-2520, 2502, 'bjurSlab'], // Arvid Lindmansgatan 19
  [-2053, 2517, 'bjurPoint'], // Scholandersgatan 2
  [-2128, 2531, 'bjurPoint'],
  [-2091, 2524, 'bjurPoint'], // Scholandersgatan 4
  [-2048, 2332, 'bjurTerrace'], // Arvid Lindmansgatan 6 E
  [-2044, 2365, 'bjurTerrace'], // Arvid Lindmansgatan 6A
  [-2077, 2278, 'cloverRed'], [-2050, 2277, 'cloverPale'], [-2040, 2258, 'cloverPale'], // Fyrklöversgatan 15 and 17
  [-2141, 2285, 'cloverBrick'], [-2115, 2283, 'cloverPale'], [-2104, 2265, 'cloverPale'], // 19 and 21
  [-2205, 2290, 'cloverOchre'], [-2180, 2288, 'cloverOchre'], [-2169, 2272, 'cloverPale'], // 23 and 25
  [-2013, 2272, 'cloverWine'], [-1990, 2270, 'cloverPale'], [-1981, 2264, 'cloverPale'], // 11 and 13
  [-1930, 2255, 'cloverOrange'], [-1952, 2257, 'cloverOrange'], // 7, with cars on the lower roof
  [-2383, 2318, 'bjurCare'], [-2415, 2295, 'bjurCare'], [-2370, 2280, 'bjurCare'],
];

export function settle(buildings) {
  const placed = settlePostwar(buildings, HOUSES);
  for (const b of buildings) if (b.look === 'trialHouse') b.rs = 'gabled'; // the map says hipped, the book and the aerial photo gabled
  return placed;
}
