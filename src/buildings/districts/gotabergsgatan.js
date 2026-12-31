// Götabergsgatan's brick houses of about 1900 opposite the park, and the fronts of Engelbrektsgatan from Viktoriagatan to Geijersgatan, from the street photos in the city's report on
// Vasastaden (about 2010). Roofs are those of the city's aerial photo of 2025, eaves those of its base map. What is a guess stands in docs/reference/gotabergsgatan.md.
import { settlePostwar } from '../postwar.js';
import { balconies, brick, dormers, foot, gable, mansard, plaster, wide } from './viktoriagatan.js';

const STREET = [-0.79, -0.61], PARK = [0.61, -0.79]; // the fronts of Götabergsgatan, and of its last house towards Engelbrektsgatan
const AVENUE = [-0.61, 0.79]; // Vasagatan's south side
const N = [-0.28, 0.96], S = [0.28, -0.96], E = [0.96, 0.29];
const RUST = '#84543f', OCHRE = '#a87a4c', YELLOW = '#bb9c72', DARK = '#6f4636', STONE = '#a9a294', PALE = '#cfc4ab', COPPER = '#8fb7a3', SHEET = '#a8564d', RED = '#93453f';
/** The ground floor in the stone `hex`, with the round windows of the seeds below; `foot` of viktoriagatan.js makes it a storey of its own, with straight ones. */
const round = (hex, high = 4) => ({ foot: [high, hex, 0] });
const PATINA = '#5d7d6d', IRON = '#30332f';
const UPRIGHT = { back: 0.35, y: 0.35, deep: 2 }; // dormers on a slope so steep that it hides those of an ordinary roof
const PLAIN = 191, ARCHES = 186; // seeds with round windows below: hoods and low gables, or arches of two colours over the windows

export const LOOKS = {
  // No. 30: five floors under one green roof, red-brown with piers between the windows, and yellow with a gable and a round corner.
  gotaRust: brick(RUST, 5, COPPER, { seed: ARCHES, ...round(STONE), ...mansard(COPPER, COPPER, 3), art: [
    { kind: 'piers', to: STREET, min: 14, hex: RUST, laid: 1 }, { kind: 'arched', to: STREET, min: 14, hex: RUST, rim: '#75452f', floors: [3] },
    dormers(STREET, COPPER, 3.4, { w: 1.9, h: 1.8, ...UPRIGHT }), ...balconies(STREET, 14, 4, 3.6, [1, 2, 3, 4], { hex: PATINA }) ] }),
  gotaYellow: brick(YELLOW, 5, COPPER, { seed: PLAIN, ...round(STONE), ...mansard(COPPER, COPPER, 3), towers: [[457.6, -1054.6, 2.1, 'cone', 0.6, 1, COPPER]], art: [
    { kind: 'arched', to: STREET, min: 20, hex: YELLOW, rim: '#d2c4a2', floors: [2, 3] }, { kind: 'arched', to: PARK, min: 20, hex: YELLOW, rim: '#d2c4a2', floors: [2, 3] },
    { kind: 'course', to: STREET, min: 20, hex: PALE, at: [[8, 0.3], [16.1, 0.3]] }, { kind: 'course', to: PARK, min: 20, hex: PALE, at: [[8, 0.3], [16.1, 0.3]] },
    gable(STREET, 20, 11.9, 6.2, YELLOW, { laid: 1, sheet: COPPER, trim: PALE, up: 1.2, rise: 3.6, eye: [1, 1.3] }), gable(PARK, 20, 14.5, 5, YELLOW, { laid: 1, sheet: COPPER, trim: PALE, up: 0.5, rise: 2.8, eye: [0.9, 1.2] }),
    dormers(STREET, COPPER, 3.6, { w: 1.2, h: 1.7, ...UPRIGHT, less: [0, 1], skip: [2, 3] }), dormers(PARK, COPPER, 3.8, { w: 1.2, h: 1.7, ...UPRIGHT, skip: [3, 4] }),
    ...balconies(STREET, 20, 2, 2.9, [1, 2, 3, 4], { hex: PATINA }), ...balconies(STREET, 20, 8, 2.4, [2, 3], { hex: PATINA }), ...balconies(PARK, 20, 8, 2.6, [1, 2, 3, 4], { hex: PATINA })] }),
  // Nos 24 to 28: ochre brick over pale stone with round windows, dark balconies.
  gotaOchre: brick(OCHRE, 5, SHEET, { seed: ARCHES, ...round(PALE), art: [{ kind: 'piers', to: STREET, min: 20, hex: OCHRE, laid: 1, w: 0.9, at: [0, 4, 8, 12] }, ...balconies(STREET, 20, 6, 3.2, [1, 2, 3, 4], { hex: IRON })] }),
  gotaOchreNarrow: brick('#a47048', 5, SHEET, { seed: PLAIN, ...round(PALE), art: balconies(STREET, 14, 4, 3.4, [1, 2, 3, 4], { hex: IRON }) }),
  gotaOchrePale: brick('#b48f62', 5, SHEET, { seed: 153, ...round(PALE), art: [...balconies(STREET, 20, 3, 2.6, [1, 2, 3, 4], { hex: IRON }), ...balconies(STREET, 20, 8, 2.6, [1, 2, 3, 4], { hex: IRON })] }),
  gotaOchreCorner: brick('#b08a5c', 5, SHEET, { seed: 171, ...round(PALE) }),
  // Vasagatan between Chalmersgatan and Götabergsgatan, by the park: beige brick under a steep green roof with a cut corner full of balconies, and paler brick with a red roof and a row of dormers.
  orebroGreen: brick('#a39577', 6, '#c3cdb8', { seed: PLAIN, ...round('#b5a888'), ...mansard('#5c7a73', '#c3cdb8', 3.4), art: [
    { kind: 'course', to: AVENUE, min: 20, hex: PALE, at: [[7.6, 0.3]] }, ...balconies(AVENUE, 20, 7, 3.2, [1, 2, 3, 4], { hex: IRON }), ...balconies([0.1, 0.99], 3, 0, 2.6, [1, 2, 3, 4, 5], { hex: IRON }),
    dormers(AVENUE, '#5c7a73', 3.2, { w: 1.1, h: 1.4, ...UPRIGHT }), dormers([0.78, 0.63], '#5c7a73', 3.2, { w: 1.1, h: 1.4, ...UPRIGHT })] }),
  orebroRose: brick('#bba68a', 6, RED, { seed: ARCHES, ...round('#c2b79c'), ...mansard(RED, RED, 2.6), art: [
    { kind: 'course', to: AVENUE, min: 20, hex: PALE, at: [[7.6, 0.3]] }, ...wide(AVENUE, 20, 7.5, [4.1], { hex: IRON }), ...balconies(AVENUE, 20, 5, 2.8, [2, 3], { hex: IRON }),
    dormers(AVENUE, RED, 3), dormers(STREET, RED, 3, { min: 20 })] }),

  // Engelbrektsgatan, the south side from the west.
  engelBrown: brick('#9b8a74', 5, '#a3abb0', { street: 1, seed: 153, ...round('#cbbf9f'), yard: '#d9d4c6', art: [...wide(N, 12, 2.8, [7.9, 11.8, 15.6], { front: '#d3ccba' })] }),
  engelBrownGreen: brick('#a08c70', 5, '#a3b8ac', { street: 1, seed: 171, ...round('#cbbf9f'), yard: '#d9d4c6', art: [...wide(N, 12, 2.8, [7.9, 11.8, 15.6], { front: '#d3ccba' })] }),
  engelSpires: brick('#a8845c', 6, RED, { street: 1, seed: ARCHES, ...round('#a39e92', 7.7), yard: '#d9d4c6', towers: [[134, -1147.2, 1.9, 'cone', 1.6, 2, RED]], art: [
    ...[4.6, 14].map((m) => gable(N, 16, m, 3.4, '#a8845c', { laid: 1, sheet: RED, trim: '#a39e92', up: 0.8, rise: 2.9, eye: [0.7, 1.1] })), ...balconies(N, 16, 4, 2.6, [2, 3], { hex: IRON })] }),
  engelSalmon: plaster('#c69a84', 6, '#9a5a44', { street: 1, seed: 99, ...foot('#bb917a'), yard: '#d9d4c6', art: [{ kind: 'stonearches', to: N, min: 20, wall: '#c69a84', dark: '#8a6a58', frame: '#5f473c', every: 3.2, rise: 0.95 }] }),
  engelNational: brick(DARK, 6, RED, { street: 1, seed: 85, ...foot('#8f8c84'), roof: 'flat', joined: undefined, yard: '#d6d2c8', art: [ // what lies on it: inner-roofs.js
    { kind: 'stonearches', to: N, min: 20, wall: '#8f8c84', dark: '#76736c', frame: '#4b2f27', every: 3.1, rise: 0.9 }, { kind: 'stonearches', to: E, min: 20, wall: '#8f8c84', dark: '#76736c', frame: '#4b2f27', every: 3.3, rise: 0.9 },
    gable(N, 20, 11, 4.4, DARK, { laid: 1, sheet: '#5b4a44', trim: '#5b3a2e', up: 0.6, rise: 2.4, eye: [0.9, 1.1, 1] }), ...balconies(E, 20, 7, 2.6, [2, 3, 4], { hex: IRON, front: '#3b3d3c' })] }),
  // The north side.
  engelWhite: plaster('#d9d4c4', 5, '#7f5f57', { seed: 101, ...foot('#a29b80'), yard: '#cfc09a' }),
  engelOrnate: plaster('#cdb685', 5, '#a3abb0', { seed: 100, ...foot('#b7a888'), art: [...balconies(S, 20, 9, 2.4, [1, 2, 3], { hex: IRON })] }),
  // Between Engelbrektsgatan and Geijersgatan: red-brown brick over two bands of stone, tiles.
  engelCorner: brick('#7a4a3a', 6, '#a8603f', { seed: 85, tiles: 1, tiled: 1, clay: undefined, joined: [8, 0.95, 3], cheeks: '#7c4a3a', dormers: 1, ...foot('#a69c8a'), art: [
    ...[[-0.8, -0.6], [-0.61, 0.79], [0.1, -0.99]].map((to) => ({ kind: 'course', to, min: 14, hex: '#b9ad97', at: [[4, 0.35], [16, 0.3]] })), ...balconies([-0.8, -0.6], 20, 5, 4.6, [2, 3, 4], { hex: '#3f3029' })] }),
};

// A point inside each house (metres east and north), its look, its height to the eaves in metres; 2: sure.
const HOUSES = [
  [443, -1022, 'gotaRust', 20.2, 2], [452, -1040, 'gotaYellow', 19.7, 2], [418, -997, 'gotaOchre', 20.1, 2], [406, -980, 'gotaOchreNarrow', 18.6, 2], [393, -962, 'gotaOchrePale'], [430, -938, 'gotaOchreCorner'],
  [99, -1173, 'engelBrown', 19.5, 2], [109, -1175, 'engelBrownGreen', 19.5, 2], [129, -1161, 'engelSpires', 22.7, 2], [172, -1160, 'engelSalmon', 20, 2], [198, -1141, 'engelNational', 23.6, 2],
  [354, -837, 'orebroGreen'], [322, -860, 'orebroRose'], // these, and those above without a height, are measured already
  [157, -1108, 'engelWhite', 16.6, 2], [188, -1098, 'engelOrnate', 18, 2], [484, -1077, 'engelCorner', 19.3, 2],
];

export const settle = (buildings) => settlePostwar(buildings, HOUSES);
