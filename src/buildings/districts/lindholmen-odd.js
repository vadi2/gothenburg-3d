// Lindholmen: the brick homes between the old dry dock and Slottsberget, two houses at the bend of Plejadgatan, and the low ochre house by the cutting on Kunskapsgatan.
// Colours and floors from photos described in docs/reference/lindholmen-dock-slipway.md, lindholmen-wooden-streets.md and stigbergstorget.md;
// roofs from the city's aerial photo of 2025, heights of the eaves from its base map. Which walls carry the balconies is a guess.
import { LAMELLA, LANDSHOVDING, WOOD } from '../styles.js';
import { settlePostwar } from '../postwar.js';
import { keepDecks } from './settle.js';
import { inside } from '../shapes.js';

const BRICK = '#9b917a', TILES = '#a9583f';
/** Yellow-grey brick: high houses with a gable to the river, and beside each a lower one under a bowed roof. */
const dock = (more) => ({ style: LAMELLA, brick: 1, plain: 1, walls: [BRICK], roof: 'gabled', pitch: 0.42, tiles: 1, felt: TILES, eaves: 0.25, balcony: { cols: ['#dcdbd4'], every: 3, from: 1, min: 5 }, ...more });

const RED = '#94383a';
/** Seed 202: a ground floor of plaster in the colour of `foot`, a little deeper. */
const stair = (more) => ({ style: LANDSHOVDING, walls: ['#dcd8cc'], hall: 3, seed: 202, foot: [3.35, '#b5a694', 0, 0, 1], roof: 'hipped', joined: [6, 0.7, 3], sheet: RED, dormers: 0,
  casements: { frame: '#5f8a86', trim: '#d8d5ca', door: '#4f5f5a', every: 2.7, pair: 0, w: 1.1, h: 1.75, sill: 0.75, cross: 0.68 }, ...more });

export const LOOKS = {
  dockGables: dock({ hall: 3 }),
  dockLong: dock({ hall: 2 }),
  dockBowed: dock({ hall: 2, roof: 'round', ridge: [1, 0], tiles: undefined, felt: undefined, sheet: '#96594b' }),
  dockBowedLong: dock({ hall: 2, roof: 'round', tiles: undefined, felt: undefined, sheet: '#96594b' }),
  dockStore: dock({ balcony: undefined }),
  // The oldest house there: red boards, low and wide windows of many panes with pale yellow frames.
  bendOldest: { style: WOOD, walls: ['#6d2f2a'], roof: 'half_hipped', pitch: 0.8, sheet: '#3a3d40', eaves: 0.4, casements: { frame: '#d9c891', trim: '#d9c891', door: '#5a2b26', leaves: 1, every: 3.4, w: 1.7, h: 1.1, sill: 0.95 } },
  // Up the hill in steps: two floors of white boards over one of pale brown plaster, tall windows with blue-green frames, red sheet on even slopes.
  bendWhite: stair(),
  bendWhiteTop: stair({ joined: undefined, pitch: 0.42 }),
  bendWhiteWing: stair({ hall: 1, foot: 0, roof: 'gabled', joined: undefined, pitch: 0.3 }),
  cuttingOchre: { style: LAMELLA, plain: 1, walls: ['#a08a62'], roof: 'flat', cap: '#6b4f38', deck: ['#565a5c'] },
};

// A point inside each house, metres east and north, its look, its height where the map's is wrong.
const HOUSES = [
  [-2239, -451, 'dockGables'], [-2199, -449, 'dockGables'], [-2222, -472, 'dockGables'], [-2176, -470, 'dockGables'], [-2160, -448, 'dockGables'], [-2181, -431, 'dockLong'],
  [-2229, -448, 'dockBowed'], [-2210, -448, 'dockBowed'], [-2208, -473, 'dockBowed'], [-2186.6, -473, 'dockBowed'], [-2157, -436, 'dockBowedLong'],
  [-2159.6, -418.3, 'dockStore'],
  [-1978, -204, 'bendOldest', 4.4, 2], [-1980, -178, 'bendWhite'], [-2006, -162, 'bendWhite'], [-1999, -140, 'bendWhiteTop'], [-1988, -140, 'bendWhiteWing'],
  [-1964, -355, 'cuttingOchre'],
];

// Small dormers of one window along the streets, off the city's aerial photo of 2025, moved back by the lean of the house in it: x, z.
const DORMERS = [
  [-1988.4, 178.1], [-1984.7, 180.4], [-1981.2, 182.9], [-1977.5, 185], [-1974, 187.2], [-1971, 189.2], [-1967.9, 191.2], [-1963.8, 192.4], [-1961.4, 189.2], [-1959, 185], [-1957.1, 181.4],
  [-2011, 163.3], [-2007.3, 165.7], [-2003.4, 168], [-1999.6, 170.5], [-1995.8, 173], [-2013, 161.1], [-2012.5, 157.6], [-2010.9, 154.3], [-2008.9, 150.4],
].map((at) => [...at, 1, '#7c3a33']);

export function settle(buildings) {
  const found = settlePostwar(buildings, HOUSES);
  for (const b of buildings) {
    if (!Object.hasOwn(LOOKS, b.look)) continue;
    if (LOOKS[b.look].felt) b.rc = LOOKS[b.look].felt; // these tiles are known better than their colour in the sun
    if (b.look === 'bendWhite') b.perched = DORMERS.filter(([x, z]) => inside(b.r[0], x * 10, -z * 10));
    if (b.look === 'bendOldest') b.e = b.h; // measured at the eaves: see isMeasured()
  }
  keepDecks(buildings, LOOKS);
  return found;
}
