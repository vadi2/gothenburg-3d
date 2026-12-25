// Three houses on Södra Vårvindsgatan in Kyrkbyn, two white ones with shops and a long one in beige sheet, drawn window by window.
// What a photo of 2016 and the aerial photos show, and what is assumed: docs/reference/krokangsparken-varvindsgatan.md.
import { LAMELLA } from '../styles.js';
import { settleHouses } from './settle.js';

const WHITE = '#dfe1de', JOINT = '#b4b8b6', FRAME = '#eceeeb', DOOR = '#3b4043', PLINTH = [0.45, '#a08f86'];
const BEIGE = '#cfc7ac', RIB = '#b3ab91';
const PANEL = 0.32, SHEET = 0.45; // m, height of the white panels and width of the ribs of the sheet
const window = (u, w, from, to, win = Math.max(1, Math.round(w))) => ({ win, u, w, y: [from, to] });

/** Joints of level panels up a wall `L` wide with the eaves at `h`; with `pitch` on up the gable. */
function joints(L, h, pitch = 0) {
  const out = [];
  for (let y = 0.6; y < h + pitch * L / 2 - 0.4; y += PANEL) { const x = y > h ? (y - h) / pitch + 0.3 : 0; if (L > 2 * x) out.push({ board: JOINT, raised: 1, u: x, w: L - 2 * x, y: [y, y + 0.025] }); }
  return out;
}
const ribs = (L, h) => Array.from({ length: Math.floor(L / SHEET) }, (_, i) => ({ board: RIB, raised: 1, u: (i + 0.5) * SHEET, w: 0.05, y: [0.45, h - 0.1] }));
const house = (homes, { frame = FRAME, ...more } = {}) => ({ style: LAMELLA, blind: 1, walls: [WHITE], gable: WHITE, roof: 'gabled', pitch: 0.45, pasted: 1, sheet: '#565d61', foot: PLINTH, trim: 1, plain: 1, sober: 1, terrace: { white: frame, homes }, ...more });
const upper = (...at) => at.map((u) => window(u, 1.2, 3.75, 5.1));

export const LOOKS = {
  // White level panels, three chimneys, shops along the street and round the corner.
  varvindShops: house([
    { line: [-3808.6, -8.9, -3816.4, 2.9], parts: [...joints(14.1, 6.5), window(0.4, 1.5, 0.5, 2.7), { door: DOOR, u: 2.4, w: 0.95 }, window(3.8, 5.2, 0.5, 2.7, 4), { door: DOOR, u: 9.5, w: 0.95 }, window(10.9, 2.5, 0.5, 2.7), ...upper(1.5, 4.9, 7.8, 11.2)] },
    { line: [-3817.6, -14.8, -3808.6, -8.9], parts: [...joints(10.8, 6.5, 0.45), window(7.6, 2.7, 0.5, 2.8), window(4.6, 1.5, 6.6, 7.9)] },
    { line: [-3825.3, -3, -3817.6, -14.8], parts: [...joints(14.1, 6.5), ...upper(1.4, 4.4, 8.2, 11.4), window(9.8, 1.3, 0.9, 2.2)] },
    { line: [-3816.4, 2.9, -3825.3, -3], parts: [...joints(10.7, 6.5, 0.45), ...upper(2, 7.4), window(2, 1.3, 0.9, 2.2)] },
  ], { stack: 0, chimneys: [{ at: [0.17, 0.46, 0.75], size: [0.35, 0.35], up: 0.9, col: '#43403e' }] }),
  varvindBack: { style: LAMELLA, plain: 1, shut: 1, walls: [WHITE], roof: 'flat', cap: '#8d9290', board: 0.3, deck: ['#8b8c80'], noPlant: 1 },
  varvindCorner: house([
    { line: [-3821.6, 13, -3826.5, 21.7], parts: [...joints(10, 6.9), window(0.5, 2.4, 0.5, 2.7), { door: DOOR, u: 3.4, w: 0.95 }, window(4.8, 4.5, 0.5, 2.7, 3), ...upper(1.2, 4.4, 7.6)] },
    { line: [-3830.8, 7.8, -3821.6, 13], parts: [...joints(10.6, 6.9, 0.45), window(7.4, 2.4, 0.5, 2.7)] },
    { line: [-3835.7, 16.5, -3830.8, 7.8], parts: [...joints(10, 6.9), ...upper(1.4, 4.4, 7.4), window(1.4, 1.2, 0.9, 2.2)] },
    { line: [-3826.5, 21.7, -3835.7, 16.5], parts: [...joints(10.6, 6.9, 0.45), ...upper(2, 7.4)] },
  ], { ridge: [-0.49, 0.87], stack: 0, sheet: '#6d757a' }),
  // Ribbed sheet, dark frames, a low roof of brown felt.
  varvindSheet: house([
    { line: [-3788.4, -35.9, -3804.3, -18.8], parts: [...ribs(23.3, 6.8), window(1.2, 1.2, 3.6, 5.3), window(3.4, 0.8, 4.5, 5.3), window(3.4, 1.2, 1, 2.6), ...[6.4, 9.6, 13.2, 16.4, 20].flatMap((u) => [window(u, 1.2, 3.6, 5.3), window(u, 1.2, 0.9, 2.5)]), { door: DOOR, u: 11.4, w: 1 }] },
    { line: [-3812.3, -26.4, -3796.3, -43.1], parts: [...ribs(23.1, 6.8), ...[1.6, 6, 10.4, 14.8, 19.4].flatMap((u) => [window(u, 1.6, 3.7, 5.1), window(u, 1.6, 0.9, 2.3)])] },
    { line: [-3804.3, -18.8, -3812.3, -26.4], parts: [...ribs(11, 6.8), window(3, 1.2, 3.6, 5.1), window(7, 1.2, 3.6, 5.1)] },
  ], { walls: [BEIGE], gable: BEIGE, pitch: 0.28, sheet: '#8d7765', stack: 0, frame: '#453a35' }),
};

const HOUSES = [[-3817, 6, 'varvindShops'], [-3824.7, 6.4, 'varvindBack', 29, 1], [-3828.7, -14.7, 'varvindCorner'], [-3800.4, 31, 'varvindSheet']];
export const settle = (buildings) => settleHouses(buildings, HOUSES, LOOKS);
