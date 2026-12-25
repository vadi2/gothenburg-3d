// Stensjön in Mölndal, x 3420 to 4560 and z 4735 to 5168: Stensjökyrkan of 1973 and the villas, terraces and blocks of flats on the slopes round it.
// Outlines and roofs: pipeline/stensjon.json. What is known and what is a guess: docs/reference/stensjon.md.
import { LAMELLA } from '../styles.js';
import { settleHouses } from './settle.js';

const YELLOW = '#c2a468', GREEN = '#5f9a8c', COPPER = '#6f9a8d', FAR = 1e5;
const NW = [-0.85, 0.53], SE = [0.85, -0.53]; // [east, north]: the way the nave's roof falls, and the wall that rises over it
const church = (more) => ({ style: LAMELLA, walls: [YELLOW], brick: 1, frames: GREEN, plain: 1, noPlant: 1, stack: 0, lights: 0, sober: 1, soffit: GREEN, grounded: 1, ...more });

const villa = (more) => ({ style: LAMELLA, brick: 1, plain: 1, stack: 0, roof: 'gabled', pitch: 0.3, steep: 1, eaves: 0.6, ...more });

export const LOOKS = {
  // The nave, closed on three sides under one steep slope of copper; the glazed hall before it; the parish rooms of 1986 under red tiles, two floors in the middle.
  stenNave: church({ roof: 'lean_to', falls: NW.map((v) => v * FAR), pitch: 0.38, steep: 1, eaves: 0.1, blind: 1, gable: YELLOW, sheet: COPPER, grounded: undefined, terrace: { unit: 15.9, white: GREEN, alike: 1, fronts: [
    { to: SE, parts: [{ board: '#a5a39b', raised: 1, once: 1, u: 0, w: 2.6, y: [5.6, 5.95] }, { board: '#2c2f2e', raised: 1, once: 1, u: 0.3, w: 1.7, y: [3.7, 5.6] }] }] } }), // the bell of 1674 hangs in the opening
  stenHall: church({ roof: 'flat', felt: COPPER, cap: GREEN, blind: 1, gable: YELLOW, grounded: undefined, terrace: { unit: 12.8, white: GREEN, alike: 1, fronts: [
    { to: NW, parts: [{ board: GREEN, raised: 1, u: 0.2, w: 12.4, y: [0.1, 2.7] }, ...[0.5, 3.1, 8.2, 10.8].map((u) => ({ win: 2, u, w: 2.2, y: [0.3, 2.5] })), { door: GREEN, u: 5.8, w: 1.9, glass: 1 }] }] } }),
  stenRooms: church({ roof: 'hipped', pitch: 0.45, eaves: 0.4 }),
  // Three floors.
  stenFlats: { style: LAMELLA, walls: ['#c9b58a'], brick: 1, roof: 'gabled', pitch: 0.3, stack: 0, grounded: 1, plain: 1, balcony: { cols: ['#dcdad2'], every: 3, from: 1 } },
  // Villas of about 1970, one kind to a street: low, under a low dark roof.
  stenLow: villa({ walls: ['#cbbd98', '#d8d4c8', '#b9a27c'] }),
  stenRow: { style: LAMELLA, walls: ['#b98d6a'], brick: 1, roof: 'gabled', pitch: 0.35, stack: 0, grounded: 1, plain: 1 },
};

// Middle of each house on the map, x east and z south in metres, by look.
const HOUSES = {
  stenNave: [[3999.1, 4957.6]],
  stenHall: [[3992.7, 4952.4]],
  stenRooms: [[3996.95, 4940.65], [4009.1, 4946.25], [4019.2, 4952.05]],
  stenFlats: [[4359.6, 5030.2], [4029.3, 5019.85], [4387, 5001], [4393.9, 5036.8], [4406.3, 5070.3]],
  stenRow: [[4048.4, 5061.1], [4047.4, 5109.6]],
  stenLow: [[3966.65, 4925.55], [3950.25, 4909.4], [3980.1, 4882.15], [3936.8, 4890.45], [3968.55, 4865.05], [3959.85, 4848.1], [3951.1, 4830.45], [3944.3, 4811.7], [4147.25, 4850.4], [4151.35, 4868.95], [4119.3, 4875.7], [4116.35, 4856.1], [4082.7, 4875.2], [3997.7, 4899.6], [4057.9, 4908], [4086.85, 4915.3], [4086.4, 4895.15], [4121.1, 4895.05], [4158.35, 4886.65], [4124.75, 4914.4], [4174.25, 4925.4], [4163.7, 4905.15], [4206.95, 4919.4], [4201.75, 4900.65], [4198.35, 4882.3], [4189.1, 4863.45], [4182.65, 4844.65], [4166.2, 4963.15], [4184.8, 4959.9], [4227.5, 4958.4], [4206.2, 4959.9], [4126.45, 4933.45], [4147, 4967.6], [4127.65, 4970.65], [4107.45, 4969.8], [4086.5, 4971.05], [4089.2, 4935.4]],
};

export function settle(buildings) {
  settleHouses(buildings, Object.entries(HOUSES).flatMap(([look, at]) => at.map(([x, z]) => [x, z, look])), LOOKS);
}
