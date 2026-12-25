// Lindholmen: the brick homes between the old dry dock and Slottsberget, two houses at the bend of Plejadgatan, and the low ochre house by the cutting on Kunskapsgatan.
// Colours and floors from photos described in docs/reference/lindholmen-dock-slipway.md, lindholmen-wooden-streets.md and stigbergstorget.md;
// roofs from the city's aerial photo of 2025, heights of the eaves from its base map. Which walls carry the balconies is a guess.
import { LAMELLA, LANDSHOVDING, WOOD } from '../styles.js';
import { settlePostwar } from '../postwar.js';
import { keepDecks } from './settle.js';

const BRICK = '#9b917a', TILES = '#a9583f';
/** Yellow-grey brick: high houses with a gable to the river, and beside each a lower one under a bowed roof. */
const dock = (more) => ({ style: LAMELLA, brick: 1, plain: 1, walls: [BRICK], roof: 'gabled', pitch: 0.42, tiles: 1, felt: TILES, eaves: 0.25, balcony: { cols: ['#dcdbd4'], every: 3, from: 1, min: 5 }, ...more });

export const LOOKS = {
  dockGables: dock({ hall: 3 }),
  dockLong: dock({ hall: 2 }),
  dockBowed: dock({ hall: 2, roof: 'round', ridge: [1, 0], tiles: undefined, felt: undefined, sheet: '#96594b' }),
  dockBowedLong: dock({ hall: 2, roof: 'round', tiles: undefined, felt: undefined, sheet: '#96594b' }),
  dockStore: dock({ balcony: undefined }),
  // The oldest house there: red boards, low and wide windows of many panes with pale yellow frames.
  bendOldest: { style: WOOD, walls: ['#6d2f2a'], roof: 'half_hipped', pitch: 0.8, sheet: '#3a3d40', eaves: 0.4, casements: { frame: '#d9c891', trim: '#d9c891', door: '#5a2b26', leaves: 1, every: 3.4, w: 1.7, h: 1.1, sill: 0.95 } },
  // White boards over a floor of plaster, red sheet on even slopes.
  bendWhite: { style: LANDSHOVDING, walls: ['#dfe0db'], seed: 180, foot: [3.2, '#a08c74'], roof: 'hipped', sheet: '#94383a' },
  cuttingOchre: { style: LAMELLA, plain: 1, walls: ['#a08a62'], roof: 'flat', cap: '#6b4f38', deck: ['#565a5c'] },
};

// A point inside each house, metres east and north, its look, its height where the map's is wrong.
const HOUSES = [
  [-2239, -451, 'dockGables'], [-2199, -449, 'dockGables'], [-2222, -472, 'dockGables'], [-2176, -470, 'dockGables'], [-2160, -448, 'dockGables'], [-2181, -431, 'dockLong'],
  [-2229, -448, 'dockBowed'], [-2210, -448, 'dockBowed'], [-2208, -473, 'dockBowed'], [-2186.6, -473, 'dockBowed'], [-2157, -436, 'dockBowedLong'],
  [-2159.6, -418.3, 'dockStore'],
  [-1978, -204, 'bendOldest', 4.4, 2], [-1980, -172, 'bendWhite'],
  [-1964, -355, 'cuttingOchre'],
];

export function settle(buildings) {
  const found = settlePostwar(buildings, HOUSES);
  for (const b of buildings) {
    if (!Object.hasOwn(LOOKS, b.look)) continue;
    if (LOOKS[b.look].felt) b.rc = LOOKS[b.look].felt; // these tiles are known better than their colour in the sun
    if (b.look === 'bendOldest') b.e = b.h; // measured at the eaves: see isMeasured()
  }
  keepDecks(buildings, LOOKS);
  return found;
}
