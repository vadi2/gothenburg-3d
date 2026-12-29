// What stands on the roofs of the big blocks south of the central station, read off the city's aerial photo of 2025: glass pyramid, sloping sides, plant, terraces. No looks: the walls stay as they are.
// Most of them are cut to their real parts in pipeline/blocks/station_south.py. Heights of the pieces are judged by their shadows.
import { houseAt } from './settle.js';

/** Pieces for ../roof-works.js from corners as they lie in the photo, x east and y north in metres; dx, dy: how far the photo shows this roof from its place on the map. */
const from = (dx, dy) => (skin, walls, ring, more) => ({ at: ring.map((v, i) => (i % 2 ? -(v - dy) : v - dx)), skin, walls, ...more });
const paper = from(1, -5.5), hotel = from(1.3, -6.6), copper = from(-0.8, -5.7), pale = from(0, -6), white = from(1, -6), low = from(0, -2.5), map = from(0, 0);
/** A slope from the edge of the roof, its first two corners, up to the other two. */
const slope = (skin, rise, ring) => map(skin, 0, ring, { rise, ridge: 0.98 });

/** Middle of the house, x east and z south, and its pieces. */
const HOUSES = [
  [666.1, -192.4, [ // the newspaper's house: pale green copper
    paper('white', 1.6, [682.7, 213.4, 686.2, 214.8, 690, 201, 686.3, 199.8]), paper('white', 2.2, [680.5, 199, 690.2, 201.6, 693, 190.4, 683, 187.2]),
    paper('dark', 0.1, [683.2, 187, 693.3, 190, 695, 185.6, 684.3, 183]),
    paper('steel', 3, [653.5, 179.4, 682.4, 187.2, 683.9, 183, 656.4, 175.2]), paper('white', 2.4, [656.4, 175.2, 683.9, 183, 683.9, 179, 660.8, 173]),
    paper('steel', 1.8, [661.8, 172.9, 668.6, 174.8, 669, 171.2, 663.5, 169.8]), paper('steel', 1.8, [674, 176.8, 683.7, 179.4, 684.3, 176.4, 675, 173.8]),
    paper('dark', 0.1, [661, 168, 668.4, 169.4, 669.1, 166.8, 662.8, 164.9]), paper('dark', 0.1, [675, 173.8, 684.3, 176.4, 684.6, 173.6, 676.7, 171.2]),
    paper('steel', 1.2, [690.6, 184.8, 695.6, 186.2, 697, 180.6, 692.2, 179.2]),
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
    slope('zinc', 3.3, [930.9, 298.8, 1009.1, 323.7, 1007, 306, 950.3, 288.2]), slope('zinc', 3.3, [945.6, 247.9, 930.9, 298.8, 950.3, 288.2, 958, 261]),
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
];

export const LOOKS = {};

export function settle(buildings) {
  let n = 0;
  for (const b of buildings) {
    const place = houseAt(HOUSES, b.r[0]);
    if (place) { b.works = place[2]; n++; }
  }
  return n;
}
