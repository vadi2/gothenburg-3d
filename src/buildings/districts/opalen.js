// Kvarteret Opalen between Skånegatan and Sten Sturegatan, 1963 and 1964: the hotel, raised by five floors of glass in 2007, and four slabs in red-brown brick with bands of windows. Fronts are read off
// a photo from Burgårdsplatsen in the city museum's programme for post-war houses and an air photo of about 2020, roofs off the aerial photo of 2025: docs/reference/heden.md. The southern slab was raised
// after that air photo; no picture shows its new floors finished, so their bands are a guess after the scaffolded house.
import { LAMELLA, MODERN } from '../styles.js';
import { settlePostwar } from '../postwar.js';

const SE = [0.6, -0.8], NW = [-0.6, 0.8], SW = [-0.8, -0.6], NE = [0.8, 0.6];
const BRICK = '#94705f', BLUE = '#5b7386', COPPER = '#8fbfa8';
const slab = (more) => ({ style: LAMELLA, walls: [BRICK], brick: 1, blind: 1, gable: BRICK, seed: 90, roof: 'flat', plain: 1, noPlant: 1, stack: 0, shut: 1, cap: COPPER, board: 0.5, ...more });
// Homes: balconies in two stacks on the south-eastern side and on the ends towards Sten Sturegatan, blue bands between the windows.
const homes = (more) => {
  const o = { kind: 'banded', panel: BLUE, fh: 2.88, ...more };
  return [
    { ...o, to: SE, min: 18, fields: [[0.4, 3.6], [4, 7.4, 1], [7.8, 14.4], [14.8, 17.5, 1], [17.9, 20.6]], fins: [0.2, 3.8, 7.6, 14.6, 17.7] },
    { ...o, to: NW, min: 18, fields: [[0.3, 21.2]], door: 3 },
    { ...o, to: SW, min: 12, fields: [[0.3, 4.6], [4.9, 7.4, 1]], fins: [4.75, 7.6] },
    { ...o, to: NE, min: 8, fields: [[0.3, 9.3]] }];
};
// The offices at Engelbrektsgatan: bands of brick instead of blue, blinds on the end.
const offices = [
  { kind: 'banded', to: NW, min: 18, fh: 2.88, fields: [[0.4, 20.2]] }, { kind: 'banded', to: SE, min: 18, fh: 2.88, fields: [[0.4, 20.2]] },
  { kind: 'banded', to: SW, min: 12, fh: 2.88, fields: [[0.3, 7.4]], awning: '#2f5fae' }, { kind: 'doorway', to: NW, min: 18, hex: '#8d9294', stone: '#d6d5d0', w: 2, h: 2.3, m: 1.6 }];
const PANELS = { kind: 'panelled', hex: '#e4e2dc', joint: '#a9a9a4', split: 32.3, floors: 11, upper: 5, glass: '#4f6472', grey: '#8f9396' };

export const LOOKS = {
  opHotel: { style: MODERN, walls: ['#e4e2dc'], seed: 220, roof: 'flat', shut: 1, cap: '#c9ced0', board: 0.4, art: [{ ...PANELS, to: NW, near: [1049, -621.4], closed: 0.42 }, { ...PANELS, skip: NW }] },
  opPodium: { style: LAMELLA, walls: ['#7d5547'], brick: 1, roof: 'flat', cap: '#d3d4d0', board: 0.5, hall: 1 },
  // The annex below the tower, with a copper-green roof and a pale terrace with frames over its seats: the city's aerial photo of 2025.
  opAnnex: { style: LAMELLA, walls: ['#7d5547'], brick: 1, roof: 'flat', cap: '#d3d4d0', board: 0.5, hall: 1, works: [
    { at: [1090.5, 656, 1101, 656.4, 1101.2, 685, 1091.5, 686], skin: 'copperPale', walls: 0.5 }, { at: [1084.3, 656.4, 1089.8, 656.8, 1090.6, 685.2, 1077.2, 668.6], skin: 'cream', walls: 0.3 },
    { at: [1085.2, 663.8, 1089, 663.8, 1089, 668, 1085.2, 668], skin: 'steel', walls: 2.6 }, { at: [1086, 671.5, 1089.4, 671.5, 1089.4, 676, 1086, 676], skin: 'steel', walls: 2.6 }] },
  opSlab: slab({ set: [2.6, 2.4, '#8b9a96'], art: homes() }),
  opRaised: slab({ cap: '#4a5057', art: homes({ from: 19.5, upper: '#4d6477' }) }),
  opOffice: slab({ set: [2.6, 1.6, '#8b9a96'], art: offices }),
  // The low part behind the offices with a terrace on its roof: the map gives it the height of the slab.
  opTerrace: { style: LAMELLA, walls: ['#7d5547'], brick: 1, roof: 'flat', cap: '#d3d4d0', board: 0.6, hall: 1, noPlant: 1 },
};

/** [x east, y north, look, height in metres, 2 to use it even so] */
const HOUSES = [
  [1073, -640, 'opHotel', 50.2, 2], [1072, -660, 'opAnnex', 5, 2], [1040, -694, 'opSlab', 22.7, 2], [1075, -722, 'opSlab', 22.7, 2], [1093, -766, 'opRaised', 36.8, 2],
  [1027, -664, 'opTerrace', 4.1, 2], [1010, -667, 'opOffice', 22.8, 2],
  [1062, -706, 'opPodium', 4.1, 2], [1042, -676, 'opPodium', 3.4, 2],
];

export function settle(buildings) { return settlePostwar(buildings, HOUSES); }
