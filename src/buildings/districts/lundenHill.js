// The top of Lunden round Ulfsparregatan: plastered rows of the 1940s, red brick of the 1960s with two white floors put on top in the 2010s,
// and four black towers of 2018. Below the hill the long blocks of flats on Danska Vägen and Sankt Pauligatan.
// Sources: docs/reference/lunden.md, "On the hill round Ulfsparregatan".
import { LAMELLA } from '../styles.js';
import { settleHouses } from './settle.js';

const WHITE = { cols: ['#e6e4dc'], every: 4 }, PALE = { cols: ['#dde5de'], every: 3 }, GREY = '#4f5458', TILES = '#cf7a4a';
const plaster = (wall, felt, more) => ({ style: LAMELLA, walls: [wall], foot: [1.2, '#8b877f'], tiles: 1, felt, ...more });
/** Brick below, two floors of white plaster on top; `brick`: metres up to where the plaster begins. */
const raised = (brick) => ({ style: LAMELLA, walls: ['#e9e5d9'], gable: '#a3a098', foot: [brick, '#7c463a', 1], roof: 'flat', felt: '#c2c8c5', cap: '#a9afad', balcony: { cols: ['#97a19e'], every: 3 } });

export const LOOKS = {
  // One front, painted as a house for every stairwell: yellow, cream, orange.
  lhRow: plaster('#e3cf8f', TILES, { hues: { cols: ['#e3cf8f', '#ead9b8', '#d6a671', '#e6d08a'], every: 13 }, plain: 1 }),
  lhYellow: plaster('#dfc476', GREY, { balcony: WHITE }), lhPeach: plaster('#e0b195', TILES, { plain: 1 }),
  lhCream: plaster('#e6d6ae', GREY, { balcony: WHITE }), lhOchre: plaster('#d8b777', GREY, { balcony: WHITE }),
  lhSlab: { style: LAMELLA, walls: ['#7c463a'], brick: 1, gable: '#9b978e', foot: [1.2, '#9b978e'], roof: 'flat', felt: '#585c5f', cap: '#8f8c85', balcony: { cols: ['#b5b2aa'], every: 4 } },
  lhRaised: raised(14.3), lhRaisedHigh: raised(17.1),
  // Pale plaster and orange tiles; at Nobelplatsen a low house of its own at the end.
  dvYellow: plaster('#e6d6a6', TILES, { balcony: PALE }), dvPale: plaster('#e3dfcf', TILES, { balcony: PALE }), dvCream: plaster('#e6dabb', TILES, { plain: 1 }),
  dvLow: { style: LAMELLA, walls: ['#d9d2bd'], plain: 1, roof: 'flat', felt: '#565b60', cap: '#8f9393' },
  lhTower: { style: LAMELLA, walls: ['#323335'], fresh: 1, felt: '#55595e', foot: [3, '#262729'], balcony: { cols: ['#e8e6e0'], every: 2 } },
};

// The middle of the box round each house (metres east and south) and its look.
const HOUSES = [
  [2824, -513, 'lhRow'], [2805, -462, 'lhRow'], [2882, -486, 'lhRow'], [2776, -383, 'lhYellow'], [2840, -449, 'lhPeach'],
  [2744, -403, 'lhCream'], [2748, -306, 'lhOchre'], [2720, -333, 'lhCream'], [2740, -602, 'lhOchre'],
  [2916, -529, 'lhSlab'], [2852, -386, 'lhRaised'], [2923, -430, 'lhRaisedHigh'],
  [2802, -365, 'lhTower'], [2785, -319, 'lhTower'], [2765, -260, 'lhTower'], [2748, -214, 'lhTower'],
  // Danska Vägen and Sankt Pauligatan
  [2317, -705, 'dvYellow'], [2260, -752, 'dvLow'], [2321, -625, 'dvPale'], [2326, -543, 'dvPale'], [2320, -514, 'dvPale'], [2308, -465, 'dvPale'],
  [2372, -590, 'dvCream'], [2388, -535, 'dvPale'],
];

/** Sets the look of the houses above. Returns how many were found. */
export const settle = (buildings) => settleHouses(buildings, HOUSES, LOOKS);
