// The top of Lunden round Ulfsparregatan: plastered rows of the 1940s, red brick of the 1960s with two pale floors put on top in the 2010s,
// and four black and white towers of 2018. Below the hill the long blocks of flats on Danska Vägen and Sankt Pauligatan.
// Sources: docs/reference/lunden.md, "On the hill round Ulfsparregatan".
import { LAMELLA } from '../styles.js';
import { settleHouses } from './settle.js';

const GREY = '#4f5458', TILES = '#cf7a4a', EAST = [0.94, -0.33], WEST = [-0.94, 0.33], NORTH = [0.33, 0.94]; // as the houses on Ulfsparregatan stand
const bent = (wall, felt, more) => ({ style: LAMELLA, walls: [wall], foot: [1.2, '#8b877f'], tiles: 1, felt, ...more });
const plaster = (wall, felt, more) => bent(wall, felt, { roof: 'gabled', ...more });
/** One front in several colours, a new one about every 11 m, as if every stairwell were a house of its own. */
const row = (cols) => plaster(cols[0], TILES, { hues: { cols, every: 10.7 }, plain: 1 });
/** Balconies on the long walls only: the ends are 11 to 16 m. */
const balconies = (col, every) => ({ balcony: { cols: [col], every, min: 17 } });
/** Brick below, two floors of pale plaster on top; `brick`: metres up to where the plaster begins. */
const raised = (brick) => ({ style: LAMELLA, walls: ['#e9e5d9'], gable: '#a3a098', foot: [brick, '#7c463a', 1], roof: 'flat', felt: '#c2c8c5', cap: '#a9afad', ...balconies('#97a19e', 3) });

export const LOOKS = {
  lhRow: row(['#e6d08a', '#eae0ca', '#e3cf8f', '#ead9b8', '#d6a671']), lhRowPale: row(['#eae0ca', '#ead9b8', '#d6a671', '#ead9b8', '#d6a671']),
  // Pink gables, the long sides pale and orange at one end.
  lhPeach: plaster('#e0b195', TILES, { hues: { cols: ['#ead9b8', '#ead9b8', '#dcab7a', '#e0b195'], every: 13 }, plain: 1 }),
  lhYellow: plaster('#dfc476', GREY, { foot: [3, '#d8d4c8'], plain: 1 }),
  lhCream: plaster('#e6d6ae', GREY, { plain: 1 }), lhOchre: plaster('#d8b777', GREY, { plain: 1 }),
  lhSlab: { style: LAMELLA, walls: ['#7c463a'], brick: 1, gable: '#9b978e', foot: [1.2, '#9b978e'], roof: 'flat', felt: '#585c5f', cap: '#8f8c85', ...balconies('#b5b2aa', 4) },
  lhRaised: raised(14.3), lhRaisedHigh: raised(17.1),
  // Black along the street and behind, white gables with white balconies.
  lhTower: {
    style: LAMELLA, walls: ['#dfddd6'], clad: { col: '#323335', faces: [{ to: EAST }, { to: WEST }] }, fresh: 1, roof: 'gabled', ridge: NORTH, felt: '#55595e',
    foot: [3, '#262729'], balcony: { cols: ['#e8e6e0'], every: 2, to: NORTH, min: 6 },
  },
  // Pale plaster and orange tiles; at Nobelplatsen a low house of its own at the end.
  dvYellow: bent('#e6d6a6', TILES, balconies('#dde5de', 3)), dvBent: bent('#e3dfcf', TILES, balconies('#dde5de', 3)), dvPale: plaster('#e3dfcf', TILES, balconies('#dde5de', 3)),
  dvCream: bent('#e6dabb', TILES, { plain: 1 }), dvLow: { style: LAMELLA, walls: ['#d9d2bd'], roof: 'flat', felt: '#565b60', cap: '#8f9393' },
};

// The middle of the box round each house (metres east and south) and its look.
const HOUSES = [
  [2824, -513, 'lhRow'], [2805, -462, 'lhRowPale'], [2882, -486, 'lhRow'], [2776, -383, 'lhYellow'], [2840, -449, 'lhPeach'],
  [2744, -403, 'lhCream'], [2748, -306, 'lhOchre'], [2720, -333, 'lhCream'], [2740, -602, 'lhOchre'],
  [2916, -529, 'lhSlab'], [2852, -386, 'lhRaised'], [2923, -430, 'lhRaisedHigh'],
  [2802, -365, 'lhTower'], [2785, -319, 'lhTower'], [2765, -260, 'lhTower'], [2748, -214, 'lhTower'],
  // Danska Vägen and Sankt Pauligatan
  [2317, -705, 'dvYellow'], [2260, -752, 'dvLow'], [2321, -625, 'dvBent'], [2326, -543, 'dvPale'], [2320, -514, 'dvPale'], [2308, -465, 'dvPale'],
  [2372, -590, 'dvCream'], [2388, -535, 'dvPale'],
];

/** Sets the look of the houses above. Returns how many were found. */
export const settle = (buildings) => settleHouses(buildings, HOUSES, LOOKS);
