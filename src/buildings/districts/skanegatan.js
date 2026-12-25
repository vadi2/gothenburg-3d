// The west side of Skånegatan from the arena to Korsvägen, with the "castle" of 1912 that closes the view from the south, and its two neighbours on Södra Vägen. From photos in two reports of the city
// and the aerial photo of 2025: docs/reference/korsvagen-liseberg-orgryte.md, also for what is a guess. Metres along a wall count from its left end, seen from the street.
import { STONE } from '../styles.js';
import { settlePostwar } from '../postwar.js';

const YARD = [1141, -1115]; // a point in the castle's yard
const E = [0.99, -0.13], SQUARE = [0.49, -0.87], SW = [-0.62, -0.785];
const IRON = '#2f2d2c', STONES = '#b4b6b0', COPPER = '#95b8ab', RIM = '#9a4a42', FRAME = '#dcd8cf', OCHRE = '#c39c58';
const CASTLE = '#8c6a55', GREY = '#8f7a6d', LONG = '#8a6656', NORTH = '#85594b';
const house = (wall, more) => ({ style: STONE, walls: [wall], brick: 1, seed: 85, dormers: 1, hall: 6, roof: 'hipped', yard: OCHRE, ...more });
const stack = (to, m, w, floors, more) => floors.map((k) => ({ kind: 'balcony', to, hex: IRON, k, w, m, ...more }));
const bay = (to, m, more) => ({ kind: 'roundbay', to, min: 14, laid: 1, frame: FRAME, stone: STONES, sheet: COPPER, m, w: 3.9, out: 1.1, from: 2, ...more });
const bell = (to, m, w, up, more) => ({ kind: 'bell', to, edge: RIM, m, w, up, ...more });

export const LOOKS = {
  // Two floors of rough pale stone, four of patterned brown brick with a pale band under the top one; a copper shell in a round gable to either side, a gable of brick between the bays towards the square.
  skaneCastle: house(CASTLE, { foot: [7, STONES], sheet: '#5f3d39', dormers: 0, art: [
    { kind: 'course', away: YARD, min: 1.2, skip: [-0.8, 0.6], hex: '#d3d1c8', at: [[6.9, 0.25], [17, 0.35]] },
    { kind: 'arches', to: SQUARE, away: YARD, min: 4, low: 1, wall: STONES, dark: '#8d8f8a', frame: '#4a3a34', every: 3 }, { kind: 'hoods', to: SQUARE, away: YARD, min: 4, hex: '#26272a', every: 3, r: 1.15, y: 2.1 },
    bell(E, 9, 6.4, 4.6, { min: 14, hex: CASTLE, laid: 1 }), bay(E, 9, { hex: CASTLE, shell: 2.3 }),
    { kind: 'rondel', to: [0.99, 0.03], near: [1163.55, -1123.7], min: 2, hex: IRON, at: [7.2, 10.6, 14, 17.4], r: 3, c: 2, bars: 1 },
    bell(SQUARE, 0, 7.2, 5.6, { near: [1148.45, -1134.6], hex: CASTLE, laid: 1, eye: 1 }), ...stack(SQUARE, 0, 3.4, [3, 4, 5], { near: [1148.45, -1134.6] }),
    ...stack(SQUARE, 0, 3, [2, 3, 4, 5], { near: [1137.65, -1140.6], m: 1.9 }),
    bell(SW, 6.3, 6.4, 4.6, { min: 7, near: [1119.1, -1131.9], hex: CASTLE, laid: 1 })], towers: [[1125.2, -1135.9, 3.3, 'shell', 0.3, 6, COPPER]] }),
  // Next to it two bays of green copper, and a brick gable.
  skaneGrey: house(GREY, { foot: [3.4, '#a9a49c'], art: [
    ...[6.2, 14.2].map((m) => bay(E, m, { hex: '#7fa394', laid: 0, frame: '#a9c7b9', stone: COPPER, w: 3, out: 0.9, upto: 5 })), bell(E, 9.6, 4.4, 3.6, { min: 14, hex: GREY, laid: 1, eye: 1 }), ...stack(E, 2.4, 2.4, [2, 3, 4, 5], { min: 14 }), ...stack(E, 17.7, 2.4, [2, 3, 4, 5], { min: 14 })] }),
  skaneLong: house(LONG, { foot: [3.3, '#a49a90'], art: [...stack(E, 4.4, 2.6, [2, 3, 4, 5], { min: 14 }), ...stack(E, 15.4, 2.6, [2, 3, 4, 5], { min: 18 })] }),
  skaneLongGrey: house(LONG, { foot: [3.3, '#a49a90'], sheet: '#857274', art: stack(E, 11.6, 2.6, [2, 3, 4, 5], { min: 14 }) }),
  // The corner with three round bays under round roofs.
  skaneRound: house('#8c6454', { foot: [3.3, '#a49a90'], towers: [[1148.3, -1014.6, 2.6, 'dome', 1.2, 1, RIM], [1151.2, -1029.6, 2.1, 'dome', 0.5, 1, RIM], [1152.7, -1041.2, 2.1, 'dome', 0.5, 1, RIM]], art: stack(E, 11.2, 3, [2, 3, 4, 5], { min: 20 }) }),
  skaneCurl: house('#8c6454', { foot: [3.4, '#a49a90'], art: [bell(E, 9, 5.4, 4.6, { min: 14, hex: '#8c6454', laid: 1, eye: 1 }), ...stack(E, 9, 3.4, [2, 3, 4, 5], { min: 14 })] }),
  skaneMiddle: house('#876354', { foot: [3.4, '#a49a90'], sheet: '#7d7270', art: [bay(E, 6.3, { hex: '#876354', out: 0.9 }), ...stack(E, 14.6, 3, [2, 3, 4, 5], { min: 14 })] }),
  // Dark red brick under slate, two bays with lids of copper.
  skaneSlate: house(NORTH, { foot: [3.4, '#9a8f88'], sheet: '#63686b', art: [{ kind: 'bayed', to: E, min: 20, hex: NORTH, frame: FRAME, lid: '#8fb5a4', from: 1, bays: [[6.2, 9.8, 2], [25, 28.6, 2]] }, ...stack(E, 17.2, 3.4, [2, 3, 4, 5], { min: 20 })] }),
  // The pale house with a round corner whose top floor is all copper.
  skanePale: house('#cbc4b7', { brick: 0, yard: undefined, foot: [3.6, '#b3aca1'], sheet: '#98b9a8', towers: [[1124.5, -904.3, 3.9, 'tent', 3, 6, '#a5c6b6', '#7d9f90']], art: [
    bell([0.91, 0.42], 5.6, 5.8, 4.2, { min: 12, hex: '#d6d0c4', edge: '#e2ded5', eye: 1 }), ...stack([0.91, 0.42], 5.6, 3, [4, 5], { min: 12 })] }),
  skanePaleNorth: house('#cbc4b7', { brick: 0, yard: undefined, foot: [3.6, '#b3aca1'], sheet: '#98b9a8' }),
  // Its northern end, with a tower under an onion of copper towards the side street.
  skanePaleEnd: house('#cbc4b7', { brick: 0, yard: undefined, foot: [3.6, '#b3aca1'], sheet: '#98b9a8', towers: [[1081.3, -858.7, 2.5, 'onion', 3, 1, '#a5c6b6']], art: [
    bell([0.79, 0.61], 21.5, 5.8, 4.2, { min: 20, hex: '#d6d0c4', edge: '#e2ded5', eye: 1 }), ...stack([0.79, 0.61], 21.5, 3, [2, 3, 4, 5], { min: 20 })] }),
  // Södra Vägen: soft shapes in pale plaster.
  skaneCream: house('#e2d8ba', { brick: 0, foot: [3.6, '#cfc7ae'], sheet: '#a3c0ae', art: [bell(SW, 0, 5.4, 4.2, { min: 6.5, hex: '#e8dfc4', edge: '#efe8d4', eye: 1 }), ...stack(SW, 0, 2.8, [1, 2, 3, 4], { min: 5.5 })] }),
  skaneYellow: house('#e0cd84', { brick: 0, hall: 5, foot: [3.6, '#d2c69c'], towers: [[1091.5, -1111.4, 1.7, 'hood', 0.4, 1, COPPER]], art: stack(SW, 0, 2.6, [1, 2, 3, 4], { away: [1103, -1090], hex: '#cdbb74' }) }),
};

/** [x east, y north, look, height in metres, 2 to use it even so] */
const HOUSES = [
  [1155, -1122, 'skaneCastle', 21.2, 2], [1152, -1092, 'skaneGrey', 21.1, 2], [1150, -1072, 'skaneLong', 20.3, 2], [1148, -1055, 'skaneLongGrey', 20.3, 2], [1146, -1030, 'skaneRound', 20.3, 2],
  [1139, -991, 'skaneCurl', 21.4, 2], [1136, -967, 'skaneMiddle', 21.2, 2], [1133, -938, 'skaneSlate', 21, 2], [1118, -900, 'skanePale', 21, 2], [1107, -881, 'skanePaleNorth', 21, 2], [1098, -864, 'skanePaleEnd', 21, 2],
  [1113, -1117, 'skaneCream', 20.4, 2], [1092, -1106, 'skaneYellow', 18.8, 2],
];

export function settle(buildings) { return settlePostwar(buildings, HOUSES); }
