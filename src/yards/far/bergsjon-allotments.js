// The allotments in eastern Bergsjön, x 6248 to 6310, z -4932 to -4889 (T66): two blocks of beds, most of them under film or net, with sheds nearly all along the northern edge and a way between the blocks.
// Traced on the aerial photo of 2025 of Göteborgs Stad (CC0) to about a quarter of a metre. The sheds' height is off their shadows; the tunnels', and what the fence is made of, are a guess. Format: ../far.js. See docs/reference/bergsjon.md.
const FILM = '#cfd3d1', NET = '#9fa2a8', SHEET = '#dfe1dd', BOARD = '#a9aba9', BLUISH = '#a9c2cc', PALE = '#d3bfba', SOIL = '#5e5145', POST = '#6d6257', WORN = '#8a8983', DOOR = '#4d4a45', WALLS = ['#8a7058', '#a39d92', '#6e7b69', '#94887a', '#7b4a3a'];
const PLACES = [[6248.1, -4931.3, 6308.7, -4913.6], [6249.1, -4908, 6309.5, -4888.8]]; // x and z of the north-western corner, of the south-eastern one

/** The dug ground, and the way between the two. */
export const COURTS = [
  ...PLACES.map(([x0, z0, x1, z1]) => [SOIL, [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]]),
  [WORN, [[6246, -4912.6], [6309, -4913.2], [6309, -4909.9], [6246, -4909.4]]],
];

/** No tree stands there in the photo. */
export const FELLED = [[6303, -4908.5]];

/** Beds under film or net, all 0.6 m high and running north to south: x, z, how long, how wide, what covers it. */
export const TUNNELS = [
  [6254.3, -4920.1, 13.8, 1.6, FILM], [6256.4, -4924.2, 5.8, 1.5, FILM], [6256.6, -4918.2, 6.2, 1.4, NET], [6259.1, -4919.2, 4.5, 3.3, NET], [6259.9, -4915.4, 3.0, 1.8, FILM], [6261.1, -4924.2, 4.6, 1.9, FILM],
  [6265.5, -4924.2, 4.5, 2.8, NET], [6268.6, -4924.5, 4.3, 3.1, NET], [6269.2, -4918.1, 8.1, 1.6, FILM], [6271.4, -4920.3, 12.2, 1.1, NET], [6272.9, -4919.2, 10.0, 1.5, FILM], [6274.5, -4919.7, 10.9, 1.2, FILM],
  [6276.2, -4920.2, 12.1, 1.6, NET], [6277.8, -4917.5, 6.7, 1.1, FILM], [6279.2, -4920.2, 12.2, 1.3, FILM], [6280.6, -4920.2, 12.2, 1.2, FILM], [6282.1, -4920.5, 12.0, 1.5, NET], [6283.8, -4920.6, 12.0, 1.5, NET],
  [6285.9, -4920.8, 12.0, 2.5, NET], [6288.2, -4920.9, 12.0, 1.5, FILM], [6289.9, -4920.9, 12.0, 1.5, FILM], [6291.4, -4921.1, 11.9, 1.4, FILM], [6294.4, -4918.2, 7.1, 1.4, FILM], [6296.1, -4922.3, 15.4, 1.8, FILM],
  [6298.1, -4921.3, 13.2, 1.6, FILM], [6299.8, -4921.4, 13.1, 1.5, NET], [6302.6, -4920.7, 11.4, 1.5, FILM], [6304.3, -4920.8, 11.8, 1.4, NET], [6305.9, -4922.3, 14.6, 1.4, FILM], [6307.5, -4927.4, 4.5, 1.2, NET],
  [6250.9, -4901.2, 2.7, 2.6, NET], [6251.1, -4892.0, 5.6, 2.3, NET], [6253.2, -4896.0, 13.6, 1.2, FILM], [6254.9, -4896.0, 13.7, 1.6, FILM], [6256.9, -4896.2, 13.6, 1.9, FILM], [6258.8, -4896.2, 13.4, 1.4, FILM],
  [6260.5, -4896.1, 13.2, 1.5, NET], [6262.1, -4896.3, 12.6, 1.5, NET], [6265.6, -4894.2, 8.8, 2.0, FILM], [6267.8, -4894.3, 8.6, 1.9, FILM], [6270.1, -4894.0, 8.3, 2.1, FILM], [6264.8, -4901.0, 3.9, 1.4, FILM],
  [6266.4, -4902.8, 7.2, 1.5, NET], [6268.1, -4902.8, 7.1, 1.5, NET], [6269.9, -4902.9, 7.2, 1.5, FILM], [6272.3, -4896.6, 13.1, 1.4, FILM], [6274.0, -4896.5, 12.8, 1.5, NET], [6275.6, -4896.6, 13.0, 1.5, FILM],
  [6277.4, -4895.8, 10.4, 1.5, NET], [6279.4, -4896.8, 13.1, 1.9, FILM], [6281.2, -4897.1, 13.5, 1.4, NET], [6282.8, -4897.2, 13.4, 1.5, FILM], [6284.9, -4899.6, 3.5, 2.6, NET], [6285.9, -4894.1, 7.1, 1.8, NET],
  [6288.7, -4903.1, 7.9, 1.9, FILM], [6290.6, -4902.8, 7.7, 1.3, NET], [6293.4, -4901.0, 3.8, 1.2, FILM], [6288.9, -4894.7, 7.9, 1.5, FILM], [6290.6, -4894.7, 7.9, 1.4, FILM], [6292.4, -4894.8, 7.8, 1.9, FILM],
  [6294.4, -4894.8, 7.4, 1.9, NET], [6296.4, -4896.2, 4.8, 1.0, FILM], [6298.6, -4897.6, 3.4, 2.9, FILM], [6300.9, -4896.6, 5.4, 1.1, NET], [6296.8, -4901.9, 4.8, 3.0, NET], [6302.6, -4903.4, 7.4, 0.9, FILM],
  [6303.9, -4903.5, 7.5, 1.5, NET], [6305.5, -4903.6, 7.4, 1.2, NET], [6304.1, -4895.1, 8.0, 1.4, FILM], [6305.8, -4895.2, 7.9, 1.5, NET], [6308.8, -4895.2, 8.9, 1.1, FILM],
].map(([x, z, long, wide, cover]) => [x, z, long, wide, 0.6, 90, cover]);

/** The sheds: x, z, how wide, how deep, the roof. */
const SHEDS = [
  [6253.0, -4928.9, 3.9, 3.5, BOARD], [6256.9, -4929.0, 3.6, 3.4, BOARD], [6263.4, -4928.9, 1.8, 3.8, SHEET], [6265.3, -4929.0, 1.7, 3.8, SHEET], [6271.2, -4928.9, 1.9, 3.8, SHEET], [6273.1, -4929.0, 1.8, 3.8, SHEET],
  [6279.6, -4929.2, 4.2, 4.2, BOARD], [6286.8, -4929.8, 4.2, 3.4, SHEET], [6299.9, -4930.0, 4.6, 3.5, SHEET], [6250.8, -4904.7, 3.1, 3.1, BLUISH], [6254.2, -4904.9, 3.4, 3.2, SHEET], [6258.8, -4904.9, 2.2, 3.2, PALE],
  [6261.9, -4905.1, 3.9, 3.6, SHEET], [6277.1, -4905.6, 5.5, 4.0, SHEET], [6295.9, -4906.0, 3.9, 3.0, BLUISH], [6300.0, -4891.9, 4.8, 3.1, SHEET],
];

/** Sheds with a door towards the beds (the one at the southern edge has them in the north), and round each block a fence: posts 3 m apart and a rail. */
export const BLOCKS = [
  ...SHEDS.flatMap(([x, z, wide, deep, roof], i) => [
    [x, z, wide - 0.3, deep - 0.3, 2, 0, WALLS[i % WALLS.length]], [x, z, wide, deep, 0.1, 0, roof, 2],
    [x + (i % 3 - 1) * (wide / 2 - 0.9), z + (z < -4900 ? 1 : -1) * (deep / 2 - 0.15), 0.85, 0.06, 1.85, 0, DOOR, 0.05],
  ]),
  ...PLACES.flatMap(([x0, z0, x1, z1]) => [[x0, z0, x1, z0], [x1, z0, x1, z1], [x1, z1, x0, z1], [x0, z1, x0, z0]]).flatMap(([ax, az, bx, bz]) => {
    const n = Math.round(Math.hypot(bx - ax, bz - az) / 3), at = (k) => [ax + ((bx - ax) * k) / n, az + ((bz - az) * k) / n];
    return Array.from({ length: n }, (_, i) => [[...at(i), 0.08, 0.08, 1.3, 0, POST], [...at(i + 0.5), ax === bx ? 0.04 : 3.1, ax === bx ? 3.1 : 0.04, 0.09, 0, POST, 1.1]]).flat();
  }),
];
