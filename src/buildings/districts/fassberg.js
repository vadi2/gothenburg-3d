// Fässbergs by in Mölndal with its farms, the car dealers on Jolengatan and the works on Alfagatan, x 0 to 1000, z 6000 to 6760 (T63). Beyond the height grid of the city.
// pipeline/fassberg.py gives every house its look by its place. The city's aerial photo of 2021 shows the roofs west of x 850 and south of z 6362, and all west of x 612; what the walls are made of is a guess, but for the red barns of the village: docs/reference/fassberg.md.
// The villas and the farmhouses are of the kinds in eklanda.js.
import { hash01 } from '../../core/geo.js';
import { INDUSTRY, MODERN, PLAIN } from '../styles.js';
import { WAYS, turned } from './eklanda.js';
import { boxMiddle } from './settle.js';

const RED = ['#8b3f30', '#8e3b30', '#7f3a2e'], WHITE = '#dfe0dc', CLOTH = '#e8ebe9';
const barn = (more) => ({ style: PLAIN, plain: 1, brick: 0, stack: 0, noPlant: 1, roof: 'gabled', pitch: 0.7, tiles: 1, eaves: 0.4, dug: 0.5, corners: '#dcd8cc', ...more });
const works = (style, wall, felt, more) => ({ style, walls: [wall], brick: 0, roof: 'flat', felt, dug: 0.5, ...more });
const hall = (wall, felt, more) => works(INDUSTRY, wall, felt, { hall: 1, ...more });
/** Roofs of glass over the garden centre: x, z of the corners of the house, the first two along its northern side, as in PARTS of the script. */
const GLASS = {
  shop: [761, 6433, 772.8, 6467.3, 785.2, 6463, 773, 6428.8], // one ridge along the house, glass to the west and white sheet to the east
  main: [754.5, 6473.7, 785.2, 6463, 812.1, 6539.4, 781.1, 6550.3], // seventeen low ones across it
  netted: [[749.9, 6561.2, 781.1, 6550.3, 789.9, 6575.4, 758.3, 6585.5], [781.1, 6550.3, 812.1, 6539.4, 821.3, 6564.7, 789.9, 6575.4]], // under dark nets
};

export const LOOKS = {
  ...Object.fromEntries(RED.flatMap((wall, i) => Array.from({ length: WAYS }, (_, way) => [`faBarn${i}-${way}`, barn({ walls: [wall], gates: turned(way) })]))),
  faShed: barn({ walls: RED, pitch: 0.5, eaves: 0.25, corners: undefined }),
  faDark: works(MODERN, '#5c6469', undefined, { cap: '#3f4649' }), // show rooms of the car dealers
  faGrey: hall('#a4acb0', '#8f9498'), faWhite: hall(WHITE, '#cbcece', { cap: WHITE }), faBlue: hall('#8a969d', '#8898a0'), faLow: works(MODERN, '#8a8f8f', '#7d8589'),
  faBrick: works(MODERN, '#8a5a48', '#6f7678', { brick: 1 }), faOffice: works(MODERN, '#b9b3a6', '#8d9497', { cap: WHITE }),
  faDarkHall: hall('#a9b0b2', '#6f797d', { noPlant: 1 }),
  faShop: { style: PLAIN, plain: 1, brick: 0, stack: 0, noPlant: 1, walls: ['#c9cfd0'], roof: 'gabled', pitch: 0.5, tiles: 1, eaves: 0.2, dug: 0.5, corners: '#dcdcd6' },
  faGlassShop: hall('#c3cbcb', '#b9c1c2', { noPlant: 1, works: [{ at: GLASS.shop, skin: ['white', 'glass'], rise: 3 }] }),
  faGlass: hall('#bcc8ca', '#a9b4b7', { noPlant: 1, works: [{ at: GLASS.main, skin: ['sheet', 'glass'], walls: 0.2, rise: 1.1, rows: 17 }] }),
  faNetted: hall('#8d9a98', '#4b545b', { noPlant: 1, works: GLASS.netted.map((at) => ({ at, skin: ['dark', 'glass'], walls: 0.2, rise: 0.8, rows: 8 })) }),
  faTent: { style: INDUSTRY, walls: [CLOTH], sheet: CLOTH, brick: 0, hall: 1, noPlant: 1, roof: 'gabled', pitch: 0.28, eaves: 0.05 },
};

/** Which red a barn has and which way its gate looks, the shape of its roof as read off the photo, and the felt of roofs that no photo shows. Returns how many houses it found. */
export function settle(buildings) {
  let found = 0;
  for (const b of buildings) {
    if (!/^fa[A-Z]/.test(b.look) || b.settled) continue;
    b.settled = true; found++;
    if (b.words !== undefined) b.gables = b.words;
    if (b.look === 'faBarn') { const [x, z] = boxMiddle(b.r[0]); b.look += `${Math.floor(hash01(x * 1.7 + z * 3.1) * RED.length)}-${b.front}`; }
    b.rc ??= LOOKS[b.look].felt;
  }
  return found;
}
