// The port west of the oil depots of Rya (T61), traced on the city's aerial photo of 2023 (CC0); format as in ../far.js.
// The houses are in pipeline/far/rya-port.json, the asphalt in rya-port-ground.js, which pipeline/works_ground.py writes; tanks, pipes, containers and new cars: src/features/rya-port.js.
import { stack } from '../stacks.js';

export const BUILT = [[-6592, 905, -5712, 2100]];
export const HEDGED = BUILT;

const WHITE = '#dfe1df', CREAM = '#cbbd91', RED = '#94473a', GREY = '#b0aca8', RUST = ['#7d5444', '#6e4a3d', '#8b6250'];
/** Bars and pipes of steel in piles: middle, length, width, height, m, the way they point. */
const STEEL = [[-6301, 1055, 26, 10, 1.6, 88], [-6289, 1092, 34, 9, 2, 88], [-6277, 1100, 30, 8, 1.4, 88], [-6268, 1075, 26, 8, 1.2, 118], [-6257, 1147, 28, 5, 1.6, 95], [-6257.5, 1102, 29, 3, 1, -72],
  [-6318, 1274, 34, 7, 1.6, 172], [-6345, 1260, 22, 3.5, 1.4, 70], [-6247, 1301, 38, 6, 1.6, 168]];
/** Trailers with nothing on them, only a frame on wheels: middle of the first and the last of a row, how many, the way they point. */
const EMPTY = [[-6279, 1014, -6247, 1012, 11, -70], [-6228, 1006, -6221, 1005, 2, -72], [-6205.5, 1005, -6202, 1005, 2, -72], [-6252, 1054, -6232, 1046, 7, -53], [-6223, 1042, -6200, 1034, 8, -50], [-6223, 1063, -6206, 1094, 8, 35], [-6178, 1043, -6173, 1055, 3, 28], [-6170, 1068, -6167, 1075, 3, 28]];
const FRAMES = ['#5d6062', '#3f5f8f', '#6b6d6c', '#565a5c', '#7a5147'];
const frames = EMPTY.flatMap(([x0, z0, x1, z1, n, turn], row) => Array.from({ length: n }, (_, i) => {
  const x = x0 + ((x1 - x0) * i) / (n - 1 || 1), z = z0 + ((z1 - z0) * i) / (n - 1 || 1), a = (turn * Math.PI) / 180, back = 3.6;
  return [[x, z, 12, 1.1, 0.3, turn, FRAMES[(row * 2 + i * 3) % FRAMES.length], 0.95], [x + Math.cos(a) * back, z - Math.sin(a) * back, 3.8, 2.4, 0.95, turn, '#2e3032']];
})).flat();
export const BLOCKS = [...STEEL.flatMap((one) => stack(...one, RUST)), ...frames];

/** Trailers without a lorry: rows of them side by side, x and z of the first and of the last, how many, the way they point, their colour. */
const PARKED = [[-6371, 1066, -6350, 1067, 7, 85, WHITE], [-6371, 1111, -6350, 1111, 7, 88, WHITE], [-6370, 1146, -6344, 1148, 9, 82, CREAM], [-6340, 1163, -6338, 1196, 10, 176, CREAM], [-6371, 1207, -6345, 1208, 9, 80, WHITE],
  [-6365, 1407, -6362, 1432, 8, 175, RED], [-6418, 1229, -6402, 1229, 5, 90, WHITE], [-6209.5, 1005.5, -6209.5, 1005.5, 1, -72, WHITE], [-6163.5, 1081, -6163.5, 1081, 1, 25, WHITE]];
const HALF = 6.8; // m: half a trailer
export const TRAILERS = PARKED.flatMap(([x0, z0, x1, z1, n, turn, colour]) => Array.from({ length: n }, (_, i) => {
  const x = x0 + ((x1 - x0) * i) / (n - 1 || 1), z = z0 + ((z1 - z0) * i) / (n - 1 || 1), a = (turn * Math.PI) / 180, u = Math.cos(a) * HALF, v = -Math.sin(a) * HALF;
  return [x - u, z - v, x + u, z + v, colour].map((q) => (typeof q === 'number' ? Math.round(q * 10) / 10 : q));
}));

/** The row behind the fence by the street, no two alike: grey roofs, a cream one, green, red and rusty ones. */
for (const [i, colour] of [CREAM, '#a5673f', GREY, GREY, '#a9b8a4', GREY, GREY, GREY, '#a58d80', '#b8584f', GREY, GREY, '#b5706a', GREY, GREY, null, '#b0713f', null, null, null, '#a9b0a6', GREY].entries()) {
  if (colour) TRAILERS.push([-6357.5 - i * 0.2, 1301 + i * 3.45, -6344.05 - i * 0.2, 1303 + i * 3.45, colour]);
}

/** The quay and the ramp to the car ships of pale concrete, the reddish ground of the container yard, and the darker one of the car fields. */
export const COURTS = [
  ['#8e8b82', [[-6293, 1002], [-6285, 1005], [-6240, 1001], [-6205, 999], [-6195, 1010], [-6178, 1035], [-6170, 1045], [-6160, 1062], [-6155, 1080], [-6190, 1100], [-6200, 1112], [-6205, 1135], [-6212, 1160], [-6220, 1175], [-6230, 1175], [-6233, 1120], [-6243, 1090], [-6256, 1060], [-6274, 1035], [-6293, 1018]]], // where the empty chassis stand
  ['#857c78', [[-6378, 1526], [-6440, 1512], [-6480, 1500], [-6592, 1500], [-6592, 2032], [-6030, 2032], [-6000, 1850], [-6100, 1790], [-6118, 1700], [-6120.1, 1649.9], [-6126, 1640], [-6126.6, 1614], [-6129.5, 1607.5], [-6135, 1603.2], [-6165, 1592.4], [-6187.1, 1582.9]]],
  ['#94918a', [[-6592, 2032], [-6030, 2032], [-6012, 2040], [-6004, 2088], [-6592, 2090]]], ['#94918a', [[-5866, 1481.1], [-5866, 1480], [-5790, 1492], [-5800, 1600], [-5852, 1606], [-5880, 1596], [-5886, 1590.1], [-5862, 1486]]],
  ['#696a6d', [[-6146, 1398], [-6106, 1350], [-5965, 1398], [-5925, 1410], [-5862, 1486], [-5886, 1590], [-5920, 1690], [-5956, 1812], [-6092, 1780], [-6120, 1650], [-6126, 1640], [-6126.6, 1614], [-6129.5, 1607.5], [-6135, 1603.2], [-6165, 1592.4], [-6187.1, 1582.9], [-6190, 1580], [-6188, 1516], [-6160, 1480]]],
];
/** What was taken for trees from space, and is a rack of pipes, a trailer, a tank or a container. */
export const FELLED = [[-6096.5, 954.5], [-6078.5, 954.5], [-6066.5, 948.5], [-6054.5, 946.5], [-6043.5, 945.5], [-6037.5, 944.5], [-6018.5, 944.5], [-6001.5, 940.5], [-5981.5, 942.5], [-5965.5, 938.5], [-5796.5, 942.5], [-5743.5, 942.5],
  [-6102.5, 997.5], [-6096.5, 1013.5], [-6368.5, 1055.5], [-5920.5, 1200.5], [-5778.5, 1225.5], [-6233.5, 1917.5]];
