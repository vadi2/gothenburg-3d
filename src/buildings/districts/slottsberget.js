// The lanes on top of Slottsberget and the houses round them: small, close together, each in its own pale colour.
// Colours, windows and fences from two winter photos along the lane and one from below in the city's report of 2024, reference only: docs/reference/lindholmen-wooden-streets.md.
// Roofs from the city's aerial photo of 2025. The houses in no photo are white with white frames, as most of the hill is in the view from Sörhallsberget: a guess.
import { WOOD } from '../styles.js';
import { settlePostwar } from '../postwar.js';

const WHITE = '#dfe0dc', TRIM = '#e4e4df', BLACK = '#3b3f43', SLATE = '#59636b', PALE = '#8f9799', RED = '#8a5048';
const ROUGH = [8, 37, 63, 92, 118, 147, 173, 202, 236]; // the shader's for a foot of rough stones, on one floor too
const home = (wall, roof, windows, more) => ({ style: WOOD, walls: [wall], roof: 'gabled', eaves: 0.5, soffit: '#dcdcd7', sober: 1, lights: 0, seeds: ROUGH, ...roof, casements: { frame: TRIM, trim: TRIM, door: '#5f716a', leaves: 1, every: 3.1, pair: 0, h: 1.35, sill: 0.95, ...windows }, ...more });
const tiles = { tiles: 1 }, sheet = (hex, pitch) => ({ sheet: hex, ...(pitch && { pitch }) }), annex = { roof: 'lean_to', pitch: 0.16, steep: 1, hearth: 0, stack: 0 };

export const LOOKS = {
  slottWhite: home(WHITE, tiles),
  slottGreyRoof: home(WHITE, sheet('#6f7476', 0.6)),
  slottWhiteBlack: home(WHITE, sheet(BLACK, 0.4)),
  // White level boards, dark red sashes, and the big one next to it with its eaves far out.
  slottRedFrames: home('#dcdfe0', sheet(BLACK, 0.45), { frame: RED, every: 2.9 }),
  slottWideEaves: home('#e3e1d8', sheet(PALE, 0.5), { every: 2.9 }, { eaves: 0.9 }),
  slottGreyBoards: home('#c6cac9', sheet('#858f8c', 0.5), { frame: '#d8d5cc' }, { eaves: 0.7 }),
  slottGreyWhite: home('#d3d5d3', sheet(PALE, 0.4)),
  // Two greens: blue-green above, olive on what is built out towards the lane.
  slottGreen: home('#a9b9ae', tiles, { door: '#5d7a6b' }),
  slottOlive: home('#98a18d', { ...sheet(BLACK), ...annex }, { every: 2.7, w: 0.8, h: 1.1 }),
  slottPink: home('#d3c5c8', tiles, { frame: '#dcd6d3' }),
  slottSlateAnnex: home(WHITE, { ...sheet(SLATE), ...annex }, { every: 2.7, w: 0.8, h: 1.1 }),
  // One low floor with a row of three high windows of small panes towards the lane.
  slottLow: home('#e2e1db', tiles, { every: 1.55, w: 1.2, h: 1.45, sill: 0.8 }),
  slottDarkRed: home('#6b322b', sheet('#33363a', 0.08), { every: 3.4, h: 1.05, sill: 1.05 }, { steep: 1, stack: 0 }),
  // The western end of the same shed: pale boards, one window towards the lane.
  slottCreamShed: home('#d5d1c2', sheet('#33363a', 0.08), { every: 5, h: 0.9, w: 0.9, sill: 1.1, door: '#cfcbbd' }, { steep: 1, stack: 0 }),
  slottShed: home('#6b322b', sheet(BLACK, 0.15), { every: 4.2, w: 0.7, h: 0.6, sill: 1.3, door: '#4f2320' }, { steep: 1, stack: 0, eaves: 0.3 }),
  slottWhiteShed: home(WHITE, { ...sheet(BLACK), ...annex }, { every: 4.2, w: 0.7, h: 0.7, sill: 1.2 }),
};

// A point inside each house, metres east and north, and its look. The heights are the survey's.
const HOUSES = [
  // North of the lane, from the west
  [-2239, -292, 'slottWhite'], [-2245, -306, 'slottWhiteBlack'], [-2243, -316, 'slottWhiteBlack'], [-2229, -303, 'slottSlateAnnex'], [-2224, -298, 'slottWhiteShed'],
  [-2218, -291, 'slottWhiteBlack'], [-2222, -303, 'slottRedFrames'], [-2203, -303, 'slottWideEaves'], [-2198, -293, 'slottWhiteShed'], [-2185, -304, 'slottGreyBoards'],
  [-2184, -293, 'slottWhiteShed'], [-2163, -305, 'slottGreyWhite'], [-2162, -297, 'slottWhiteBlack'],
  // South of it
  [-2230, -322, 'slottWhite'], [-2223, -319, 'slottPink'], [-2206, -318, 'slottWhite'], [-2199, -318, 'slottSlateAnnex'],
  [-2188, -319, 'slottGreen'], [-2181, -319, 'slottOlive'], [-2166, -319, 'slottLow'], [-2153, -323, 'slottWhiteShed'], [-2141, -330, 'slottWhite'],
  // The next row down, and the ones by the lane to the river
  [-2208, -334, 'slottGreyRoof'], [-2199, -334, 'slottSlateAnnex'], [-2186, -334, 'slottWhite'], [-2180, -335, 'slottSlateAnnex'], [-2165, -336, 'slottWhite'], [-2172, -335, 'slottWhiteShed'],
  [-2231, -341, 'slottWhite'], [-2219, -354, 'slottDarkRed'], [-2226, -352, 'slottCreamShed'], [-2243, -364, 'slottWhite'], [-2253, -356, 'slottShed'], [-2245, -341, 'slottWhiteShed'],
];

/** Sets the look of the houses above. Returns how many were found. */
export const settle = (buildings) => settlePostwar(buildings, HOUSES);
