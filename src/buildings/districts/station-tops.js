// What stands on the roofs of the big blocks south and east of the central station, read off the city's aerial photo of 2025: glass, sloping sides, plant, terraces. No looks but for the round tank: the walls stay as they are.
// Most of them are cut to their real parts in pipeline/blocks/station_south.py and station_east.py. Heights of the pieces are judged by their shadows.
import { INDUSTRY } from '../styles.js';
import { houseAt } from './settle.js';

/** Pieces for ../roof-works.js from corners as they lie in the photo, x east and y north in metres; dx, dy: how far the photo shows this roof from its place on the map. */
const from = (dx, dy) => (skin, walls, ring, more) => ({ at: ring.map((v, i) => (i % 2 ? -(v - dy) : v - dx)), skin, walls, ...more });
const paper = from(1, -5.5), hotel = from(1.3, -6.6), copper = from(-0.8, -5.7), pale = from(0, -6), white = from(1, -6), low = from(0, -2.5), map = from(0, 0);
/** A slope from the edge of the roof, its first two corners, up to the other two. */
const slope = (skin, rise, ring) => map(skin, 0, ring, { rise, ridge: 0.98 });
const central = from(1.7, -4.8), hall = from(0.5, -1.5), wing = from(-1, 0.3);
/** The post block to the east lies askew: a field of its roof from the southern corner of the block, a to b metres along its long side (north-east) and c to d across (north-west). Mind the order: a, c, b, d. */
const field = (skin, walls, a, c, b, d, more) => map(skin, walls, [[a, c], [b, c], [b, d], [a, d]].flatMap(([u, v]) => [910.38 + u * 0.826 - v * 0.5637, 433.64 + u * 0.5637 + v * 0.826]), more);
const vents = (list) => list.map(([u, v]) => field('white', 1.1, u - 0.5, v - 0.5, u + 0.5, v + 0.5));

/** Middle of the house, x east and z south, and its pieces. */
const HOUSES = [
  [666.1, -192.4, [ // the newspaper's house: pale green copper
    paper('white', 1.6, [682.7, 213.4, 686.2, 214.8, 690, 201, 686.3, 199.8]), paper('white', 2.2, [680.5, 199, 690.2, 201.6, 693, 190.4, 683, 187.2]),
    paper('dark', 0.1, [683.2, 187, 693.3, 190, 695, 185.6, 684.3, 183]),
    paper('steel', 3, [653.5, 179.4, 682.4, 187.2, 683.9, 183, 656.4, 175.2]), paper('white', 2.4, [656.4, 175.2, 683.9, 183, 683.9, 179, 660.8, 173]),
    paper('steel', 1.8, [661.8, 172.9, 668.6, 174.8, 669, 171.2, 663.5, 169.8]), paper('steel', 1.8, [674, 176.8, 683.7, 179.4, 684.3, 176.4, 675, 173.8]),
    paper('dark', 0.1, [661, 168, 668.4, 169.4, 669.1, 166.8, 662.8, 164.9]), paper('dark', 0.1, [675, 173.8, 684.3, 176.4, 684.6, 173.6, 676.7, 171.2]),
    paper('steel', 1.2, [690.4, 184.8, 695.4, 186.2, 696.8, 180.6, 692, 179.2]),
  ]],
  [697.2, -126.3, [ // the hotel: a glass pyramid over its hall, a glass turret at the round corner
    map('blueglass', 0.6, [672, 128, 691.6, 133.6, 697.2, 114, 677.6, 108.4], { rise: 7.5, hip: 0.5 }),
    map('blueglass', 6.5, [665.4, 129.9, 666.2, 134, 669, 135.6, 670.9, 129.4], { rise: 0.8 }),
    hotel('steel', 0.3, [671, 130.6, 699, 138.8, 698.6, 134.4, 672.2, 127.4]),
    hotel('blueglass', 2.6, [696, 138.6, 701, 140, 701.8, 133.6, 697, 132.4]), hotel('blueglass', 2.4, [718, 143.4, 721.4, 144.4, 722.4, 139.8, 719, 138.8]),
    hotel('sheet', 1.4, [702, 140.4, 717.4, 144.8, 718.6, 138.8, 703.4, 134.8]),
  ]],
  [777.2, -159.1, [ // green copper with two fields of glass
    copper('paleBlue', 0.5, [756.4, 150.4, 767, 153.2, 770.4, 141, 760.2, 138.4]), copper('paleBlue', 0.5, [783.4, 157.6, 794, 160.6, 797.6, 149.2, 787, 146.2]),
    copper('copperPale', 2.6, [755.4, 157.6, 761, 159.2, 762.2, 153.8, 756.8, 152.2]), copper('copperPale', 3, [784.2, 166, 791.8, 168.2, 793.2, 162.8, 785.6, 160.8]),
    copper('cream', 1.6, [767.8, 158.6, 779.4, 161.6, 780.4, 156, 769, 153.2]),
  ]],
  [780.7, -146.6, [slope('copperPale', 6.6, [753.7, 135.9, 809.3, 152.3, 808, 157.3, 752.2, 140.9])]],
  [849.3, -181.2, [
    pale('white', 2.6, [839.5, 175.4, 858.5, 181.4, 861.8, 170.6, 842, 165.4]),
    pale('sheet', 3.6, [834.4, 178.2, 839.2, 179.6, 840, 175.2, 835.4, 173.8]), pale('sheet', 3.6, [855.2, 184.6, 859.6, 186, 860.6, 182, 856.4, 180.8]),
    pale('sheet', 2, [861.4, 184.4, 864.6, 185.4, 865.4, 182.2, 862.2, 181.4]), pale('sheet', 1.6, [827, 174, 830, 174.8, 830.8, 171.6, 827.8, 170.8]),
  ]],
  [852.7, -168.1, [slope('link', 5.9, [827.1, 157.4, 879.9, 173.1, 878.2, 178.8, 825.4, 163.1])]],
  [981.2, -285.8, [ // slopes all round, two sunk courts for plant, and a dark block across between them
    slope('zinc', 3.3, [929.6, 299, 1009.1, 323.7, 1007, 306, 950.3, 288.2]), slope('zinc', 3.3, [945.6, 247.9, 929.6, 299, 950.3, 288.2, 958, 261]),
    slope('zinc', 3.3, [1019.3, 269, 945.6, 247.9, 958, 261, 1004, 274]), slope('zinc', 3.3, [1009.1, 323.7, 1032.7, 301.9, 1011.5, 300.5, 1007, 306]),
    slope('zinc', 3.3, [1032.7, 301.9, 1025.1, 291.3, 1009, 292, 1011.5, 300.5]), slope('zinc', 3.3, [1025.1, 291.3, 1022, 282.5, 1006, 283, 1009, 292]), slope('zinc', 3.3, [1022, 282.5, 1019.3, 269, 1004, 274, 1006, 283]),
    map('dark', 3.8, [978.6, 299, 994, 303.6, 1003, 271, 987, 266.6]),
    low('white', 1.6, [997.4, 298.6, 1005, 300.6, 1005.8, 295.6, 1000.2, 291]),
    low('pale', 1, [962, 286, 964.6, 286.8, 965.2, 284.8, 962.6, 284]), low('pale', 1, [964.4, 277.6, 967, 278.4, 967.6, 276.2, 965, 275.4]),
    low('pale', 1, [966.4, 272.2, 968.6, 272.8, 969.2, 270.8, 967, 270.2]), low('white', 1.8, [979, 277.2, 982.4, 278.2, 983, 275.4, 979.6, 274.4]),
    low('sheet', 1.4, [966.4, 285, 974, 287.2, 975.2, 283, 967.6, 280.8]), low('sheet', 1.4, [972.8, 265.2, 979.4, 267.2, 980, 264.4, 973.4, 262.4]),
  ]],
  [751.7, -221.6, [ // the white block, upper floors
    white('white', 4, [715.6, 211, 727.6, 214.8, 733.8, 192.6, 720.4, 188.6]), white('sheet', 2.4, [752, 232.6, 759.8, 235, 760.6, 230, 753, 227.8]),
    white('drab', 0.1, [737.4, 224, 751.6, 228.4, 753, 224, 738.8, 219.4]), white('drab', 0.1, [761.4, 232.4, 776, 236.6, 777.4, 232.4, 762.8, 228]),
    white('white', 2, [776.4, 244.6, 786.6, 248, 789, 239.6, 778.8, 236.6]),
  ]],
  [758.9, -200.8, [white('drab', 0.1, [784.6, 201.6, 799, 206, 800.8, 201.4, 786.4, 197.2])]],
  // Centralhuset: the strip towards the square, the west house with a glass street and a round lantern across it, the glass street between the houses, the east house, the low hall
  [323.1, -220.5, [central('white', 0.5, [316.5, 238, 317.7, 238.4, 330.6, 193.2, 329.4, 192.8]), central('cream', 2.6, [334.6, 191.6, 340, 192.4, 341.6, 186.6, 336.2, 185.2])]],
  [337.1, -229.2, [
    map('glass', 0.5, [323.9, 247.3, 341.4, 193.5, 347.6, 195.5, 330.1, 249.3]), central('sheet', 0.5, [321.6, 253.2, 337.6, 258.2, 338, 256.6, 322, 251.6]),
    map('glass', 1.4, [337.3, 212.7, 341.3, 220.5, 333.5, 224.5, 329.5, 216.7], { rise: 0.8, hip: 0.5 }), map('glass', 1.4, [340.9, 215.8, 338.2, 224.1, 329.9, 221.4, 332.6, 213.1], { rise: 0.8, hip: 0.5 }),
  ]],
  [358.7, -236.4, [map('glass', 0.3, [342.1, 267.3, 353.8, 271, 364.8, 237, 353.2, 233.4], { rise: 1.2 }), hall('dark', 1.6, [362.4, 219.6, 366, 219.6, 369.4, 207.8, 365.8, 206.4])]],
  [385.4, -242, [
    central('glass', 0.4, [363, 256, 394.6, 265.6, 396.8, 258.6, 365.4, 251.2]), central('glass', 0.4, [371.4, 236.6, 401.2, 246.2, 403.2, 239.6, 373.4, 230.4]), central('glass', 0.4, [378.2, 216.6, 407.6, 226, 409.4, 218.6, 380.2, 209.6]),
  ]],
  [374.2, -191.1, [map('glass', 0.3, [331.6, 183.6, 364.2, 194.3, 367.4, 184.6, 334.9, 174]), hall('blueglass', 2, [369.6, 197.6, 375, 198.4, 376.2, 191.6, 370.8, 190.4])]],
  // The post block: three houses in a row to the south, one to the north-west with a garden between, a long lower one to the north, plant to the east; wide white edges round dark roofs
  [885.1, -517.2, [
    field('white', 0.2, 1, 96, 53, 100.6), field('white', 0.2, 1, 65.4, 53, 69.6), ...vents([[9, 82], [16, 86], [20, 79], [27, 88], [31, 80], [36, 90], [40, 83], [46, 78], [12, 74], [25, 73]]), field('sheet', 1.8, 41, 73, 44, 76),
  ]],
  [868.9, -531.6, [map('white', 2.4, [845.2, 532, 846.4, 533.4, 848.6, 532, 847.2, 530]), map('hedge', 0.7, [851, 524.6, 860, 530.6, 860.8, 529.4, 851.8, 523.4]), map('hedge', 0.7, [864, 533, 874, 539, 874.8, 537.4, 864.8, 531.4])]],
  [921.3, -463.1, [
    field('white', 0.2, 1, 0.9, 53, 8), field('blueglass', 0.4, 1, 34, 13, 40), field('white', 2.2, 32.6, 12.6, 39.4, 20.4), field('sheet', 1.4, 24, 12, 27, 15), ...vents([[8, 28], [14, 25], [20, 18], [12, 14], [29, 27], [45, 26], [48, 16]]),
  ]],
  [891.5, -486.3, [field('lawn', 0.4, 2, 44, 13, 56), field('hedge', 0.5, 15, 46, 24.6, 57, { rows: 3, fill: 0.55 }), field('brown', 0.2, 2, 58.6, 24, 63)]],
  [917.3, -493.2, [field('white', 2.6, 40, 36, 51.6, 43), field('blueglass', 0.3, 26.6, 52.4, 53, 55)]],
  [951.2, -483.4, [field('white', 0.2, 54.8, 0.9, 69.8, 3)]],
  [976.6, -500.6, [
    field('white', 0.2, 71.4, 0.9, 113.6, 8), field('white', 0.2, 71.4, 26, 113.6, 34.6), field('sheet', 1.6, 96, 15, 100, 18), field('steel', 0.8, 94, 19.6, 106, 20.6), ...vents([[76, 14], [80, 21], [85, 12], [88, 19], [92, 23], [103, 12], [109, 16]]),
  ]],
  [1003.7, -518.8, [field('white', 0.2, 115.4, 0.9, 133.6, 3), field('white', 2, 116, 18.6, 133, 22), field('steel', 1.6, 117, 25, 132, 27.4), field('steel', 1.6, 117, 30, 132, 32.4)]],
  [1030.3, -536.8, [
    field('white', 0.2, 135.4, 0.9, 179, 8), field('white', 0.2, 135.4, 27, 179, 34.6), field('steel', 0.9, 166, 24, 178, 25.4), ...vents([[140, 14], [146, 22], [152, 13], [157, 20], [163, 15], [169, 19], [174, 12]]),
  ]],
  [1059.3, -556.6, [
    field('white', 0.2, 181, 0.9, 205, 2.6), field('steel', 1.6, 183, 6, 202, 7.6), field('steel', 1.6, 183, 9, 202, 10.6), field('sheet', 4.6, 195, 12, 204.6, 18), field('steel', 1.4, 182, 25, 199, 26.6), field('steel', 1.4, 182, 28.4, 199, 30),
  ]],
  [974.4, -554.6, [field('drab', 0.2, 72, 57.2, 86, 70), field('hedge', 0.6, 73, 58, 85, 69, { rows: 5, fill: 0.5 }), field('sheet', 0.3, 88, 63.6, 172.4, 64.2), ...[96, 109, 120, 131, 143, 155, 165].map((u) => field('sheet', 1.3, u, 61, u + 2.6, 62.4))]],
  [995.7, -546.7, [0, 1, 2, 3, 5, 6, 7, 8, 9].map((i) => field('blueglass', 1, 80.2 + 10.7 * i, 38.6, 83.8 + 10.7 * i, 50))],
  [1121.7, -599.1, [
    wing('panel', 0.2, [1081.8, 531.4, 1090.6, 527.6, 1104, 556.8, 1095.6, 560.4]), wing('panel', 0.2, [1099, 568.4, 1105.8, 564, 1121.6, 589.4, 1114, 594.6]), wing('panel', 0.2, [1116, 603.4, 1126, 596.4, 1145.6, 628.6, 1137.6, 634]),
    wing('panel', 0.2, [1140.6, 636.4, 1148.6, 630.6, 1167, 663.4, 1158.6, 668.6]),
  ]],
];

const TANK = [1071.2, -534.2]; // white, round, by the east wall of the post block
export const LOOKS = { stationTank: { style: INDUSTRY, walls: ['#e4e3de'], roof: 'flat', cap: '#d6d8d5', board: 0 } };

export function settle(buildings) {
  let n = 0;
  for (const b of buildings) {
    const place = houseAt(HOUSES, b.r[0]);
    if (place) { b.works = place[2]; n++; }
    if (houseAt([TANK], b.r[0])) b.look = 'stationTank';
  }
  return n;
}
