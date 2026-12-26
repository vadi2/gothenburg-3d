// Åby in Mölndal, x 2000 to 3000 and south of z 6000: the fan of row houses and linked houses of the 1960s by the race track, the yellow blocks that wind along the park, the two schools in it, the houses round Prytzgatan, the track's halls and the flats by Åby allé.
// Outlines, floors, doors and which house has which look: pipeline/mapped/aby-east.json and aby-south.json. What was read off the inventory of 1999 and what is a guess: docs/reference/aby-east.md. Front gardens of the rows: src/yards/far/aby-rows.js.
import { INDUSTRY, LAMELLA, MODERN, PLAIN, WOOD } from '../styles.js';

/** The way a wall faces, [east, north], from degrees from east over north; with `far` a point so many metres out that way. */
const way = (deg, far = 1, x = 0, y = 0) => [x + far * Math.cos((deg * Math.PI) / 180), y + far * Math.sin((deg * Math.PI) / 180)];
const RED = '#85513f', WHITE = '#e2e0d8', FELT = '#4b4c4d';
const chimneys = (every) => ({ every, rows: [[0.5, 1], [-0.7, 2]], size: [0.45, 0.8], high: 1.2 });
const flat = (style, walls, more) => ({ style, walls, roof: 'flat', cap: '#5f6366', ...more });
const render = (walls, more) => ({ style: LAMELLA, walls, roof: 'gabled', tiles: 1, pitch: 0.5, eaves: 0.4, grounded: 1, dormers: 'gables', stacks: chimneys(12), ...more });
const HERE = [2450, -6450], FAR = 20000;

/** One home of a row. `up`: the way its street side faces; the roof is felt, its ridge along the row, red brick in the ends of the row. */
const home = (up, more) => ({ style: LAMELLA, walls: [RED], brick: 1, blind: 1, gable: RED, roof: 'gabled', pasted: 1, eaves: 0.35, plain: 1, stack: 0, cap: '#4a4b4c', ridge: way(up + 90), ...more });
/** One floor of red brick to the street in the north, two of sheet to the garden: glass below, above it a brown square with one large window beside a balcony set in another colour. */
const saddle = (up, [low, set, rail]) => home(up, { falls: way(up, FAR, ...HERE), higher: 2.2, pitch: 0.3, terrace: { unit: 6.8, white: WHITE, alike: 1, fronts: [
  { to: way(up), parts: [{ door: '#6b4a36', over: 1, u: 0.7, w: 1 }, { win: 1, u: 2.6, w: 0.8, y: [1.2, 2.1] }, { win: 2, u: 4.2, w: 1.9, y: [1, 2.1] }] },
  { to: way(up + 180), parts: [{ board: low, u: 0, w: 6.8, y: [-2, 2.65] }, { board: '#4b382c', u: 0, w: 3.5, y: [2.65, 5.1], raised: 1, off: 0.05 }, { board: set, u: 3.5, w: 3.3, y: [2.65, 5.1], raised: 1 },
    { win: 3, u: 0.5, w: 3.5, y: [0.35, 2.2], off: 0.04 }, { win: 1, u: 4.8, w: 0.95, y: [0.1, 2.2], off: 0.04 }, { win: 1, u: 0.75, w: 2, y: [3.3, 4.7], off: 0.08 }, { win: 2, u: 4.1, w: 1.9, y: [2.9, 4.8], off: 0.04 }, { balcony: rail, u: 3.52, w: 3.26, y: 2.75, deep: 0.85 }] }] } });
/** One floor in boards: a door with a large window on each side of it to the street, a wall mostly of glass to the garden. */
const strap = (up, hue) => home(up, { pitch: 0.16, terrace: { unit: 9.85, white: WHITE, alike: 1, fronts: [
  { to: way(up), parts: [{ board: hue, u: 0, w: 9.85, y: [-0.2, 2.75] }, { door: '#5f4030', over: 1, u: 4.4, w: 1, off: 0.04 }, { win: 1, u: 1.2, w: 2.1, y: [0.85, 2.15], off: 0.04 }, { win: 1, u: 6.5, w: 2.1, y: [0.85, 2.15], off: 0.04 }] },
  { to: way(up + 180), parts: [{ board: hue, u: 0, w: 9.85, y: [-0.2, 2.75] }, { win: 1, u: 0.8, w: 2.2, y: [0.7, 2.15], off: 0.04 }, { win: 1, u: 3.6, w: 0.95, y: [0.1, 2.2], off: 0.04 }, { win: 5, u: 4.7, w: 4.4, y: [0.7, 2.15], off: 0.04 }] }] } });
const three = (name, make, sets) => Object.fromEntries(sets.map((set, i) => [name + 'ABC'[i], make(set)]));
const SADDLES = [['#b9a88a', '#8f7a5e', '#cfc6ae'], ['#cdc3a8', '#8b9a80', '#5d4636'], ['#a08a6b', '#d2c8b0', '#93a088']], STRAPS = ['#d6cfbc', '#8a6b4e', '#a9ae9f'];

/** Linked houses from a catalogue: a steep gable to the street, dark red brick below and boards above, in another colour on each. */
const boro = (tip) => ({ style: LAMELLA, walls: ['#7a4335'], brick: 1, roof: 'gabled', tiles: 1, pitch: 0.95, steep: 1, eaves: 0.3, plain: 1, tip, stack: 1, villa: 1 });
/** Three to four floors of yellow brick under a low hipped roof of dark tiles; balconies of corrugated sheet on both sides. */
const yellow = (more) => ({ style: LAMELLA, walls: ['#c3a565'], brick: 1, roof: 'hipped', tiles: 1, pitch: 0.36, eaves: 0.45, grounded: 1, dormers: 0, stack: 0, cap: '#3f4041', balcony: { cols: ['#e3e3de', '#e3e3de', '#8fa892', '#7f97ab'], every: 3, from: 1, both: 1 }, ...more });
const school = (more) => ({ style: LAMELLA, walls: ['#8c4f3e'], brick: 1, plain: 1, stack: 0, grounded: 1, eaves: 0.5, sheet: FELT, soffit: WHITE, cap: '#4f6b86', noPlant: 1, ...more });

const point = (wall, more) => flat(LAMELLA, [wall], { fresh: 1, stack: 0, grounded: 1, cap: '#3b3d3f', foot: [1.1, '#4a4644'], balcony: { cols: ['#8b8f90'], every: 2, from: 0 }, ...more });
const slab = (wall) => flat(LAMELLA, [wall], { fresh: 1, stack: 0, grounded: 1, plain: 1, cap: '#2f3133', deck: ['#3a3c3e'], fields: { col: '#c0994a', at: [[0.44, 0.56]], to: [1, 0] } });

export const LOOKS = {
  // The fan: Målkameran and its neighbours, Käkremmen and Måldomaren. W: the rows by Broddagatan, E: those that turn away from it.
  ...three('abyEastMalW', (set) => saddle(86, set), SADDLES), ...three('abyEastMalE', (set) => saddle(119, set), SADDLES),
  ...three('abyEastKakW', (hue) => strap(86, hue), STRAPS), ...three('abyEastKakE', (hue) => strap(119, hue), STRAPS),
  ...three('abyEastBoro', boro, ['#6b3f33', '#d8cfb8', '#5a6b58']),
  // Travtränaren: brown boards, white above, one slope of felt.
  abyEastTrav: { style: WOOD, brick: 1, walls: ['#54402f', '#5e4736'], roof: 'skillion', pitch: 0.16, falls: way(299, FAR, ...HERE), ridge: way(29), sheet: '#55575a', eaves: 0.35, stack: 0, plain: 1 },
  abyEastGarage: { style: PLAIN, walls: ['#5f4634'], roof: 'flat', cap: '#2f3031', noPlant: 1 },

  // The rows of garages by the motorway, yellow on the map.
  abyEastGarageYellow: { style: PLAIN, walls: ['#c2a35c'], roof: 'flat', cap: '#2f3031', noPlant: 1 },

  abyEastYellow: yellow(),
  // Later and other houses along the park: guesses.
  abyEastLate: yellow({ walls: ['#c9b083'], fresh: 1, balcony: { cols: [WHITE], every: 3, from: 1 } }), abyEastCentre: flat(LAMELLA, ['#b99c63'], { brick: 1, stack: 0, grounded: 1, plain: 1 }),
  abyEastCare: flat(LAMELLA, ['#a8644f'], { brick: 1, stack: 0, plain: 1, grounded: 1, fresh: 1 }), abyEastShop: flat(INDUSTRY, ['#a9adac'], { hall: 1 }),
  // The schools: red brick, blue boards over the bands of windows, roofs of felt with one slope.
  abyEastSchool: school({ roof: 'skillion', pitch: 0.14, falls: way(355, FAR, 2745, -6250) }), abyEastSchoolMain: school({ roof: 'skillion', pitch: 0.12, falls: way(355, FAR, 2780, -6320) }),
  abyEastSchoolLow: school({ roof: 'flat' }), abyEastNursery: { style: WOOD, walls: ['#d3b25a'], roof: 'gabled', pitch: 0.35, eaves: 0.4, plain: 1, stack: 0, cap: '#5a4030' },
  // South of z 6600: the gym, the nursery and the homes with care between the blocks.
  abyEastSchoolHall: school({ roof: 'flat', blind: 1 }), abyEastNurseryBrick: school({ roof: 'flat', walls: ['#b48d54'] }), abyEastCareLow: yellow({ roof: 'gabled', pitch: 0.3, balcony: undefined }),
  abyEastChapel: flat(LAMELLA, ['#c9b48e'], { brick: 1, plain: 1, stack: 0, grounded: 1 }),

  // Round Prytzgatan. Guesses, after the houses of the forties north of it.
  abyEastPair: render(['#dcd2ba', '#cfc3a4', '#d9d6cb', '#d6c49a']), abyEastPairEast: render(['#d8c9a2', '#dad5c8']),
  abyEastFlats: render(['#d9cba6', '#d5cfbf', '#cdb98d'], { pitch: 0.42, loft: 0.8, stacks: chimneys(18), balcony: [{ every: 3, from: 0, cols: [WHITE], to: way(192) }, { every: 3, from: 0, cols: [WHITE], to: way(282) }] }),
  abyEastSquare: render(['#d9cba6'], { roof: 'pyramidal', dormers: 0, stacks: undefined }), abyEastManor: { style: WOOD, walls: ['#d9c58a'], roof: 'hipped', tiles: 1, pitch: 0.6, eaves: 0.5 },

  // Åby allé, 2017 to 2019, colours from photos: point blocks with long balconies, and two slabs that step down to the north, dark and white in turn with the stairwells in ochre.
  abyEastPointOchre: point('#c0a769'), abyEastPointCream: point('#e0dccf'), abyEastPointGrey: point('#c4c7c9', { balcony: { cols: ['#3f8052'], every: 2, from: 1 } }), abyEastPointWhite: point('#dededa'), abyEastPointDark: point('#5b5e63'), abyEastPointSedum: point('#dededa', { deck: ['#85793f'] }),
  abyEastSlabDark: slab('#5b5e63'), abyEastSlabWhite: slab('#dededa'),
  // The race track and its halls, from photos: a long wall of glass to the track, a red block beside the entrance of glass, the hall in pale sheet. The hotel: features/landmarks/aby-hotel.js.
  abyEastOffice: flat(MODERN, ['#a8a59b'], { homes: 0 }), abyEastHall: flat(INDUSTRY, ['#cbcdca'], { hall: 1 }), abyEastLink: flat(MODERN, ['#8d9698'], { seed: 255, homes: 0 }),
  abyEastStand: { style: INDUSTRY, blind: 1, walls: ['#cfcfca'], gable: '#cfcfca', roof: 'flat', cap: '#a7aaa9', shop: { to: [way(111), way(125), way(97)], h: 11.5, min: 8, canopy: '#d6d6d1', portal: null, frame: '#9aa3a5' } },
  abyEastStandRed: { style: INDUSTRY, blind: 1, walls: ['#9c5440'], gable: '#9c5440', roof: 'flat', cap: '#6e3b2e' },
};

export const settle = () => 0;
