// Sannegårdshamnen, the homes of about 2000 to 2015 round a boat harbour, house by house, and Eriksberg east of the shipyard's halls by the block.
// Colours and floors from docs/reference/sannegardshamnen.md. Eriksberg has no photo from the ground: "white in the air photo" is all that is known.
import { LAMELLA, MODERN } from '../styles.js';
import { settlePostwar } from '../postwar.js';
import { giveDoors } from './entrances.js';
import { keepDecks } from './settle.js';
import { SLANT_ROOF, SLANT_SOUTH_ROOF, SQUARE_ROOF } from './eriksberg-roofs.js';
import { landIn } from './land.js';
import { DOORS, EAST_ROOF, SOUTH, SOUTH_FRONTS, WEST_ROOF } from './sannegard-balconies.js';

const PALE = ['#a9aba8', '#8f9492', '#b7b6b0'], DARK = ['#4f5659', '#5a6062'], GLASS_RAIL = '#b9c6ca', RIBBED = '#a4aaab';
const rails = (col) => ({ cols: [col], every: 4, min: 13 });
/** Smooth plaster, a flat roof with a thin edge, stacks of glazed balconies on the long sides and towards the water. */
const plaster = (wall, more) => ({ style: LAMELLA, fresh: 1, walls: [wall].flat(), roof: 'flat', cap: '#8f9596', deck: PALE, glazed: 1, balcony: rails(GLASS_RAIL), ...more });
/** The narrow houses in a fan: the end towards the water is glass from side to side, in a frame of dark sheet. */
const fan = (wall, more) => plaster(wall, { balcony: undefined, plain: 1, cap: '#4b5659', deck: DARK, front: { to: [-0.7, -0.7], deep: 1.8, seed: 230, wall: '#c3cbc6', cap: '#364445' }, ...more });

const felt = { deck: ['#434e58'], noPlant: 1 }; // dark blue-grey, by the photo of 2025
export const LOOKS = {
  quayBlue: plaster('#505c68', { balcony: rails('#dfe2e1'), cap: '#3d464e' }),
  quayCream: plaster('#d8d3bd'),
  quayYellow: plaster('#dccf9f', { balcony: rails('#e2e0d4') }),
  slantCream: plaster('#d8d3bd', { ...felt, works: SLANT_ROOF }), slantSouth: plaster('#d8d3bd', { ...felt, works: SLANT_SOUTH_ROOF }), slantYellow: plaster('#dccf9f', { ...felt, balcony: rails('#e2e0d4'), works: SQUARE_ROOF }),
  quayWhite: plaster('#dfdcd6', { set: [3, 2, '#dfdcd6'] }),
  quayBoards: plaster('#e0ddd7', { set: [2.9, 1.8, '#bdb5ac'], balcony: rails(RIBBED) }),
  quayOrange: plaster('#e0ddd7', { set: [2.9, 2, '#8e4a37'] }),
  quayOchre: plaster('#cdb492', { balcony: rails('#ded8ca') }),
  quayStraw: plaster('#e0ddd7', { set: [2.9, 1.8, '#dccf9f'] }),
  quayPlain: plaster('#dfdfdb', { balcony: rails(RIBBED) }),
  quayPearl: plaster('#d4d8cb', { set: [2.9, 1.8, '#d4d8cb'] }),
  quayGreen: plaster('#7d9f8f', { cap: '#6b8a7b', balcony: rails('#8fae9f'), tower: { ring: [-2420.2, 98.3, -2414.9, 111.2, -2424.6, 115.2, -2429.9, 102.4], h: 22, ground: 1, wall: '#7d9f8f', cap: '#6b8a7b' } }),
  quayHipped: plaster('#cccfbe', { roof: 'hipped', sheet: '#474a4b', cap: '#cccfbe', foot: [0.3, '#a5a296'] }),
  quayBlack: plaster('#4f535c', { brick: 1, cap: '#3a3e45', deck: DARK }),
  headTower: plaster('#e3dab6', { cap: '#dedcd2', balcony: rails('#dfe4e2') }),
  headBase: plaster('#d9d6c8', { plain: 1, balcony: undefined, noPlant: 1, cap: '#dedcd2', deck: ['#76744b'], planted: 1 }), // a garden between the two
  eastWhite: plaster(['#dbdcd9', '#c6c9c8', '#dfdeda'], { set: [2.9, 2, '#c6c9c8'], cap: '#555c60', deck: DARK }),
  eastRed: plaster('#dbdcd9', { gable: '#97503f', cap: '#555c60' }),
  eastRoof: plaster('#dfdfdb', { deck: ['#d2d4d2', '#c9ccca'] }),
  eastGrey: plaster('#a3a8a8', { set: [2.9, 1.8, '#8f9697'], cap: '#555c60', deck: DARK }),
  fanWhite: fan('#d9dad4'),
  fanRed: fan('#5c3832', { brick: 1 }),
  rockHouse: plaster('#8f5a4b', { brick: 1, deck: ['#7d898e'], balcony: undefined }), rockStair: plaster('#8f5a4b', { brick: 1, plain: 1, balcony: undefined, noPlant: 1, deck: ['#8f999d'] }),
  rockBase: plaster('#a5a296', { plain: 1, balcony: undefined, noPlant: 1, deck: ['#94877f'] }),
  pierHouse: { style: MODERN, walls: ['#5a443b'], brick: 1, seed: 45, roof: 'flat', cap: '#463935' },
  harbourOffice: { style: MODERN, homes: 0, walls: ['#b4bf6a'], seed: 45, roof: 'flat', cap: '#d4d8d2', deck: ['#7d6b38'], planted: 1, noPlant: 1,
    tower: [{ ring: [-2347.4, 267.6, -2338, 262.6, -2350.5, 241.2, -2360, 247], h: 18.4, wall: '#8b9498', blind: 1, cap: '#7d878d', noPlant: 1 }] }, // bands of glass with yellow-green between; on the planted roof a grey top floor, 2025
};

const NOWHERE = 99; // `balcony` only keeps the doors off the south side: the balconies themselves are in `dress`
for (const name of ['quayOchre', 'quayOrange', 'quayPlain', 'quayBoards', 'quayWhite']) LOOKS[`${name}South`] = { ...LOOKS[name], balcony: { cols: [GLASS_RAIL], from: NOWHERE, min: 3, to: SOUTH }, dress: SOUTH_FRONTS };
Object.assign(LOOKS.quayOrangeSouth, EAST_ROOF, { set: undefined });
LOOKS.quayOrangeBend = { ...LOOKS.quayOrangeSouth, ...WEST_ROOF, balcony: { ...LOOKS.quayOrangeSouth.balcony, to: [0.45, -0.89] } }; // both the south side and the inside of the wing by the street

// A point inside each house (metres east and north), its look, its height in metres where the map has none.
const HOUSES = [
  // West quay, from the bridge northwards
  [-2500, -283, 'quayBlue'],
  [-2502, -240, 'quayCream'], [-2549, -239, 'slantSouth', 13.5], [-2579, -198, 'slantCream'],
  [-2497, -202, 'quayYellow'], [-2544, -190, 'slantYellow'],
  [-2498, -165, 'quayWhiteSouth', 16.5], [-2557, -157, 'quayWhiteSouth', 16.5],
  [-2500, -129, 'quayBoardsSouth', 13.4], [-2558, -116, 'quayBoardsSouth'],
  [-2510, -84, 'quayPlainSouth'], [-2576, -74, 'quayPlainSouth'],
  [-2495, -54, 'quayOrangeSouth', 10.5, 1], [-2628, -50, 'quayOrangeBend', 10, 1],
  [-2497, -16, 'quayOchreSouth'],
  // Eriksberg: a high brick house by the rock, the stair and lift behind it, and a terrace on a low base
  [-2615, -538, 'rockHouse'], [-2612, -531, 'rockStair'], [-2620, -523, 'rockBase'],
  [-2470, 20, 'quayStraw', 13.4],
  [-2470, 52, 'quayPlain', 16.5],
  [-2454, 83, 'quayPearl'],
  [-2449, 118, 'quayGreen', 16.4, 1],
  [-2495, 160, 'quayHipped'],
  [-2430, 190, 'quayBlack'],
  [-2368, 209, 'headTower'], [-2392, 224, 'headTower'], [-2389, 208, 'headBase'],
  // East quay and the head of the dock
  [-2293, -227, 'eastWhite'], [-2315, -199, 'eastWhite'], [-2310, -170, 'eastWhite'], [-2310, -130, 'eastWhite'],
  [-2298, -104, 'eastRed', 16, 2], [-2312, -79, 'eastRed', 16.2, 2],
  [-2297, -58, 'eastRoof'], [-2298, -19, 'eastRoof'],
  [-2286, 7, 'eastWhite'], [-2280, 48, 'eastWhite'],
  [-2283, 96, 'eastGrey'],
  [-2241, 167, 'quayPlain'],
  [-2268, 156, 'fanRed'], [-2277, 189, 'fanWhite'], [-2297, 207, 'fanWhite', 17.5, 2], [-2322, 225, 'fanWhite'],
  [-2274, 246, 'quayPlain'], [-2241, 220, 'quayPlain'], [-2300, 261, 'quayPlain'],
  [-2335, 262, 'harbourOffice'],
  [-3045, -838, 'pierHouse', 7.5], // on its own pier off Eriksberg
];

// The blocks west of the quay and Eriksberg: which house gets which of these is made up.
const LAND = [
  [-2660, -300, -2440, -300, -2440, 330, -2760, 330, -2760, -60, -2660, -60], // behind the west quay
  [-3060, -690, -2600, -630, -2600, -340, -2830, -300, -3130, -420], // Eriksberg, east of the shipyard's halls
];
const TURNS = ['quayWhite', 'eastRoof', 'quayBoards', 'quayCream', 'quayPlain', 'eastWhite', 'quayWhite', 'quayYellow', 'eastGrey', 'quayPearl'];
const KINDS = new Set(['apartments', 'residential']);

/** Sets look and height of the houses above, then the look of the homes on the land around them. Returns how many were found. */
export function settle(buildings, chance) {
  let found = settlePostwar(buildings, HOUSES);
  keepDecks(buildings, LOOKS, /^slant/);
  giveDoors(buildings, DOORS.flat(), 'pathDoors');
  const near = landIn(LAND);
  for (const b of buildings) {
    if (b.look === 'harbourOffice') b.rc = undefined; // the deck's colour, not the map's
    if (b.mh || b.look || b.modelled || !KINDS.has(b.c) || !near(b.r[0][0], b.r[0][1])) continue;
    b.look = b.h > 300 ? 'headTower' : TURNS[Math.floor(chance(b) * TURNS.length)];
    found++;
  }
  return found;
}
