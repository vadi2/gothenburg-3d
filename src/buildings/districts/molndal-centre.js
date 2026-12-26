// The large and the old houses in the middle of Mölndal, x 3000 to 4000 and z 5168 to 5960: the fire station and Kvarnbyskolan, the slabs above them, the mills along the rapids in Kvarnbyn, the new blocks north of
// them, and what is left of the paper mill in Forsåker. Which house has which look: pipeline/open/molndal-centre.json. What is read off photos and what is a guess: docs/reference/molndal-centre.md.
import { INDUSTRY, LAMELLA, MODERN, WOOD } from '../styles.js';

const RED = '#8f4a3a', WHITE = '#e2e0d8', FELT = '#5b5d5c', PALE = '#c9cbc8', TILE = '#a8573c', GREY_SHEET = '#8b9194';
const flat = (wall, more) => ({ style: LAMELLA, walls: [wall], roof: 'flat', cap: FELT, stack: 0, ...more });
const office = (wall, more) => ({ style: MODERN, walls: [wall], seed: 60, roof: 'flat', cap: WHITE, felt: PALE, stack: 0, ...more });
const tiled = (wall, more) => ({ style: LAMELLA, plain: 1, walls: [wall], roof: 'gabled', tiles: 1, pitch: 0.6, eaves: 0.4, ...more });
/** A works of brick with windows of many panes: `w` by `h` metres, one every `every`. `street`: the wall goes down to the ground on a slope, without a foot of concrete. */
const mill = (wall, [every, w, h, frame, bars], more) => ({ style: LAMELLA, plain: 1, street: 1, walls: [wall], brick: 1, roof: 'flat', cap: '#6b4a3e', noPlant: 1, stack: 0, art: [{ kind: 'grid', wall, brick: more?.brick ?? 1, every, w, h, frame, bars }], ...more });
const SASH = [3.1, 1.5, 2.1, '#7f9384', 2], WIDE = [4.6, 3.3, 2.1, '#5f6a68', 4], SMALL = [3.4, 1.3, 1.5, '#d9d6cc', 2]; // green sashes of the cotton mills; later ones; plain
const home = (wall, more) => ({ style: LAMELLA, fresh: 1, walls: [wall], roof: 'flat', cap: '#6f7375', felt: '#8a8d8c', stack: 0, balcony: { cols: ['#cfd2d0'], every: 3, from: 1 }, ...more });
const villa = (more) => ({ style: LAMELLA, plain: 1, hall: 2, walls: ['#e2d6b4'], roof: 'hipped', pitch: 0.95, steep: 1, sheet: '#4f565a', eaves: 0.4, dormers: { col: '#8fae9f', every: 6 }, ...more });

export const LOOKS = {
  // By the station and the police
  mcWhite: office(WHITE), mcDeck: flat(WHITE, { style: INDUSTRY, hall: 3, bands: { col: '#6d7173', from: 0.45, to: 0.85 } }),
  mcPolice: office('#7d4a3e', { brick: 1, bands: { col: '#9a9c99', from: 0.02, to: 0.2 } }),
  mcTurned: flat('#8f5443', { brick: 1, cap: WHITE, felt: PALE, balcony: { cols: [WHITE], every: 3, from: 1 } }),
  mcFire: flat('#8c8f8e', { style: MODERN, seed: 60, cap: '#7a4034', noPlant: 1 }), mcFireLow: flat('#8f4a3a', { style: INDUSTRY, brick: 1, noPlant: 1, street: 1 }), mcFireRed: tiled(RED, { brick: 1, felt: '#b4523c' }),
  mcStation: { style: MODERN, walls: ['#b9c4bd'], seed: 210, roof: 'flat', cap: '#7b8082', board: 0.8, felt: '#777c79', noPlant: 1, fields: { col: '#d98b45', at: [[0.1, 0.2], [0.62, 0.7]] } },
  mcBrickHall: mill(RED, SMALL, { hall: 1, roof: 'gabled', pitch: 0.2, sheet: GREY_SHEET, cap: undefined }),
  // Kvarnbyskolan of 1925, the brick wings beside it, the hotel and the offices by the bridge
  mcSchool: tiled(RED, { brick: 1, art: [{ kind: 'grid', wall: RED, brick: 1, every: 2.9, w: 1.5, h: 1.9, frame: '#e4e2da', bars: 2 }], pitch: 0.95, loft: 1, wings: 1, felt: '#d9825c' }),
  mcSchoolNew: flat('#84503f', { brick: 1, bands: { col: '#d8d5ca', from: 0.02, to: 0.1 } }),
  mcHotel: tiled('#e0d3ae', { pitch: 0.8, sheet: '#5e3a32', tiles: undefined, dormers: { col: '#5e3a32', every: 5 } }),
  mcOffice: office('#c49a78', { style: LAMELLA, brick: 1 }), mcOfficePink: flat('#cdb09c', { cap: WHITE, felt: PALE }),
  // Slabs across the slope, with gables of brick; and the ones in Störtfjällsgatan, each a row of gables
  mcSlab: flat(PALE, { gable: '#a5613f', ends: 0.6, cap: WHITE, felt: PALE, balcony: { cols: [WHITE], every: 2, from: 0 } }),
  mcGrey: flat('#b3b6b4', { fields: { col: '#9a4b3c', at: [[0.12, 0.24], [0.5, 0.62], [0.86, 0.96]] }, balcony: { cols: [WHITE], every: 3, from: 1 } }),
  mcGables: { style: LAMELLA, walls: ['#96513f'], brick: 1, roof: 'gabled', pitch: 0.45, eaves: 0.3, felt: '#5c5f60', tip: WHITE, stack: 0, balcony: { cols: [WHITE], every: 2, from: 0 } },
  mcPink: { style: LAMELLA, walls: ['#a8685a'], brick: 1, roof: 'gabled', pitch: 0.35, sheet: GREY_SHEET, stack: 0, balcony: { cols: [WHITE], every: 3, from: 1 } },
  mcHill: home(WHITE, { plain: 1 }),
  // The new blocks of Kvarnbyn, 2015 to 2020
  mcTower: { style: LAMELLA, fresh: 1, walls: ['#dcdcd6'], plain: 1, roof: 'flat', cap: '#7a6a5c', felt: '#8a8d8c', stack: 0, fields: { col: '#c3c4bf', at: [[0.2, 0.32], [0.55, 0.7]] } },
  mcTowerWhite: home(WHITE), mcLong: home('#d3c7ac', { gable: '#d3c7ac', sheet: '#a9adac', roof: 'gabled', pitch: 0.12, wells: { col: '#5f7f72', every: 6 } }),
  mcBrick: home('#6b4238', { brick: 1, roof: 'gabled', pitch: 0.5, sheet: GREY_SHEET, tip: '#7d8284' }), mcSaw: home('#a5a8a6', { roof: 'gabled', pitch: 0.5, sheet: '#b9bdbc', tip: '#c9cbc8' }), mcNew: home('#c9c4b8'),
  // The mills on both sides of the rapids
  mcMill: mill('#94513f', SASH, {  tower: { ring: [3724.4, -5592.0, 3730.0, -5608.1, 3738.9, -5604.8, 3733.3, -5588.7], h: 23, wall: '#94513f', brick: 1, cap: '#6b4a3e' } }),
  mcFlour: mill('#97573f', SASH, { roof: 'gabled', pitch: 0.7, tiles: 1, felt: '#7a5444' }), mcFlourLow: mill('#8a4d3c', SMALL, { hall: 1, art: [{ kind: 'grid', wall: '#8a4d3c', brick: 1, every: 5, w: 1.3, h: 1.4, frame: '#d9d6cc', bars: 2, only: [0, 1], min: 12 }], roof: 'gabled', pitch: 0.5, tiles: 1, felt: '#7a5444' }),
  mcMillF: mill('#8f4d3b', WIDE), mcWash: { style: LAMELLA, plain: 1, walls: ['#d9c79c'], roof: 'gabled', pitch: 0.22, sheet: '#8d918f', stack: 0 },
  mcMuseum: { style: LAMELLA, plain: 1, walls: ['#dccfae'], roof: 'gabled', pitch: 0.2, sheet: '#7d8180', stack: 0, wings: 1 },
  // The small houses round them: boards in light colours, a few rendered
  mcOld: { style: WOOD, walls: ['#e4e2da', '#e0d9be', '#d9c684', '#9fb4c2', '#b6bbb6', '#dcdad0', '#d6cdb0'], roof: 'gabled', pitch: 0.75 }, mcOldPlaster: tiled('#dfd8c6', { villa: 1, tiles: undefined, stack: 1 }),
  mcManor: { style: WOOD, walls: ['#e4e2da'], roof: 'gabled', pitch: 0.75, tiles: 1, felt: '#b87455' }, mcWhiteHouse: tiled(WHITE, { tiles: undefined, sheet: '#54585a' }), mcRedRoof: tiled('#e0dccf', { felt: '#cf7d5c' }), mcLowRed: tiled('#d9d3c2', { roof: 'hipped', pitch: 0.4, felt: '#a86a55' }),
  // Forsåker: the mill of 1896, the factory of the thirties, the stone barn and the villas of the owners
  mcPaper: mill('#8c4b3b', [5.2, 2.1, 3.9, '#4c5250', 3], { hall: 2 }), mcChrome: mill('#a39a8c', [5.4, 4.2, 2.1, '#4c5250', 5], { brick: 0, art: [{ kind: 'grid', wall: '#a39a8c', every: 5.4, w: 4.2, h: 2.3, frame: '#4c5250', bars: 5, panel: '#c2a468' }] }), mcRest: mill('#8c5a48', WIDE), mcRestPale: mill('#cfcabd', SMALL, { brick: 0 }), mcBrickU: tiled('#a55f4c', { brick: 1, roof: 'hipped', felt: '#c76a4c' }),
  mcBarn: { style: LAMELLA, plain: 1, walls: ['#77736b'], roof: 'gabled', pitch: 0.4, sheet: '#4c4f50', stack: 0 },
  mcKorndal: villa(), mcKorndalNorth: villa({ tower: { ground: 1, ring: [3336.2, -5736.2, 3331.8, -5735, 3330.6, -5730.6, 3335, -5729.4], h: 13.5, hall: 3, wall: '#e2d6b4', cap: '#5b7a6c', plain: 1, tent: { rise: 7, sheet: '#4f565a' } } }), // the stair tower stands in the corner between them
  mcTibell: { style: WOOD, walls: ['#d9d3c0'], roof: 'gabled', pitch: 0.8, tiles: 1, felt: '#c25f45' },
};

export const settle = () => 0; // each brings the name of its look with it
