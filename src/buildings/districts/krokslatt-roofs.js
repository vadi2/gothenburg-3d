// Roofs of southern Krokslätt, read by eye off the city's aerial photo of 2025: dormers, chimneys, solar panels, roof openings, colours.
// Places to about half a metre, moved back by what the photo leans over; heights are guesses. See docs/reference/krokslatt-roofs.md.
import { houseFrame } from '../gables.js';
import { LOOKS as BURAS } from './buras.js';
import { LOOKS as KROK } from './krokslatt.js';
import { houseAt } from './settle.js';
import { LAMELLA, PLAIN } from '../styles.js';

const RED = '#8e443a', DUSKY = '#965854', TILE = '#b07048', WHITE = '#cfccc4', PALE = '#b4cbc3', SNOW = '#d9dbda'; // sheet on dormers; chimneys; a white roof
const ORANGE = '#d98a5c', CLAY = '#c8916f'; // tiles, before the game darkens them
const BLUE = '#66757f', GREY = '#737c80', PLANTED = '#94803f', BROWN = '#5e4336'; // sheet and felt in the sun
const HAZE = '#a9bac4', DUST = '#9c7468', INK = '#7d8790', CREAM = '#cdc7b7', BRIGHT = '#a84f38'; // more sheet: pale blue, pinkish brown, the grey of dark felt in the sun, cream, brick red
const FROST = '#c3cbd0', LIFT = '#a9b0b4', WORN = '#b57f73'; // a whole roof of pale sheet; tops of lifts; chimneys of worn brick

/** Balconies one above the other at these parts of a wall to the south, from left to right. */
const balconies = (col, at, more) => ({ cols: [col], to: [0, -1], at, every: 1, from: 0, ...more });

export const LOOKS = {
  // The dormers of these stand in the table below, not by lot, and so does the colour of every roof here (`felt`).
  krokRoofOchre: { ...KROK.krokOchre, dormers: undefined },
  krokRoofChalk: { ...KROK.krokChalkRed, dormers: undefined },
  krokRoofMint: { ...KROK.krokMintRed, dormers: undefined },
  krokRoofVilla: { ...BURAS.burasHospital, roof: 'mansard' },
  krokRoofSchool: { ...BURAS.burasSchool, sheet: GREY },
  krokRoofSchoolWing: { ...BURAS.burasSchoolWing, sheet: GREY },
  // The preschool: mint green walls, the photo shows them because it leans; two storeys. The windows are a guess, posts of pale wood along its yard are left out.
  krokRoofPreschool: { style: LAMELLA, walls: ['#b1c6bc'], hall: 2, roof: 'flat', fresh: 1, noPlant: 1, plain: 1 },
  krokRoofSteps: { ...BURAS.burasLong, walls: ['#dedad0'], ridge: [0.155, 0.988] }, // Fridkullagatan's stepped house: white gables in the photo; its fronts are guesses
  // Southern fronts that the photo shows because it leans: the colour of the walls, and where each stack of balconies hangs, to about half a metre.
  krokRoofFourStacks: { ...BURAS.burasPaleHipped, walls: ['#e6e4da'], balcony: balconies('#b7b3a6', [0.145, 0.385, 0.625, 0.86]) },
  krokRoofThreeStacks: { ...BURAS.burasPaleHipped, walls: ['#e4dac4'], balcony: balconies('#8f7d6a', [0.11, 0.35, 0.55]) },
  krokRoofSixStacks: { ...BURAS.burasPaleGabled, walls: ['#e2d8c4'], balcony: balconies('#8f7d6a', [0.095, 0.25, 0.41, 0.585, 0.745, 0.91]) },
  krokRoofDuskyStacks: { ...BURAS.burasPaleGabled, walls: ['#e3d6b2'], balcony: balconies('#8a5f5e', [0.095, 0.305, 0.435, 0.585, 0.735, 0.9]) },
  krokRoofWing: { ...BURAS.burasPaleGabled, walls: ['#e6e3da'], balcony: balconies('#e2e0d8', [0.13, 0.54, 0.93], { to: [0.7, -0.7], min: 20 }) },
  krokRoofThreeWings: { ...BURAS.burasPaleGabled, walls: ['#e2e4da'], balcony: [ // the length tells the walls apart, from the west: 36.9, 37.5 and 37.1 m
    balconies('#e2e0d8', [0.445, 0.635, 0.885], { min: 30, max: 37 }), balconies('#e2e0d8', [0.075, 0.21, 0.405, 0.535, 0.73, 0.87], { min: 37.3 }), balconies('#e2e0d8', [0.095, 0.225, 0.43, 0.56, 0.76, 0.885], { min: 37, max: 37.3 }),
  ] },
  krokRoofRusken: { ...BURAS.burasRusken, walls: ['#cdbf90'], balcony: { cols: ['#e2e0d8'], every: 3, to: [1, 0] } }, // paler brick than the row in the north, the balconies on the eastern side
  krokRoofDormers: { ...BURAS.burasDormers, dormers: undefined },
  krokSawRoof: { style: LAMELLA, walls: ['#d8d2c2'], roof: 'gabled', pitch: 0.5, grounded: 1, balcony: { cols: ['#b9c4c8'], to: [-0.95, 0.3], at: [0.5], wide: 1, every: 1, from: 0 } }, // walls and balconies: guesses
  krokSawAnnex: { style: PLAIN, walls: ['#c9c3b4'], roof: 'flat' },
  krokGardenShed: { style: PLAIN, walls: ['#6f6052'], roof: 'flat', planted: 1 }, // the colour of the walls is a guess
};

const box = (w, d, col, at) => ({ kind: 'box', w, d, col, at });
const gable = (w, d, col, at, wall) => ({ kind: 'gable', w, d, col, at, wall });
const stack = (w, d, up, at, col) => ({ kind: 'stack', w, d, up, col, at });
const pane = (w, d, at, col) => ({ kind: 'pane', w, d, col, at });
/** Panels from u0 to u1 and v0 to v1. */
const cells = (...fields) => fields.map(([u0, u1, v0, v1]) => ({ kind: 'solar', w: u1 - u0, d: v1 - v0, at: [(u0 + u1) / 2, (v0 + v1) / 2] }));
/** One field of panels turned another way than the house. */
const turned = (w, d, way, at) => ({ kind: 'solar', w, d, way, at });
/** White boxes over the stairs and the ventilation. */
const vents = (...at) => stack(1.2, 1.2, 0.9, at, WHITE);
const ASKEW = [0.151, 0.989]; // eight degrees off the frame of its house
const chimneys = (...at) => [stack(0.9, 0.7, 1.3, at)];
/** A light of glass over the ridge, `long` metres with its middle at u: dark to the north, pale in the sun. */
const ridgeLight = (long, u) => [pane(long, 3.2, [u, 1.8], '#33424f'), pane(long, 3.2, [u, -1.8], '#9fb0b0')];

// Middle of the box around the house (x east, z south), then: `tops`, rows for ../slope-works.js with places and `way` in the frame of the house
// (houseFrame in ../gables.js: metres from its middle, along the long side towards east-northeast, and to the left of that); `doors`, x east and z south; `look`, `felt`, `flat`, `hipped`; `bare`, no ventilation boxes by lot, which `flat` brings with it.
const ROOFS = [
  // Kvarteret Rusken, the stepped row: no dormers, only chimneys, whose shadows look like some.
  [1768, 2850, { tops: chimneys(-9.5, 0, -4.6, 0, 2, 0, 7.2, 0) }],
  [1785, 2837, { tops: [...chimneys(-9.5, -1, -4.7, 0), stack(0.9, 0.7, 1.8, [2.6, 0])] }],
  [1801, 2824, { tops: chimneys(-9.5, 1, -4, -2.3, 2.2, 0, 7.2, 0) }],
  [1818, 2811, { tops: chimneys(-9.5, 0, -4.7, 0, 2.8, 0.5) }],
  [1835, 2797, { tops: chimneys(-9.5, 1, -4.9, 0, 6.3, 0) }],
  // Fridkullagatan and Fredriksdalsgatan: panels on the whole southern slope of the first, bright red dormers on both sides of the second.
  [1478, 2694, { felt: '#b0705c', tops: [
    ...cells([-29.2, -26, -5.2, -0.5], [-23, -20.7, -5.2, -0.5], [-19.6, -6.2, -5.2, -0.5], [-4.7, 1.3, -5.2, -0.5], [4, 11.5, -5.2, -0.5], [14.3, 19.2, -5.2, -0.5], [21.6, 28.9, -5.2, -0.5]),
    stack(0.8, 1.2, 1.2, [-21.7, 1, -15.5, 1, -1.2, 1, 12.8, 1]), stack(0.8, 0.8, 0.8, [22.3, 1]), pane(0.9, 1.2, [-24.4, -2.4, 2.6, -1.5]),
  ] }],
  [1482, 2739, { felt: CLAY, tops: [
    box(4.1, 4, RED, [-21.8, 2.7, -2.2, 2.7, 2.1, 2.7, 21.7, 2.7]), box(2.9, 4, RED, [-13.8, 2.7, -9.9, 2.7, 9.9, 2.7, 13.6, 2.7]),
    box(3.9, 4, RED, [-19.1, -3.3, -13, -3.3, -8, -3.3, -3, -3.3, 3.3, -3.3, 8.3, -3.3, 13.2, -3.3, 19.3, -3.3]),
    stack(0.9, 0.9, 1.3, [-17.8, 0.6, -6.6, 0.6, 6.6, 0.6, 17.9, 0.6], WHITE), stack(0.5, 0.5, 0.8, [-19.3, 0, -12.2, 0, 19, 0], WHITE),
  ] }],
  // Pointed dormers to the street and to the court on the northern wing; the eastern one has none.
  [1310, 2659, { tops: [
    gable(2.9, 4.6, RED, [33.5, 24.5, 33.5, 18.5, 33.5, 12.8, 33.5, 6.9, 33.5, 1, 33.5, -5.3, 33.5, -10.7, 33.5, -17.4, 33.5, -22.9]),
    gable(2.9, 4.6, RED, [28.5, 22.3, 28.5, 18.1, 28.5, 10.6, 28.5, 6.2, 28.5, -1.1, 28.5, -5.7, 28.5, -13.6, 28.5, -17.6]),
    stack(1, 1, 1.4, [-6.5, -26.8]), stack(0.6, 0.6, 1, [-4, -29.3, -5.5, -25, -26, -29.5]), stack(0.6, 0.6, 0.8, [30.8, 14.3, 30.5, -8.4], WHITE),
  ] }],
  // The old hospital for epidemics: bright tiles, a steep skirt all round and small hoods in it.
  [1674, 2621, { look: 'krokRoofVilla', felt: ORANGE, tops: [box(0.9, 0.8, ORANGE, [-3.2, 5.4, 1.4, 5.4, 5.9, 5.4, -4.4, -5.4, 1.4, -5.4, 7.2, -5.4])] }],
  [1668, 2611, { look: 'burasHospitalTower', felt: ORANGE }],
  [1675, 2633, { look: 'burasHospitalTower', felt: ORANGE }],
  // The long house at Mölndalsvägen: a saw of pointed dormers under its own tiles, eight to the street, six to the garden with the doors between them.
  [1831, 2719, { look: 'krokSawRoof', felt: '#b08365', doors: [1821.5, 2711.6, 1827.6, 2731], tops: [
    gable(3.8, 4.2, '#8a5a42', [21.1, -4.9, 14.3, -4.9, 7.6, -4.9, 0.8, -4.9, -5.5, -4.9, -12.8, -4.9, -19.1, -4.9, -26.4, -4.9, 22.7, 4.9, 15.2, 4.9, 2.1, 4.9, -4.7, 4.9, -18.4, 4.9, -25.7, 4.9]),
    stack(1.5, 0.9, 1.3, [20.9, -0.3, 15.1, -0.6, 2.5, -0.5, -4.8, -0.3, -19.5, -0.6, -24.2, -0.4], PALE), stack(0.6, 0.6, 1.2, [9, 5, -11.3, 4.8], WHITE),
  ] }],
  [1841, 2750, { look: 'krokSawAnnex', felt: GREY }], [1821, 2687, { look: 'krokSawAnnex', felt: GREY }],
  // The two blocks between Framnäsgatan and Mölndalsvägen.
  [1828, 2355, { look: 'krokRoofOchre', attic: 1, felt: ORANGE, tops: [
    box(4.2, 3.6, RED, [-27, -6.2, -17.6, -6.2, -10.8, -6.2, -3.6, -6.2, 2.3, -6.2]), box(2.6, 3.6, RED, [7.8, -6.2, 11.4, -6.2, 16.4, -6.2, 22.1, -6.2]),
    box(7, 3.4, TILE, [-15.6, 0.6]), box(3.4, 3.4, RED, [-9.9, 0.6]), box(3.4, 3.4, TILE, [-6.2, 0.6]), box(3, 3.4, RED, [-2.4, 0.6]), box(5.6, 3.4, TILE, [2.4, 0.6]), box(5.4, 3.4, TILE, [10.6, 0.6]), box(2.6, 3.4, RED, [15.6, 0.6, 19.4, 0.6]),
    box(2.6, 3.4, RED, [30, 5.4, 29.6, 1.3, 29, -2.4]), stack(0.8, 0.8, 1.2, [-14.5, -3, 13.5, -3]),
  ] }],
  [1862, 2366, { felt: ORANGE, tops: [box(2.2, 3.4, RED, [-10.3, -2.8]), box(3, 3.4, RED, [-10.3, 3.8]), stack(0.8, 0.8, 1.2, [9.5, -0.6, 10.5, 1.4])] }],
  [1801, 2364, { look: 'krokRoofChalk', attic: 1, felt: '#b8685f', tops: [box(4.6, 3.6, DUSKY, [-5.4, 3.4]), box(2.7, 3.6, DUSKY, [-1.4, 3.4, 1.6, 3.4])] }],
  [1788, 2347, { look: 'krokRoofMint', attic: 1, felt: '#b8685f', tops: [box(3, 3.4, DUSKY, [-5.4, 6.4, -1.8, 6.4, 1.8, 6.4, 5.4, 6.4, 9.4, 6.4]), box(2.8, 3, DUSKY, [-11.8, 1.5, -12.6, -2.5])] }],
  [1756, 2345, { look: 'krokRoofChalk', attic: 1, felt: '#b8685f', tops: [box(5.6, 3.6, DUSKY, [-7.4, 3.4]), box(2.9, 3.6, DUSKY, [-1.1, 3.4, 2.7, 3.4, 7.8, 3.4, 12.2, 3.4, 16.6, 3.4])] }],
  [1747, 2379, { felt: CLAY, tops: [box(3.2, 3.4, DUSKY, [16.4, 3.4, 20.6, 3.4, 25.8, 3.4]), stack(0.8, 0.6, 1.1, [-21.5, -0.4, -17.5, -0.4, -10, 0, -1.7, 0, 2.5, 0, 6, 0, 16, -0.6])] }],
  [1771, 2400, { felt: CLAY, tops: [stack(1.3, 1.3, 1.6, [-5.1, 1.5], WHITE), stack(0.7, 0.6, 1, [-7.5, 0, 3, 0, 8.5, 0, 16.5, 0])] }],
  [1803, 2382, { felt: CLAY, tops: [stack(1.3, 1.3, 1.6, [1.8, -2.4], WHITE), stack(0.8, 0.6, 1.1, [11, -1, 11.6, 6.5])] }],
  // A new house: blue-grey felt, white over the lower part in the south.
  [1055, 2374, { flat: 1, felt: BLUE, tops: [
    pane(21, 8.6, [-18.7, -8.8], SNOW), pane(40, 3.4, [11.5, -4.2], SNOW), pane(3.6, 7.4, [20.4, -9.8], SNOW), pane(10.2, 2.8, [27.4, -12.2], SNOW), pane(3.2, 16, [31.1, 5.6], SNOW), pane(2.6, 8.5, [-31.2, 1.2], '#a9aaa6'),
    pane(1.1, 1.6, [4.4, 6.2, 8.6, 7.4, 21.5, 0.5]), pane(1.1, 1.1, [-13, -1.7]),
  ] }],
  // Slabs under solar panels.
  [1498, 2897, { flat: 1, felt: BLUE, tops: [
    ...cells([-52.5, -41, -27.4, -22.8], [-36, -31, -26.8, -24.2], [-29, -22.4, -27.4, -22.8], [-52.5, -22.4, -31.2, -28.2], [0.5, 7.5, -27.4, -22.8], [12.5, 19.5, -27.4, -22.8], [20.5, 35.5, -27.4, -22.8], [40.2, 49.5, -27.4, -22.8],
      [1.5, 29.5, -31.2, -28.4], [36, 51.8, -31.2, -28.4], [73.5, 76.5, -27.4, -22.8], [78.2, 85.5, -27.4, -22.8], [87.8, 90.5, -27.4, -22.8], [73.5, 90.5, -31, -28.4]),
    turned(8.4, 12, [-0.378, 0.926], [-78.9, 14.4]), turned(7, 10, [-0.378, 0.926], [-64.4, -16.6]), turned(4, 7.5, [-0.378, 0.926], [-64.6, -26.4]),
    pane(1.2, 2.4, [-12.5, -28.4, -7, -28.4, 59, -27.6, 65, -27.6, -73, 0, -70.5, -5.6], '#2b3036'), stack(2.2, 3.2, 1, [-1.7, -24.2, 53.2, -24.2], '#9aa3a8'), stack(2.4, 1.4, 0.8, [-82, 26.5], '#c6c4ba'),
  ] }],
  [1607, 2965, { flat: 1, felt: BLUE, tops: [
    ...cells([-45.8, -35.8, -17.8, -16.2], [-45.8, -43.5, -20.8, -18.4], [-38.8, -24.8, -20.8, -18.3], [-28.8, -24.8, -17.8, -16.2], [-50.8, -43.8, -25.7, -23.6], [-36.8, -24.8, -25.7, -23.6], [0, 10.6, -20.4, -18], [10.8, 15.6, -17.6, -15.8],
      [15.2, 24.6, -20.4, -18], [24.8, 27, -17.4, -15.8], [-2.2, 10, -25.7, -23.3], [15.2, 29.6, -25.4, -23]),
    turned(5, 11, [0.224, 0.975], [39.4, -9.4]), turned(2.2, 5, [0.224, 0.975], [34.4, -10]),
    { ...stack(5.4, 5.4, 2.6, [30.2, -19.8], '#98a2a7'), round: 1 }, pane(2.6, 1.4, [-16.6, -20.8, -11.6, -20.8, 40.2, 8.8, 38.6, 3], '#2b3036'), pane(2.4, 1.8, [-34, -16.2, -11.6, -16.4, 2.6, -15.6, 6, -15.6, 19, -16.6], '#2b3036'),
  ] }],
  // The sports hall: flat, panels on nearly all of it, a white room for its machines round a corner.
  [998, 2818, { flat: 1, felt: BLUE, tops: [
    ...cells([-32, -12, 16, 23.3], [5, 19.5, 16, 23.3], [-32, -24.8, 9.5, 14.4], [-24.4, -10, 4.7, 14.4], [-9.6, -0.4, 4.7, 14.4], [-0.4, 19.5, 7.1, 14.4], [-31.6, -24.8, -11.4, 3.4], [-24.4, -10, -11.4, 3.4], [8.7, 19.5, -11.4, 3.4],
      [-30.2, -24.8, -19.8, -12.6], [-24.4, -10, -19.8, -12.6], [-9.6, 4.6, -19.8, -12.6], [5, 19.5, -19.8, -12.6]),
    stack(2.6, 11, 2.4, [6.6, -2.5], SNOW), stack(7, 3, 2.4, [1.6, -7.4], '#8b9296'), stack(1, 1, 0.9, [-1.8, 22.6, -8.6, 18.8, -0.2, 16.2, -25.4, 5.6, -6.6, -0.6, 2.6, 1.8, -3.8, -9.2], WHITE), pane(12.4, 24, [27.8, 1], '#7e878a'),
  ] }],
  // The three black offices: two white rooms for machines on each.
  [1995, 2822, { flat: 1, felt: INK, tops: [stack(11.7, 7, 2.5, [-26.5, -4.5, 22.7, -4.5], SNOW)] }],
  [2002, 2853, { flat: 1, felt: INK, tops: [stack(13.5, 7.3, 2.5, [-32.5, -0.8, 28, -0.8], SNOW)] }],
  [2018, 2882, { flat: 1, felt: INK, tops: [stack(11.6, 7.5, 2.5, [-26.7, 7, 23.2, 7], SNOW)] }],
  // The two blocks round gardens by Mölndalsvägen: panels in two rows on the long wings, white vents by the stairs, a plant for cooling sunk into the eastern slope.
  [1903, 2694, { tops: [
    ...cells([-38.8, -34.3, 0.7, 5.3], [-27, -16, 0.7, 5.3], [-8, 3, 0.7, 5.3], [10.7, 21.7, 0.7, 5.3], [-38.8, -30, -5.3, -0.6], [-28.5, -11.4, -5.3, -0.6], [-10, 5.2, -5.3, -0.6], [6.5, 21.3, -5.3, -0.6], [22.7, 30.5, -5.3, -0.6], [31, 36.6, -5.3, -2.8]),
    vents(-31, 5.2, -29, 5.2, -29, 3.4, -26, 0.9, -12.5, 5.2, -10.5, 5.2, 6, 5.2, 8.2, 5.2, 8.2, 3.2, 24.8, 5.2, 26.7, 5.2, 32.2, 0.9),
  ] }],
  [1954, 2690, { tops: [
    ...cells([-24.2, -18.8, 0.7, 5], [-18.2, -8.4, 0.7, 5], [-7.5, 2.5, 0.7, 5], [5.2, 10.5, 0.7, 5], [11.4, 22.6, 0.7, 5], [-24.2, -21.4, -6, -1.4], [5.2, 10.5, -6, -1.4], [11.2, 22.6, -6, -1.4]),
    pane(14.6, 5.8, [-7.7, -3.5], '#33383c'), vents(-12.8, -2.1, -11.4, -2.1, -9.3, -2.1, -8.1, -2.1, -5.7, -2.1, -4.3, -2.1, -12.8, -4.6, -11.4, -4.6, -9.3, -4.6, -8.1, -4.6, -5.7, -4.6, -4.3, -4.6, 3.8, 3.6, 3.8, 1.6, -20.2, -1.4),
  ] }],
  [1937, 2660, { tops: [...cells([-8.4, -0.5, 1.4, 5.5], [1, 9, 1.4, 5.5], [-8.6, -4, -4.7, -0.6], [5, 9, -4.7, -0.6]), vents(-1.3, -3, -1.3, -5.2, 1, -5.2)] }],
  [1916, 2644, { tops: [pane(5, 3.6, [-10, 3.2, 8.7, 3.2], '#5d666c'), vents(-11.2, 5, -8.9, 5, 7.7, 5, 9.9, 5, 10, 2.6)] }],
  [1936, 2716, { tops: [pane(4.6, 3.2, [0.2, -4], '#5d666c'), vents(-1.8, -3.4, -1.8, -5, 0.6, -5)] }],
  [1920, 2680, { tops: [pane(4.7, 4.7, [0.3, 3.2], '#6f7f8b'), vents(-0.7, 5, 1.3, 5, 1.4, 2.8)] }],
  // The southern one: flat, its eastern part a floor higher, with a brown strip along the street and panels askew to the frame of the outline.
  [1937, 2766, { flat: 1, felt: BLUE, tops: [...cells([-17, -2.4, 10.8, 14.9], [14.2, 19.3, 10.8, 14.9], [-26.8, -20.7, -8.5, 6.5]), stack(2.4, 4, 2.6, [8.7, 12.6], SNOW), vents(-1.2, 13, 1.3, 13, -20.9, 10.8, -19.3, 10.8, 22.7, 7.6, 22.8, -8.2)] }],
  [1961, 2758, { flat: 1, felt: BLUE, tops: [
    turned(14, 4.2, ASKEW, [-12.8, -3.6]), turned(7.8, 4.8, ASKEW, [4.2, -6.4]), turned(4.4, 8, ASKEW, [-25.1, 3]), { ...pane(35, 1.5, [-9, -7.3], '#7d5a42'), way: ASKEW }, vents(-20.3, 2.6, -22.5, 1.2, -4, -5.4, -1.7, -5.8, 22.5, 2.3, 23, 0),
  ] }],
  ...[[1920, 2660], [1921, 2709], [1941, 2758], [1953, 2767]].map(([x, z]) => [x, z, { look: 'krokGardenShed', felt: PLANTED }]), // the sheds in the gardens
  // The works by the river: blue-grey roofs, a light of glass over the ridge of each hall, white machines for the air.
  [2013.5, 2460, { bare: 1, felt: '#7f8788', tops: [...ridgeLight(35, -0.3), vents(-17.2, 5, -9.9, -5, -6, -5), stack(1.4, 2.4, 2, [-11.9, 6.3], WHITE)] }],
  [2019.3, 2486, { bare: 1, felt: '#7a8285', tops: [...ridgeLight(25, 0.2), vents(-0.4, 7.6), stack(2.4, 1.6, 1.6, [-5, 11.4], WHITE), stack(1.6, 1.4, 0.8, [-9.8, -9.3], '#4c5357')] }],
  [1988.8, 2474.7, { flat: 1, felt: '#66706f', tops: [stack(1.6, 2.6, 1.8, [-16.9, 2.5], WHITE), stack(4, 2.4, 2.2, [12.8, 0.6], WHITE), vents(-15.6, -1.1, -7.2, -5.7, 20.2, -1.3)].map((o) => ({ ...o, way: [-0.93, 0.37] })) }], // square to its walls, not to the frame of its stepped outline
  [2005.4, 2441.3, { flat: 1, felt: BLUE, tops: [vents(-27.5, 0.3, -26.6, -4)] }],
  [2019.7, 2426.7, { flat: 1, felt: GREY, tops: [stack(2.6, 1.6, 1.8, [-0.2, -3.4], WHITE)] }],
  [1989.3, 2432.9, { flat: 1, felt: '#5a5d5e' }], [2006.6, 2508.4, { flat: 1, felt: '#7d7a77' }],
  [2029.7, 2506.7, { flat: 1, felt: '#66706f', tops: [stack(15, 2.6, 0.6, [0.5, 1.6], SNOW)] }],
  [2040, 2471.8, { flat: 1, felt: '#7f8788', tops: [stack(9.6, 3.2, 1.6, [12.8, 0], SNOW), stack(2.8, 1.4, 1.4, [-25.4, 0], WHITE)] }],
  // The bent block: vents by the stairs, none of the roof windows that a house gets by lot.
  [1778, 2640, { tops: [stack(1.4, 1.4, 1.5, [13.6, -1.7, 7.6, 0.4], PALE), stack(0.9, 0.9, 1.2, [7.5, -1.8, -12.3, -2.3, -14.4, -2.1, -18.8, -1.3], PALE)] }],
  [1811, 2664, { tops: [vents(8.8, 3.5, -6.5, 3.1), stack(0.6, 0.6, 0.8, [13.3, 0.3, -14, 0.9], GREY)] }],
  [1781, 2676, { tops: [vents(12.5, -4.1, 2, -4.3, -9.9, -2.9), stack(0.6, 0.6, 0.8, [-5, -4.8], GREY)] }],
  [1795, 2652, { flat: 1, tops: [vents(1.2, 0.8, 1.2, -0.8)] }],
  // The angled house: ten small dormers to the street, none to the garden.
  [1777, 3057, { felt: '#c98e70', tops: [box(1.6, 2.6, '#9a5048', [-32.5, -7.8, -29.1, -3.6, -25.1, 1.4, -21.3, 6, -17.5, 10.6, -9.4, 14.1, -3.1, 14.1, 2.9, 14.1, 9.2, 14.1, 16.3, 14.1])] }],
  // Round the yard at (2116,3144). The northern house: brown to the streets with broad pointed dormers, orange-red to the yard, a pale strip of roof lights along the ridge.
  [2116.8, 3070.8, { felt: '#b4705c', tops: [
    { kind: 'tiles', col: BROWN, at: [18.5, -22.1, -24.7, -22.1, -15.7, -13.2, 14.1, -13.2] }, { kind: 'tiles', col: BROWN, at: [24.9, 21.6, 24.5, -22.1, 14.1, -22.1, 14.1, -9.6, 15, 12.4] },
    gable(2.8, 3.6, '#a8553f', [8.4, -18.5, 3.7, -18.5, -1.9, -18.5, -6.9, -18.5, -11.7, -18.5, -16.5, -18.5, 21, 13.7, 20.4, 0.6, 20, -9.3], '#7d4a3d'), gable(1.8, 3.6, '#a8553f', [20.7, 6.4, 20.3, -4.1], '#7d4a3d'),
    pane(15.4, 1.8, [-7.3, -11.6], SNOW), pane(16, 1.8, [13.6, 4.2], SNOW),
  ] }],
  [2110.3, 3095.2, { felt: '#c0705a', tops: [stack(1.2, 1.2, 1.2, [-9, 0, 9, 0])] }],
  // The eastern one: pale green dormers and a copper edge to the street, machines for cooling sunk into the slope to the yard.
  [2146.3, 3119.6, { tops: [
    gable(1.5, 2.2, PALE, [18.8, -7.6, 14, -7.6, 9.2, -7.6, 4.4, -7.6, -0.4, -7.6, -6.2, -7.6, -11, -7.6, -15.8, -7.6, -20.6, -7.6], '#8fb3a4'), gable(1.9, 3.4, PALE, [24.6, -7, -25.9, -7], '#8fb3a4'),
    pane(0.9, 1.3, [6.9, -7.2, 2.1, -7.2, -3.2, -7.2, -8.6, -7.2, -13.3, -7.2, -18.1, -7.2]), pane(56, 0.7, [0.1, -9.2], '#8fb3a4'), stack(2.4, 2.2, 1.3, [23.9, 4.7, 20.3, 4.7, 15.8, 4.6, 12.2, 4.6], WHITE),
  ] }],
  // Buråsskolan: grey sheet, pale green chimneys along the ridge.
  [1582, 2566, { look: 'krokRoofSchool', felt: GREY, tops: [
    stack(1.7, 1.7, 1.6, [-40.2, 6, -28.8, 1.6, -21.4, -1, -18.6, -2.3, -7.4, -6.5, 16.2, -6.3, 27.5, -2.1, 38.8, 2.3], PALE), stack(0.7, 0.7, 1.1, [30, 0.2, 31.8, 1.1, 41.2, 4.4], PALE),
    pane(6.3, 1.6, [3.8, -3.6], '#8fb3a4'), // copper at the bend
  ] }],
  [1569, 2509, { look: 'krokRoofSchoolWing', felt: GREY, tops: [stack(1.5, 1.5, 1.6, [-11.1, 0, 0.4, 0, 10.4, 0], PALE), stack(0.7, 0.7, 1, [-6.3, 0.2], PALE)] }],
  [1557, 2626, { look: 'krokRoofSchoolWing', felt: GREY, tops: [stack(1.5, 1.5, 1.6, [-5.8, 0, 8.6, 0], PALE), stack(0.7, 0.7, 1, [1.3, 1.2], PALE)] }],
  [989, 2598, { felt: BLUE }],
  // Sheds for bicycles and refuse at Emilsborg, under plants that were yellow-brown in the spring of the photo.
  ...[[1091, 2941], [1091, 2951], [1093, 2946], [1104, 2954], [1105, 2949], [1108, 2945], [1097, 2924], [1096, 2916], [1096, 2907], [1061, 2862], [1056, 2864], [1060, 2855]].map(([x, z]) => [x, z, { felt: PLANTED }]),
  // Two new houses by the park: hipped roofs of pale sheet, solar cells to the south and on both sides of the long wing.
  [1005, 2497, { hipped: 1, felt: FROST, tops: [
    ...cells([-10, 9, -4.8, -1.2], [13, 16.6, -4.8, -1.2], [-16.3, 5.3, -10.9, -7.6], [11.6, 18.7, -10.9, -9.3], [15.6, 17.7, -9.2, -7.8], [-26.2, -13, -2.2, 1]),
    stack(0.5, 0.5, 0.6, [-13, -5.4, -10, -5.4, -7, -5.4, -4, -5.4, -1, -5.4, 2, -5.4, 5, -5.4, 11, -5.4, 17, -5.4], GREY),
  ] }],
  [967, 2486, { hipped: 1, felt: FROST, tops: [...cells([-8, -3.7, -3.9, -0.5], [-3.4, 1.3, -3.9, -0.5], [2.7, 7.2, -3.9, -0.5]), stack(0.5, 0.5, 0.6, [-6.6, 1.5, -4.2, 1.5, -1, 1.5, 2, 1.5, 4.5, 1.5, 6.8, 1.5], GREY)] }],
  // The pool hall of the villa beside them, newer than the survey: white felt, a light of pale glass.
  [917.2, 2500.1, { flat: 1, tops: [pane(7.6, 4.2, [1.6, 0.9], '#a9cfd0')] }],
  // Brown tiles to the street, solar cells from end to end to the court.
  [1549, 2763, { tops: [
    ...cells([-28.2, -14.4, -5.5, -0.8], [-13.8, -0.4, -5.5, -0.8], [0.2, 13.8, -5.5, -0.8], [14.4, 28, -5.5, -0.8]), stack(0.8, 1, 1.2, [-17.6, 0.2, -3.1, 0.4, -2, 0.2, 18, 0.2], WHITE), stack(0.7, 0.7, 0.8, [-20, 4.1, -8.3, 4.1, 7.9, 4.1, 19.6, 4.1], WHITE),
  ] }],
  [1479, 2795, { tops: [
    ...cells([-24.8, -11.9, -5.4, -0.7], [-11.3, 0, -5.4, -0.7], [0.6, 11.9, -5.4, -0.7], [12.5, 24.8, -5.4, -0.7]), stack(1, 1.4, 1.2, [-20.7, 0, 21, 0], WHITE), stack(1, 1.4, 1.2, [-18.4, 0, 18.7, 0], '#c79a8e'),
    stack(0.8, 0.8, 1.1, [-17, 0.4, -3.8, 0.4, -2.6, 0.4, 6.6, 0, 17.4, 0.4], WHITE), stack(0.7, 0.7, 0.8, [-16.8, 4.2, 1.3, 4.2, 17, 4.2], WHITE),
  ] }],
  // The three with dormers at Kullegatan: broad red ones, narrow ones under the tiles of the roof, narrow pale blue ones.
  [1329, 2729, { look: 'krokRoofDormers', tops: [
    box(1.7, 3, RED, [-14.5, 3.4, -10.4, 3.4, 10.7, 3.4, 14.7, 3.4]), box(3.4, 3, RED, [-2, 3.4, 2.5, 3.4]), box(6, 3.2, RED, [-16.7, -3.9, -8.3, -3.9, 8.6, -3.9, 16.7, -3.9]), box(1.9, 3.2, RED, [-3.2, -3.9, 3.5, -3.9]),
    stack(0.9, 1.3, 1.2, [-12.3, 0.8, 0, 0.8, 12.2, 0.8], WORN), pane(1.1, 1.4, [-18.5, 2.6, -7.8, 2.6, 6.7, 2.6, 17.3, 2.6]),
  ] }],
  [1369, 2758, { look: 'krokRoofDormers', tops: [
    gable(2.4, 3.4, '#a8663f', [-19.4, -3.3, -11.4, -3.3, -5, -3.3, 3.3, -3.3, 10.1, -3.3, 17.6, -3.3, -11.1, 3.3, -4.5, 3.3, 3.7, 3.3, 10.5, 3.3], '#b98a70'), stack(1.3, 1.3, 1.5, [-18.6, 0, -7.4, 0, 5.5, 0, 17.4, 0], WORN),
    pane(1, 1.2, [-9.7, -2, -2.6, -2, 1.2, -2, 8.4, -2, 15.9, -2]),
  ] }],
  [1400, 2738, { look: 'krokRoofDormers', tops: [
    box(1.7, 3.2, HAZE, [-21.6, -14.4, -15.8, -14.4, -9.8, -14.4, -4.8, -14.4, 1.7, -14.4, 8, -14.4, -27, -21.4, -23.5, -21.4, -17.3, -21.4, -8.8, -21.4, -3.5, -21.4, 2.8, -21.4, 26.2, -17]),
    box(1.8, 3, HAZE, [29.7, 14.4, 29.7, 6, 29.7, -0.6, 29.7, -9, 22.6, 20.2, 22.6, 15.5, 22.6, 12, 22.6, 4.5, 22.6, 0.9, 22.6, -6.4]), stack(3, 1.7, 1.2, [13, -16.6], '#c3cfd6'),
    stack(0.9, 0.9, 1.2, [-19.5, -17.6, -13, -17.6, -7.2, -17.8, -0.6, -17.8, 5.8, -17.8, 26.4, 18, 26.2, 10, 25.9, 3, 26.4, -4.4], WHITE),
  ] }],
  // Fridkullagatan's bent rows: a broad flat top under white sheet on most of the houses, where the lift or the attic comes up.
  ...[[1202, 2660], [1219, 2682], [1237, 2704]].map(([x, z]) => [x, z, { tops: [box(8.3, 4.8, SNOW, [3.9, 2.8]), stack(1.1, 1.1, 1.4, [-1.2, 0.3], LIFT), stack(0.7, 0.7, 1, [-8.4, 0.2, 7, -1.3, 12.6, 0.4], WHITE)] }]),
  [1154, 2702, { tops: [
    box(8.2, 4.6, SNOW, [27.3, 11.4]), box(7.2, 4.6, '#bfa79d', [54.6, 2.6]), box(7.1, 4.6, SNOW, [-54.1, -13.8]),
    stack(1.1, 1.1, 1.4, [-21, 27.4, -7.9, 23, 3.7, 19.3, 19.2, 16.2, 44.9, 8.6, -57, -9.2, -57, -23.8], LIFT), stack(0.7, 0.7, 1, [52.4, 6.6, 55.2, 6.3, 58.6, 5.4], WHITE),
  ] }],
  // The house in four steps at Fridkullagatan, from the north: gables between the parts, broad dormers under cream-coloured sheet, chimneys.
  [1719, 3036.5, { look: 'krokRoofSteps', felt: '#b08873', bare: 1, tops: [stack(1.1, 1.1, 1.3, [-0.7, 1.4], WHITE), stack(0.9, 0.9, 1.3, [0.6, 1.4], WORN)] }],
  [1719, 3045.3, { look: 'krokRoofSteps', felt: '#b89380', bare: 1, tops: [box(3.4, 3.6, CREAM, [-5.7, 3.7, -5.7, 0, -4.6, -3.7, 5, 1.1, 5, -3.2]), stack(1, 1, 1.3, [-1.6, 3.6, -0.4, 3.8, 0, -2.2], WORN)] }],
  [1716.3, 3054.6, { look: 'krokRoofSteps', felt: '#b08f7d', bare: 1, tops: [box(3.6, 3.4, CREAM, [-4.4, -0.5]), stack(1, 1, 1.3, [0, 2.4, 0, -2.2], WORN)] }],
  [1712.4, 3074.1, { look: 'krokRoofSteps', felt: '#c59479', bare: 1, tops: [box(3.4, 3.4, CREAM, [12.7, 3]), stack(0.9, 1, 1.3, [-14.1, 0.1, -8.1, -0.4, -3.1, -0.3, -5.4, 2.1, 3.1, 1.4, 7.7, -0.4, 12.6, -0.2], WORN)] }],
  // Hipped roofs by the school: to the wood in the north one broad red dormer, a small one on each hip; on the western of the two strips of glass under the ridge.
  [1599, 3037, { look: 'krokRoofFourStacks', tops: [box(3.2, 3.4, BRIGHT, [-0.2, 2.8]), box(1.5, 1.6, BRIGHT, [-14, 0.8, 14, 0.8]), stack(0.7, 0.7, 0.9, [-4.4, 2, 4, 2], WORN)] }],
  [1561, 3017, { look: 'krokRoofFourStacks', tops: [
    box(3.2, 3.4, BRIGHT, [0, 2.8]), box(1.5, 1.6, BRIGHT, [-14.2, 0.8, 14.2, 0.8]), pane(6.2, 0.8, [-7.2, 1.3]), pane(4.4, 0.8, [8.2, 1.3]), stack(0.7, 0.7, 1, [-4, 1.6, 4.4, 1.6], WORN),
  ] }],
  [1525, 2993, { look: 'krokRoofThreeStacks', tops: [stack(1, 1, 1.8, [-8.6, 2.1]), box(1.3, 1.4, SNOW, [-13.4, 1.2])] }],
  [1804, 2986, { tops: [stack(0.9, 0.9, 1.2, [-1.3, 10, 12.2, -1.8, 10.7, -5.8])] }],
  [1479, 2969, { look: 'krokRoofSixStacks' }],
  [1321, 2974, { look: 'krokRoofThreeWings' }],
  [1425, 3001, { tops: [stack(1.2, 1, 1.3, [-16.5, 1.6, -9, 1.7, 4.3, 1.4, 18.5, 1.4], WHITE), stack(1.9, 1.7, 1.5, [-3.2, 0.5, 11, 0.4], GREY), stack(0.6, 0.6, 0.7, [-12.8, -3.7, 1.5, -3.9, 15.2, -4])] }],
  // Their neighbours: chimneys, no roof windows.
  [1186, 2771, { tops: [stack(1, 1.4, 1.3, [-13.9, 0.2, -7.3, -0.2, -1.1, 0, 5.3, 0.1, 11.7, 0.3])] }],
  [1217, 2774, { tops: [stack(1, 1.4, 1.3, [-12.7, 0, -5.7, 0, 0.9, 0.6, 7.2, 0])] }],
  [1865, 2844, { tops: [stack(1.2, 1.4, 1.3, [-29, 0.4, -20.2, -1.3, -13.8, -0.9, -6.3, -1.3, 1.2, -1, 7.3, 0.9, 14.1, -1.1, 21.7, -1.6, 28.6, -0.6])] }],
  [1759, 2879, { tops: [stack(1.1, 1.4, 1.3, [-10.5, -0.6, -4.3, -1.2, 2.3, -0.5, 8, -1.2, 14.8, -0.5])] }],
  [1734, 2941, { look: 'krokRoofRusken', tops: [stack(1.1, 1.2, 1.3, [-25.8, 2.4, -25.8, -1.4, -1.7, 0.3, 4.5, 0.1, 12, 0.5, 19.2, 0]), stack(2.4, 2.4, 1.6, [-15.5, 0.8]), stack(1.1, 1.2, 1.3, [-8.8, 0, 26, 0.2], WHITE)] }],
  [1787, 2940, { look: 'krokRoofRusken', tops: [stack(1.1, 1.3, 1.3, [-12.3, 1, -12.3, -2.4, -2.7, -1.2, 4.3, -1.6, 11.3, -1.4, 15.8, 0])] }],
  [1832, 2928, { look: 'krokRoofRusken', tops: [stack(1.1, 1.3, 1.3, [-11.3, 1.2, -11.5, -2.7, -1.8, -1.6, 4.5, -1.6, 12.2, -1.4, 16.2, 0])] }],
  [1878, 2915, { look: 'krokRoofRusken', tops: [stack(1.1, 1.3, 1.3, [-12, 1.2, -11.5, -2.8, -2, -1.6, 5, -1.8, 11.8, -1.4, 16, 0])] }],
  [1699, 2963, { tops: [stack(1.1, 1.2, 1.3, [-26, 0.6, -20, 1.6, -14, 0.5, -8, 1.5, -3, 0.5, 8.7, -2, 15, -0.7, 20, -1.7, 26.2, -0.7]), stack(1.1, 1.2, 1.3, [5, -0.7], WHITE)] }],
  [1843, 3110, { tops: [stack(1.1, 1.3, 1.3, [-19.5, 1.4, -2, 1.3, 6.2, 2.4, 14.8, 1.2, 22, 2.4])] }],
  [1667, 3048, { look: 'krokRoofDuskyStacks', tops: [stack(1.1, 1.3, 1.3, [-12, 0, -7.5, 0.4, 0, 0.4, 7, 0.6, 14.5, 0], WHITE)] }],
  // Broad dormers under dusty pink sheet, eight on the long part, four on the wing that bends away.
  [1383, 3010, { look: 'krokRoofWing', tops: [box(5.2, 3.8, DUST, [-2.7, -2.2, 4.1, -2.2, 15.1, -2.2, 21.3, -2.2, -16.4, 1.4, -11.6, -1.2]), box(4.4, 3.8, DUST, [-1.3, -9.4, 4.1, -9.4, 15.7, -9.4, 21.7, -9.4, -20, -5, -13.8, -8])] }],
  // A villa of its own kind: plants on the roof, a round white room, white slats over the terraces.
  [1379, 2540, { flat: 1, felt: '#7d6a40', tops: [
    { ...stack(5.4, 5.4, 0.7, [-1.2, -0.2], SNOW), round: 1 }, stack(4, 4, 0.7, [-3.4, -0.8], SNOW), pane(3.4, 7, [-7, -0.4], '#84898c'), pane(3.6, 3.4, [-10.6, 1.6], SNOW), pane(5, 2.6, [9.8, 3.9], SNOW), pane(2.2, 4.6, [5.8, -1.8], '#c9a894'),
  ] }],
  // The shops: brown felt, the northern half with a strip of grey one level down along its east side, machines for the air along the middle.
  [1280, 2874, { flat: 1, felt: '#94887a', tops: [
    pane(30.6, 7, [15.8, -5.8], '#7a8287'), stack(4, 1.5, 2, [-3.6, 0.5], '#cfc7ae'), stack(2.4, 3.6, 1.8, [-3.2, -4.6], '#9aa1a5'), stack(3.8, 1.2, 1.3, [-18, 0.5], WHITE), stack(1.8, 1.6, 1.3, [-30, -3.6, -7.2, -2.2, 11.8, -3, 27, -6.2], WHITE), vents(-13.4, 3.4, -22, -1, 21.4, 1),
  ] }],
  // Solar panels on villas, slabs, a shop and a preschool, moved back by the lean of the houses in the photo. In fields as in ../panels.js on pitched roofs, else as on the slabs above.
  [1120, 2353, { solar: '-3:2.3,0.9:3' }],
  [1346, 2351, { solar: '-6:-1,-4.8:-1.3 0.5:6,-4.6:-1.3' }],
  [1364, 2387, { solar: '-7.6:-2.6,-4.2:-0.7 -1:0.6,-4.2:-0.7 3:7.7,-4.2:-0.7' }],
  [1352, 2461, { solar: '-3.5:1.6,-2.6:-0.5' }],
  [1098, 2491, { solar: '-4.2:-0.2,0.3:4.8 -4.2:-0.2,-4.8:-0.3' }],
  [1207, 3126, { solar: '-3:0.9,-1.9:0.7' }],
  [1231, 3126, { solar: '-5.8:-2.2,-4:-0.3 3.4:6.6,-4:-0.7' }],
  [1327, 3185, { solar: '-7.6:-2.1,0.3:4 -7.6:-2.1,-4.3:-0.4' }],
  [1645, 3104, { solar: '-4.2:0,-1.7:0.4 4.8:6.8,-1.7:0.4' }],
  [1177, 2810, { solar: '-23.9:-20,-4.9:-2 -20:-13.5,-4.9:-3.5 -13:-4,-4.9:-2 -3:2.7,-4.9:-3.5 3:12.4,-4.9:-2 13:20,-4.9:-3.5 20:23.5,-4.9:-2' }],
  [1354, 2918, { look: 'krokRoofPreschool', flat: 1, felt: BLUE, tops: cells([-19.6, -10, -9, -2.2], [-9.5, -4.5, -9, -2.2], [-2.8, 8, -9, -2.2], [9.5, 15, -10, -3.5], [16, 21, -10.5, -4.5]) }],
  [1195, 3006, { tops: cells([-6.5, 0.8, -4.6, -0.6], [2.7, 7.3, -4.6, -0.6], [-5.7, -3.9, 0, 3], [-1.5, 1.6, 1, 4.4]) }],
  [1327, 3247, { tops: cells([-4.6, -1.5, -2.2, 3], [-1, 1.6, 2.8, 4.6], [2, 5, -1.3, 2.6], [-1, 3.5, -4.6, -3.2]) }],
  [1405, 2614, { tops: cells([-13, -1.6, -5.3, 1.2], [0, 11, -5.3, 1.2], [-12.3, -9.8, 2.6, 5.2]) }],
];

/** For tests/solar-panels.mjs: the houses with panels on a pitched roof. */
export const PANELS = ROOFS.flatMap(([x, z, { solar }]) => (solar ? [[x, z, solar]] : []));

/** Runs after the tables of Burås, Krokslätt, its slope and Mölndalsvägen: their walls stay, but for the preschool's. Returns how many houses it found. */
export function settle(buildings) {
  let found = 0;
  for (const b of buildings) {
    const [x, y] = b.r[0];
    if (x < 9000 || x > 21500 || y > -22500 || y < -33000) continue;
    const roof = houseAt(ROOFS, b.r[0])?.[2];
    if (!roof) continue;
    found++;
    if (roof.look) b.look = roof.look;
    if (roof.felt) b.rc = roof.felt;
    if (roof.doors) b.doors = roof.doors;
    if (roof.solar) b.solar = roof.solar;
    if (roof.attic) b.attic = 1; // the windows in the gables, which else go with the dormers by lot
    if (roof.flat) b.rs = 'flat';
    if (roof.hipped) b.rs = 'hipped';
    if (roof.flat || roof.bare) b.bare = 1;
    if (roof.tops) { b.tops = onMap(roof.tops, houseFrame(b.r[0].map((v) => v / 10))); b.panes = ''; }
  }
  return found;
}

/** From y north to z south. */
const southward = ([x, y]) => [x, -y];

/** `tops` from the frame of a house to x east and z south. */
function onMap(tops, { ax, ay, at }) {
  return tops.map(({ way: [east, north] = [0, 1], ...o }) => ({
    ...o,
    at: o.at.flatMap((u, i) => i % 2 ? [] : southward(at(u, o.at[i + 1]))),
    way: [ax * east - ay * north, ay * east + ax * north],
  }));
}
