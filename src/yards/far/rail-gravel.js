// Between the main railway tracks east of the city's own streets, x 3758 to 3908, z -2158 to -2071: dark crushed stone, a gravel road, heaps and timber. Below: the cars of the car park in the wood at 3823,-320 (T67).
// Traced on the city's aerial photo of 2025 (CC0), metres, x east and z south, to about a metre; heights are guesses. The cars are where they stood that day, but for two by the end of the street, where features/far-yards.js puts none.
const STONE = '#77736f', ROAD = '#99958f';

export const COURTS = [
  [STONE, [[3758, -2107.2], [3839.8, -2138.9], [3853.4, -2143.6], [3866.8, -2147.7], [3882, -2151.6], [3880, -2140], [3908, -2130], [3908, -2123.2], [3761.9, -2072.6], [3758, -2071.7]]], // up to the beds of the tracks
  [ROAD, [[3815.5, -332.2], [3825.6, -331.8], [3826.8, -340.5], [3851.7, -341.5], [3851.7, -335], [3837.2, -315], [3830.5, -303.5], [3825, -297.5], [3819.5, -299], [3815.8, -313], [3815.5, -328]]], // the car park, from the end of the street: gravel over the map's asphalt
];
/** Over the stone: the road. */
export const LINES = [
  [ROAD, [[3758, -2095.5], [3775, -2097.5], [3790, -2102.5], [3810, -2111.5], [3829, -2118.5], [3837, -2125.5], [3847.5, -2136], [3861, -2144.5], [3879, -2151], [3906, -2157.5], [3907, -2149.5], [3881, -2143], [3863, -2135.5], [3852.5, -2128.5], [3843, -2118.5], [3831, -2109.5], [3810, -2102.5], [3790, -2093.5], [3775, -2088.5], [3758, -2086.5]]],
];
/** No path of the map on top of it. */
export const PATHLESS = [LINES[0][1]];
export const HEAPS = [
  [3857, -2118, 5, 4, 2.2, 20, ['#d9d7d0', '#cbc8bf']], [3851, -2114.6, 3.6, 2.6, 1.6, 20, ['#d9d7d0', '#cbc8bf']], // light stone, in the photo nearly white
  [3810.4, -2093.4, 2.8, 2.2, 1.3, 0, ['#d9d7d0', '#cbc8bf']], [3861.5, -2123.6, 2, 1.7, 0.9, 0, '#7d6a5a'],
];
export const TIMBER = [[3869.4, -2129.6, 6.6, 1.3, 0.6, 105], [3871.9, -2130.2, 6.6, 1.5, 0.9, 101]];

/** One car each: where it stands, and a point ahead of it. */
export const KERBS = [
  [3820.9, -321.8, 40], [3821.3, -317, 10], [3820.2, -312, 80], [3819.6, -306, 35], [3822.8, -301.8, 35], // the western arm
  [3838, -335.7, 65], [3840.8, -335.9, 65], [3845.8, -335.5, 35], [3843.4, -331.4, -25], [3841, -328.5, -25], [3838.5, -325.6, -25], [3836.4, -321.6, -25], [3835.2, -318.4, -25], // the eastern one
  [3833.8, -315.3, -20], [3832.6, -312.2, -20], [3830.8, -309, -25], [3828.6, -306, -30], [3828.3, -326, 70],
].map(([x, z, turn]) => [x, z, x + Math.cos((turn * Math.PI) / 180), z - Math.sin((turn * Math.PI) / 180), 1, 100]);
