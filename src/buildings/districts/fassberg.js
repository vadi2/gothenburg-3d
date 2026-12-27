// Fässbergs by in Mölndal with its farms, the car dealers on Jolengatan and the works on Alfagatan, x 0 to 1000, z 6000 to 6760 (T63). Beyond the height grid of the city.
// pipeline/fassberg.py gives every house its look by its place. West of x 620 the city's aerial photo of 2021 shows the roofs; what the walls are made of is a guess, but for the red barns of the village: docs/reference/fassberg.md.
// The villas and the farmhouses are of the kinds in eklanda.js.
import { hash01 } from '../../core/geo.js';
import { INDUSTRY, MODERN, PLAIN } from '../styles.js';
import { WAYS, turned } from './eklanda.js';
import { boxMiddle } from './settle.js';

const RED = ['#8b3f30', '#8e3b30', '#7f3a2e'], WHITE = '#dfe0dc', CLOTH = '#e8ebe9';
const barn = (more) => ({ style: PLAIN, plain: 1, brick: 0, stack: 0, noPlant: 1, roof: 'gabled', pitch: 0.7, tiles: 1, eaves: 0.4, dug: 0.5, corners: '#dcd8cc', ...more });
const works = (style, wall, felt, more) => ({ style, walls: [wall], brick: 0, roof: 'flat', felt, dug: 0.5, ...more });
const hall = (wall, felt, more) => works(INDUSTRY, wall, felt, { hall: 1, ...more });
// Three roofs of glass side by side over the middle of the garden centre: along the hall and across it, from its corner in the north-west, m
const GLASS = [4, 13, 22].map((across) => ({ skin: 'glass', walls: 0.5, rise: 1.6,
  at: [[6, 0], [66, 0], [66, 8.4], [6, 8.4]].flatMap(([a, b]) => [754.3 + 0.327 * a + 0.945 * (across + b), 6474 + 0.945 * a - 0.327 * (across + b)]).map((v) => Math.round(v * 10) / 10) }));

export const LOOKS = {
  ...Object.fromEntries(RED.flatMap((wall, i) => Array.from({ length: WAYS }, (_, way) => [`faBarn${i}-${way}`, barn({ walls: [wall], gates: turned(way) })]))),
  faShed: barn({ walls: RED, pitch: 0.5, eaves: 0.25, corners: undefined }),
  faDark: works(MODERN, '#5c6469', undefined, { cap: '#3f4649' }), // show rooms of the car dealers
  faGrey: hall('#a4acb0', '#8f9498'), faWhite: hall(WHITE, '#cbcece', { cap: WHITE }), faBlue: hall('#8a969d', '#8898a0'), faLow: works(MODERN, '#8a8f8f', '#7d8589'),
  faBrick: works(MODERN, '#8a5a48', '#6f7678', { brick: 1 }), faOffice: works(MODERN, '#b9b3a6', '#8d9497', { cap: WHITE }),
  faGarden: hall('#c3c8c8', '#9aa0a2', { noPlant: 1, works: GLASS }),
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
