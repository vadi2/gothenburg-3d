// What was still missing in Lackarebäck, Mölndal: the court of small homes by Gunnebogatan (3190, 4655), the waterworks (3615, 4324) and the newest terraces of Larssons berg (4160, 4640).
// Outlines and roofs: pipeline/lackareback-rest.json. What was read off the photo of 2021 and what is a guess: docs/reference/lackareback.md.
import { LAMELLA, WOOD } from '../styles.js';
import { houseAt, settleHouses } from './settle.js';

const WHITE = '#dddcd6', DARK = '#3b3f43', BROWN = '#6e4f3c', RED = '#8a5543', EDGE = '#8d908f';
const flat = (walls, more) => ({ style: LAMELLA, walls: [walls], roof: 'flat', plain: 1, cap: EDGE, noPlant: 1, stack: 0, grounded: 1, ...more });
const pane = (win, u, w, y) => ({ win, u, w, y });

// The court: a door for each home on the outside; towards the court a terrace, a balcony above it, and dark boards on all but the middle homes.
const HOME = 3.9;
const court = (out, yard, homes) => flat(BROWN, { blind: 1, gable: BROWN, street: 1, grounded: undefined, cap: '#c9cac7', terrace: { unit: HOME, white: WHITE, alike: 1, fronts: [
  { to: out, parts: [{ door: DARK, u: 0.4, w: 1, over: 1 }, pane(1, 2, 1.2, [1, 2.1]), pane(2, 1, 1.9, [3.7, 4.9])] },
  { to: yard, parts: [{ board: DARK, raised: 1, once: 1, u: 0, w: HOME * (homes > 4 ? 2 : 1), y: [0.1, 5.4] }, { board: DARK, raised: 1, once: 1, u: HOME * (homes > 4 ? 3 : 2), w: HOME * (homes - (homes > 4 ? 3 : 2)), y: [0.1, 5.4] },
    pane(2, 0.7, 2.4, [0.2, 2.2]), pane(2, 0.7, 2.4, [3.1, 5]), { balcony: '#c4c6c3', u: 0.4, w: 3.1, y: 2.9, deep: 1.3 }] },
] } });
// The new terraces: two floors, a door and a window to the street, wide windows to the garden.
const row = (out, garden) => flat(WHITE, { blind: 1, gable: WHITE, grounded: undefined, terrace: { unit: 6.2, white: '#4a4d4f', fronts: [
  { to: out, parts: [{ door: DARK, u: 0.8, w: 1, over: 1 }, pane(2, 3, 2, [0.9, 2.2]), pane(1, 0.8, 1, [3.7, 5]), pane(2, 3, 2, [3.7, 5])] },
  { to: garden, parts: [pane(3, 1, 4, [0.2, 2.3]), pane(2, 0.8, 1.9, [3.5, 5]), pane(2, 3.6, 1.7, [3.5, 5])] },
] } });
const closed = { blind: 1, gable: RED, brick: 1, shut: 1, sober: 1 };

export const LOOKS = {
  gunWest: court([-0.82, -0.57], [0.82, 0.57], 3),
  gunNorth: court([-0.25, 0.97], [0.25, -0.97], 5),
  gunLong: court([-0.25, 0.97], [0.25, -0.97], 6),
  gunEast: court([0.82, 0.57], [-0.82, -0.57], 3),
  gunSouth: court([0.12, -0.99], [-0.12, 0.99], 5),
  gunHouse: flat(BROWN, { cap: '#c9cac7' }),
  gunShed: { style: WOOD, walls: [BROWN], brick: 1, roof: 'flat', felt: '#4f5558', cap: '#4f5558', noPlant: 1, stack: 0 },

  // The waterworks: closed halls of red brick, ten bays with a shallow ridge each between them, and a wing with windows.
  vattHall: flat(RED, closed),
  vattBay: { style: LAMELLA, walls: [RED], ...closed, plain: 1, roof: 'gabled', sheet: '#737b7f', pitch: 0.16, steep: 1, eaves: 0.1, lights: 0, stack: 0 },
  vattOffice: flat(RED, { brick: 1 }),
  vattTank: flat('#b1b2ad', { blind: 1, gable: '#b1b2ad', shut: 1, sober: 1, cap: '#b1b2ad' }),
  vattPump: flat('#c9cac7', { blind: 1, gable: '#c9cac7', shut: 1, sober: 1 }),
  vattShed: flat(DARK, { shut: 1, cap: DARK }),

  larSouth: row([0.58, -0.81], [-0.58, 0.81]),
  larEast: row([0.83, 0.56], [-0.83, -0.56]),
  larNorth: row([-0.58, 0.81], [0.58, -0.81]),
  larTwin: flat(WHITE, { fresh: 1 }),
};

// Middle of each house on the map, x east and z south in metres, by look.
const HOUSES = {
  gunWest: [[3151.4, 4667.6], [3159.7, 4675.0]],
  gunNorth: [[3189.8, 4642.4]],
  gunLong: [[3212.4, 4634.4], [3170.8, 4649.4]],
  gunEast: [[3227.2, 4648.8], [3234.2, 4657.1], [3242.8, 4664.1]],
  gunSouth: [[3187.9, 4678.1], [3206.3, 4678.1], [3224.6, 4678.2]],
  gunHouse: [[3206.7, 4657.6]],
  gunShed: [[3234.9, 4629.6], [3249.2, 4649.9], [3137.3, 4680.8]],
  vattHall: [[3601.8, 4257.7], [3636.6, 4265.6], [3706.9, 4295.9], [3614.3, 4325.2], [3640.7, 4381.4], [3605.6, 4390.9]],
  vattBay: [[3641.1, 4291.1], [3625.8, 4291.4], [3610.5, 4291.6], [3595.2, 4291.8], [3579.9, 4291.9], [3643.8, 4357.8], [3628.4, 4358.0], [3613.0, 4358.1], [3597.6, 4358.4], [3582.2, 4358.6]],
  vattOffice: [[3666.8, 4322.6]],
  vattTank: [[3580.3, 4325.5]],
  vattPump: [[3604.9, 4435.4]],
  vattShed: [[3673.3, 4358.5], [3630.2, 4425.6]],
  larSouth: [[4151.8, 4611.5]],
  larEast: [[4116.9, 4630.9]],
  larNorth: [[4171.3, 4641.1], [4198.6, 4680.7]],
  larTwin: [[4192.0, 4653.5], [4173.9, 4667.2]],
};
// The same with the height of its floor in metres above the sea: the game's ground climbs ten metres across the waterworks, whose roofs lie level.
export const FLOORS = [[3601.8, 4257.7, 52.0], [3636.6, 4265.6, 58.9], [3641.1, 4291.1, 58.5], [3625.8, 4291.4, 56.3], [3610.5, 4291.6, 54.2], [3595.2, 4291.8, 51.8], [3579.9, 4291.9, 50.2], [3666.8, 4322.6, 62.0], [3614.3, 4325.2, 51.2], [3580.3, 4325.5, 50.5], [3643.8, 4357.8, 57.6], [3628.4, 4358.0, 55.8], [3613.0, 4358.1, 54.0], [3597.6, 4358.4, 52.1], [3582.2, 4358.6, 50.4], [3640.7, 4381.4, 57.5], [3605.6, 4390.9, 51.1]];

export function settle(buildings) {
  settleHouses(buildings, Object.entries(HOUSES).flatMap(([look, at]) => at.map(([x, z]) => [x, z, look])), LOOKS);
  for (const b of buildings) {
    const at = b.look?.startsWith('vatt') && houseAt(FLOORS, b.r[0]);
    if (at) { b.floor = at[2]; b.exact = true; }
  }
}
