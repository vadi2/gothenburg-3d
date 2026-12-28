// Åby in Mölndal, x 1000 to 2000 and z 5730 to 6740: Stallbacken, the flats and terraces of 2012 to 2019 round Åby allé, the villas of Kakelösagatan and the terraces beside them, Pedagogen Park, and the offices and halls south of them.
// Which house has which look stands with the houses, in pipeline/far/aby-houses.json. What is from photos and what is a guess: docs/reference/aby.md.
import { INDUSTRY, LAMELLA, PLAIN, WOOD } from '../styles.js';

const EDGE = '#3f4143', WHITE = '#dedcd4', BLACK = '#2f3133', RED_BRICK = '#7e5a49', GREY_BRICK = '#a19a90';
const flat = (walls, more) => ({ style: LAMELLA, walls, roof: 'flat', cap: EDGE, stack: 0, noPlant: 1, plain: 1, ...more });
/** Panels of coloured concrete with a course of brick at every floor, over a ground floor of brick; black railings. */
const point = (wall, brick) => flat([wall], { fresh: 1, cap: WHITE, foot: [3.1, brick, 1], bands: { col: brick, from: 0, to: 0.08, over: 1 }, balcony: { cols: [BLACK], every: 3, from: 0, min: 9 } });
const villa = (walls, more) => ({ style: LAMELLA, villa: 1, plain: 1, walls, brick: 1, roof: 'gabled', pitch: 0.45, eaves: 0.55, ...more });
const boards = (walls, more) => ({ style: WOOD, plain: 1, walls, roof: 'flat', cap: WHITE, stack: 0, noPlant: 1, ...more });
const office = (walls, more) => flat(walls, { fresh: 1, tight: 1, ...more });

export const LOOKS = {
  // The point blocks of Stallbacken
  abyGreen: point('#7f8d7f', GREY_BRICK),
  abyOrange: point('#a8623a', RED_BRICK),
  abySand: point('#b5a277', '#8b7862'),
  abyPale: point('#cfccc4', RED_BRICK),
  abyGrey: point('#8f8f8c', GREY_BRICK),
  // The first houses by the park, in light brick
  abyBrick: flat(['#c2b494'], { brick: 1, fresh: 1, balcony: { cols: ['#c9cbca'], every: 3, from: 0, min: 12 } }),
  // The long house along Åbyvägen, three neutral colours
  abyLong: flat(['#d3cfc4'], { fresh: 1, hues: { cols: ['#d3cfc4', '#a9a59b', '#8a8780'], every: 17 }, foot: [3.1, GREY_BRICK, 1], balcony: { cols: [BLACK], every: 3, from: 0, min: 12 } }),
  // Its terraces: upright boards of larch, or black, under a flat roof
  abyBoards: boards(['#b39a75', '#a78c68']),
  abyBlack: boards(['#3b3b3a']),
  abyNursery: boards(['#8c3f34'], { cap: EDGE }),
  // Lammevallsgatan and Kakelösagatan
  abyRow: villa(['#8a5b4b', '#a88c66'], { pitch: 0.5, tip: '#5a4334', stack: 0 }),
  abyLow: villa(['#8a5b4b', '#b9a27c', '#dcd8cc']),
  abySteep: villa(['#b59a6c', '#8a5b4b', '#dfdbcf'], { pitch: 0.8 }),
  abyHut: { style: PLAIN, walls: ['#5a4334', '#7a3a30', '#cfcac0'], roof: 'flat', cap: EDGE },
  // Pedagogen Park: what is left of the teachers' college of the seventies, and the new blocks
  abyCollege: flat(['#7a5648'], { brick: 1, tight: 1, board: 0.6 }),
  abyYellow: flat(['#bfa263'], { brick: 1, fresh: 1, balcony: { cols: [BLACK], every: 3, from: 0, min: 12 } }),
  abySlate: flat(['#6b6f70'], { fresh: 1, cap: '#6e5743', set: [3, 1.6, '#6e5743'], foot: [3.1, '#4b4f51'], balcony: { cols: ['#8b7a66'], every: 3, from: 0, min: 12 } }),
  abyLight: flat(['#d9d5ca'], { fresh: 1, balcony: { cols: ['#8a8c8c'], every: 3, from: 0, min: 12 } }),
  abyTimber: { style: WOOD, plain: 1, walls: ['#33443a'], hues: { cols: ['#33443a', '#b9603c', '#7a2d28', '#a89a96', '#33443a', '#b9603c'], every: 9 }, roof: 'gabled', pitch: 1, eaves: 0.15, sheet: '#4d5558', stack: 0, dormers: { col: '#3c4a4c', every: 9 } },
  abyChapel: villa(['#8a5b4b'], { villa: 0, pitch: 0.6, stack: 0 }),
  // The long low house by the yard of gravel south of Stallbacken: dark red boards, a dark red-brown roof
  abyStable: { style: WOOD, plain: 1, walls: ['#6b2f27'], roof: 'gabled', pitch: 0.4, eaves: 0.4, stack: 0 },
  // Offices and halls
  abyBrown: office(['#6b4c3f'], { brick: 1 }),
  abyOffice: office(['#b9bab6', '#8f9698', '#d3d1c9']),
  abyDark: office(['#36393b'], { cap: '#2a2c2e' }),
  abyHotel: office(['#c9c5ba']),
  abyHall: { style: INDUSTRY, hall: 1, walls: ['#a9adad', '#c6c5bf', '#87929a'], roof: 'flat', cap: '#7b8082' },
  abyBrewery: { style: INDUSTRY, hall: 1, walls: ['#c9cac7'], roof: 'flat', cap: '#7b8082' },
  abyHallDark: { style: INDUSTRY, hall: 1, walls: ['#34373a'], roof: 'flat', cap: '#2a2c2e' },
};

/** The houses name their looks themselves. */
export const settle = () => 0;
