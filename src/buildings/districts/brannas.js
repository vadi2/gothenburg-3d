// South of the paper mill in Mölndal, x 3000 to 4000 and z 5960 to 6750: the works by the railway, the terraces along Kronogårdsgatan and Flintegatan, and the villas of Brännås.
// Which house has which look: pipeline/open/brannas.json and kondorsgatan.json. What is read off photos and what is a guess: docs/reference/brannas.md.
import { INDUSTRY, LAMELLA, MODERN, WOOD } from '../styles.js';

const WHITE = '#e2e0d8', WOODEN = '#c9b184', OCHRE = '#bf9048', GREY_SHEET = '#b4b8b7';
const works = (wall, more) => ({ style: LAMELLA, plain: 1, walls: [wall], roof: 'flat', cap: '#55575a', stack: 0, ...more });
const tiled = (walls, more) => ({ style: LAMELLA, villa: 1, plain: 1, walls, roof: 'gabled', tiles: 1, pitch: 0.75, eaves: 0.45, ...more });
/** What a home in a row has on two floors: its door and kitchen on the side of `door`, [east, north], the living room towards the garden behind. `wide` metres each. */
const homes = (door, wide, { leaf, board, trim = '#dedcd4', deep = 0 }) => ({ unit: wide, white: trim, fronts: [
  { to: door, parts: [{ board, u: 0.35, w: 2.1, y: [2.35, 2.75] }, { door: leaf, u: 0.7, w: 1, glass: 1 }, { win: 1, u: 1.85, w: 0.45, y: [0.5, 2.1] }, { win: 2, u: 3.2, w: 1.7, y: [0.95, 2.15] }, { win: 1, u: 0.8, w: 1, y: [3.65, 4.85] }, { win: 2, u: 3.2, w: 1.7, y: [3.65, 4.85] }] },
  { to: door.map((v) => -v), parts: [{ win: 3, u: 0.7, w: 2.8, y: [0.3, 2.2] }, { win: 1, u: 4.1, w: 1, y: [0.95, 2.15] }, { win: 2, u: 0.7, w: 1.8, y: [3.65, 4.85] }, { win: 2, u: 3.4, w: 1.7, y: [3.65, 4.85] }, ...(deep ? [{ balcony: board, u: 0.4, w: 2.6, y: 2.75, deep }] : [])] }] });
const row = (door, wall, wide, own, more) => ({ style: LAMELLA, walls: [wall], plain: 1, blind: 1, gable: wall, street: 1, roof: 'gabled', pitch: 0.24, eaves: 0.35, sheet: GREY_SHEET, stack: 0, terrace: homes(door, wide, own), ...more });
const NE = [0.83, 0.56], NW = [-0.56, 0.83], BROWN = { leaf: '#6b4a35', board: '#8a6a45' }, GREEN = { leaf: '#4f6b5a', board: '#efece2' };
/** The terraces north of the street: low white blocks with a flat roof, each a step lower than the last. */
const low = (door) => row(door, '#d6d6cf', 6.6, { leaf: '#5a6a74', board: '#8b9296' }, { roof: 'flat', sheet: undefined, cap: '#c3c6c4', noPlant: 1 });

export const LOOKS = {
  // By the railway and the road
  brStore: works('#a9c0cb', { blind: 1, gable: '#a9c0cb', art: [{ kind: 'rowgates', to: [0.97, 0.2], min: 30, every: 14, h: 4, cols: ['#8f9da5'], post: '#a9c0cb', board: '#a9c0cb' }] }),
  brDepot: works('#b98f4e', { style: INDUSTRY, blind: 1, gable: '#b98f4e', art: [{ kind: 'rowgates', to: [-0.12, 0.99], min: 15, every: 5.2, h: 3.4, cols: ['#e3e4e0', '#b9bfc1'], post: '#cfcfc8', board: '#cfcfc8' }] }),
  brRedWorks: works('#8f3a35', { cap: WHITE, hall: 1, bands: { col: '#dcdad4', from: 0.8, to: 1, ground: 1 } }),
  brOffice: { style: MODERN, walls: ['#b7b3a8'], seed: 60, roof: 'flat', cap: '#8d908f', stack: 0 },
  brWorks: works('#b9b4a6', { style: INDUSTRY }), brWorksBrick: works('#8a5b4b', { style: INDUSTRY, brick: 1 }),
  brHall: { style: LAMELLA, plain: 1, walls: ['#b9b4a6'], roof: 'gabled', pitch: 0.16, sheet: '#8d918f', stack: 0, hall: 1 },
  // Kronogårdsgatan, 1973: wood in yellow, two rows in ochre and two in white; and the low blocks on the meadow
  brLong: row(NE, WOODEN, 6.3, BROWN), brOchre: row(NW, OCHRE, 6.3, BROWN), brWhite: row(NW.map((v) => -v), '#dcd9cf', 6.3, GREEN),
  brLowOut: low([0.79, 0.61]), brLowIn: low([-0.79, -0.61]), brLowUp: low([-0.6, 0.8]), brLowDown: low([0.6, -0.8]),
  // Flintegatan, the sixties: fronts that stand out and in by turns, 4 m, under red tiles. The two short ends of a front stay blank
  brStep: row(NW, '#d9cba6', 5.9, BROWN, { sheet: undefined, tiles: 1, pitch: 0.3 }),
  // Three floors on the slope below Brännåsvägen
  brBeige: { style: LAMELLA, walls: ['#d3c6a5'], roof: 'gabled', pitch: 0.3, eaves: 0.5, stack: 0, balcony: { cols: ['#8a6a4e'], every: 3, from: 1 } },
  // Brännås: villas of the forties, light walls and red tiles
  brYellow: tiled(['#dcc886', '#e0d2a0', '#d5b974']), brHome: tiled(['#e4e1d8', '#e4e1d8', '#dfd3ae', '#d9c684', '#d8d4c8']), brHomeWood: { style: WOOD, walls: ['#e4e2da', '#dfd6b8', '#d9c684', '#c7cdc9'], roof: 'gabled', tiles: 1, pitch: 0.75 },
};

export const settle = () => 0; // each brings the name of its look with it
