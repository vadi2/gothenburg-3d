// Houses of Änggården and Guldheden that stand by themselves: the villas by Slottsskogsvallen, club houses, garages, kiosks, a round tower. Shape and colour of every roof are
// read off the city's aerial photo of 2025. The walls hardly show from above: where no comment says otherwise, their material and colour are a guess. See docs/reference/anggarden.md.
import { LAMELLA, MODERN, WOOD } from '../styles.js';
import { keepDecks, settleHouses } from './settle.js';

const VILLA = { style: WOOD, roof: 'gabled' }, CROSS = { ...VILLA, wings: 1 }, HIPPED = { ...VILLA, roof: 'hipped' };
const SHED = { style: LAMELLA, roof: 'flat', board: 0.25, plain: 1, sober: 2 };
const PALE = '#dedacd', YELLOW = '#d9c896', GREY = '#a9aeb0', RED = '#8c4a3e', WHITE = '#e4e3de', PLASTER = '#d5cfc2';
const tiled = (shape, wall, felt, more) => ({ ...shape, walls: [wall], felt, ...more });
const metal = (shape, wall, sheet, more) => ({ ...shape, walls: [wall], sheet, ...more });
const flat = (wall, deck, cap = '#5b6064', more) => ({ ...SHED, walls: [wall], deck: [deck], cap, ...more });

export const LOOKS = {
  // Villas under tiles, brown to orange, or dark roofing; two are under red sheet.
  gsDark: tiled(CROSS, PALE, '#565b5f'),
  gsDarkHipped: tiled({ ...HIPPED, wings: 1 }, WHITE, '#5d6166'),
  gsDarkGabled: tiled(VILLA, PALE, '#3f4a54'),
  gsAllotmentHall: tiled(VILLA, PALE, '#3f4a54', { solar: { to: [0.54, -0.84] } }), // solar panels all over its southern side
  gsGrey: tiled(CROSS, WHITE, '#74797b'),
  gsOrange: tiled(CROSS, PALE, '#c98f68'),
  gsOrangeGabled: tiled(VILLA, YELLOW, '#c08860'),
  gsBrick: tiled(CROSS, WHITE, '#b37a66'),
  gsBrickGabled: tiled(VILLA, YELLOW, '#b57c69'),
  gsBrown: tiled(CROSS, YELLOW, '#94796c'),
  gsBrownGabled: tiled(VILLA, RED, '#8a7363'),
  gsRedSheet: metal(VILLA, PALE, '#8a4841'),
  // Slottsskogen: a pale green roof with a gable to each side, a kiosk under red sheet.
  gsPaleCopper: metal({ ...CROSS, cross: 1 }, YELLOW, '#a9c3ad'),
  gsKiosk: metal(HIPPED, PALE, '#c0636a'),
  // Azalea café, sports huts: grey sheet.
  gsSheet: metal(HIPPED, PALE, '#606d74'),
  gsSheetCross: metal(CROSS, GREY, '#5d666b'),
  gsSheetGabled: metal(VILLA, GREY, '#666e74'),
  gsCopperHipped: metal({ ...HIPPED, style: MODERN, seed: 80 }, '#c9d2ce', '#9cc5b3'),
  // The halls: white edges round low roofs.
  gsHall: metal({ style: LAMELLA, roof: 'gabled', pitch: 0.12, plain: 1, sober: 2 }, '#d9dad6', '#606c72'),
  gsHallFlat: flat('#a9aeb0', '#868c91', '#dfe2e2'),
  gsLong: tiled({ style: LAMELLA, roof: 'hipped', bend: 1, tiles: 1, pitch: 0.4, plain: 1 }, '#d9b99a', '#8f8575'), // 342,3079: the wall shows, a pale orange
  // Garages, stores and transformers: roofs with moss, of pale or dark felt, white; the white ones on Frölundaborgs allé have red walls (2025).
  gsMoss: flat(PLASTER, '#6d6148', '#d9d8d2'),
  gsMossDark: flat('#8f897d', '#5f5a4b', '#6b6353'),
  gsFelt: flat(PLASTER, '#565b5f', '#cfd1cf'),
  gsFeltPale: flat(PLASTER, '#555c5f', '#a9aeb0'),
  gsBlue: flat(PLASTER, '#a9b9bf', '#c5cccd'),
  gsWhite: flat(WHITE, '#e2e4e2', '#e2e4e2'),
  gsWhiteRed: flat('#b5615a', '#e6e7e5', '#e6e7e5'),
  // Mossebergsskolan: long low wings round a yard, each under a lopsided roof of dark sheet.
  gsSchool: metal({ style: LAMELLA, roof: 'hipped', wings: 1, pitch: 0.22, brick: 1, plain: 1, sober: 2 }, '#b9a27c', '#59615f'),
  // The round tower of homes, white with rows of small windows, and round its western half a lower shell in pale blue-grey sheet and glass (2021, 2025).
  gsRound: flat('#e2e4e4', '#474c50', '#e2e4e4', { board: 0.6, sober: 0 }),
  gsShell: { style: MODERN, walls: ['#a3b1b8'], seed: 80, roof: 'flat', deck: ['#7d888f'], cap: '#dfe2e2', board: 0.4 },
};
// Their doors stand on the real ground in front of them, also on a slope or across a hollow.
for (const look of Object.values(LOOKS)) if (look.style === LAMELLA || look.style === MODERN) look.grounded = 2;

const HOUSES = [
  [-1572, 3580, 'gsDark'], [-1525, 3682, 'gsOrange'], [-1553, 3595, 'gsBrick'], [-1565, 3533, 'gsGrey'], [-1502, 3031, 'gsBrick'], [-1569, 3555, 'gsDark'], [-1544, 3617, 'gsRedSheet'], [-1569, 3676, 'gsGrey'],
  [-1401, 3493, 'gsDark'], [-1491, 2399, 'gsOrangeGabled'], [-1429, 3489, 'gsOrange'], [-1416, 3474, 'gsOrange'], [-1577, 3606, 'gsBrown'], [-1529, 3533, 'gsBrickGabled'], [-1540, 3557, 'gsBrickGabled'],
  [-1580, 3630, 'gsOrangeGabled'], [-1531, 3580, 'gsRedSheet'], [-1388, 3676, 'gsDarkGabled'], [-743, 3172, 'gsOrangeGabled'], [-1438, 3641, 'gsDarkGabled'], [-1498, 3049, 'gsBrownGabled'],
  [143, 3328, 'gsBrickGabled'], [70, 3303, 'gsDarkHipped'], [101, 3316, 'gsBrown'], [-1352, 1541, 'gsBrownGabled'], [-1568, 3716, 'gsOrange'], [-1181, 3415, 'gsBrownGabled'], [-1577, 2150, 'gsBrickGabled'],
  [-4, 2248, 'gsOrangeGabled'], [509, 2840, 'gsOrange'], [-1781, 2535, 'gsOrange'], [-229, 2289, 'gsAllotmentHall'],
  [-1638, 1847, 'gsPaleCopper'], [-1453, 2213, 'gsKiosk'], [-1847, 2549, 'gsSheet'], [-1915, 2011, 'gsSheet'], [-1436, 3904, 'gsSheet'], [-1888, 3432, 'gsSheetCross'], [-1886, 3412, 'gsSheetGabled'], [-1571, 3139, 'gsCopperHipped'],
  [-1403, 3966, 'gsSheetCross'], [-1729, 3424, 'gsHall'], [-1820, 2023, 'gsHallFlat'], [342, 3079, 'gsLong'],
  [612, 2841, 'gsMoss'], [683, 3114, 'gsMoss'], [697, 3023, 'gsMoss'], [176, 1812, 'gsMoss'], [624, 2986, 'gsMoss'], [582, 2865, 'gsMossDark'], [-1840, 2486, 'gsMossDark'], [-123, 2548, 'gsMossDark'],
  [3, 2320, 'gsFelt'], [-1909, 2720, 'gsFelt'], [-1422, 4007, 'gsFelt'], [-410, 2666, 'gsFelt'], [125, 2287, 'gsFeltPale'], [-306, 2948, 'gsFeltPale'], [128, 2136, 'gsFeltPale'], [-1723, 1942, 'gsFeltPale'],
  [-902, 2041, 'gsFeltPale'], [359, 3188, 'gsBlue'], [-661, 2427, 'gsBlue'], [233, 3230, 'gsWhite'], [-1719, 3491, 'gsWhiteRed'], [-1715, 3506, 'gsWhiteRed'],
  [324, 2803, 'gsSchool'], [-19, 2312, 'gsRound'], [-26, 2312, 'gsShell'],
];

export function settle(buildings) {
  const n = settleHouses(buildings, HOUSES, LOOKS);
  keepDecks(buildings, LOOKS);
  return n;
}
