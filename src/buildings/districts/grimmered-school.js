// The Freja school with its three hexagons, S:t Gabriel's church south-east of it, Johannesgården and the villas between them: x -4505 to -4305, z 5740 to 6115 (T70; pipeline/grimmered-school.json, by far_houses.py in
// public/data/far-houses.json). Outlines and eaves are the city's survey's, roofs its aerial photo's of 2025. The walls of the school and the church: photos of the school from the air and from its yard, looked at only.
// What is a guess: docs/reference/grimmered.md.
import { LAMELLA, MODERN, PLAIN, WOOD } from '../styles.js';
import { all, nameLooks, settleHouses } from './settle.js';

const BRICK = '#75655e', ORANGE = '#b3622c', YELLOW = '#c9973a', SEDUM = '#7d6a3c', SHEET = '#dfe3e4', PALE = '#c9cbc8', WHITE = '#e8e5dd', GREY = '#8f9da0', SILVER = '#c3ccd2';

/** Something closed that stands on a roof, or with `ground` on the ground: its corners, [east, north, …], and between which heights. */
const block = (ring, from, h, wall, more) => ({ ring, from, h, wall, gable: wall, cap: wall, blind: 1, noPlant: 1, ...more });
const box = (x0, z0, x1, z1) => [x0, -z0, x0, -z1, x1, -z1, x1, -z0];
const round = (x, z, r, n = 8, from = 0, to = 2 * Math.PI) => Array.from({ length: n }, (_, i) => { const a = from + ((i + 0.5) / n) * (to - from); return [x + Math.cos(a) * r, -z + Math.sin(a) * r].map((v) => +v.toFixed(2)); }).flat();

// The top floor of the largest: six pieces round the yard, each from the edge it is set back to, to the wall of the yard.
const EDGE = [[-4503.5, -5744.8], [-4472.9, -5743.3], [-4455.5, -5770.3], [-4470.3, -5800.1], [-4500.6, -5801.5], [-4518, -5773.6]], YARD = [[-4494.2, -5761.5], [-4481.5, -5760.8], [-4474.4, -5771.5], [-4480.2, -5782.8], [-4492.8, -5783.5], [-4499.9, -5772.9]];
const top = EDGE.map((a, i) => { const j = (i + 1) % 6; return { ring: [a, EDGE[j], YARD[j], YARD[i]].flat(), from: 8, h: 12, wall: YELLOW, cap: SHEET, deck: SHEET, noPlant: 1 }; });
/** The walls of the yard up there are pale, not yellow: thin pieces before them. */
const court = YARD.map(([ax, ay], i) => {
  const [bx, by] = YARD[(i + 1) % 6], l = Math.hypot(bx - ax, by - ay), to = (x, y, d) => [x + (d * (by - ay)) / l, y - (d * (bx - ax)) / l];
  return { ring: [to(ax, ay, 0.08), to(bx, by, 0.08), to(bx, by, -0.9), to(ax, ay, -0.9)].flat(), from: 8, h: 12, wall: PALE, cap: SHEET, deck: SHEET, noPlant: 1 };
});
const low = (tower, more) => ({ style: LAMELLA, walls: [BRICK], brick: 1, plain: 1, hall: 1, roof: 'flat', cap: SHEET, deck: [SEDUM], noPlant: 1, tower, ...more });

// The church: stepped gables at both ends, the tower behind the western one with a glazed lantern, a dome over the altar and a round end. Tall panes run up its blank sides into the boxes on the roof.
const STEPS = [[3.6, 12.6], [5.7, 11], [7.7, 9.4], [10.2, 7.8]], GLASS = '#2f3d45', SLOTS = [0.33, 0.52, 0.72].map((at) => -4342.3 + at * 33.5);
const steps = (x0, x1) => STEPS.map(([half, h]) => block(box(x0, 5989 - half, x1, 5989 + half), 0, h, WHITE, { ground: 1 }));
/** In the front: the door, a window beside it, a tall one over it and a small one on either side of that. */
const OPENINGS = [[5989, 1.7, 0.02, 2.5, '#a8662e'], [5984.3, 1.2, 1.1, 2.6, GLASS], [5989, 1.3, 5, 8.8, GLASS], [5985.2, 1.1, 6.2, 7.3, GLASS], [5992.8, 1.1, 6.2, 7.3, GLASS]].map(([z, wide, from, h, col]) => block(box(-4342.97, z - wide / 2, -4342.05, z + wide / 2), from, h, col));
/** The terrace before the door, which lies a floor above the walk, and the steps along it down to the south. */
const STAIR = [block(box(-4345, 5983.5, -4342.8, 5993.6), 0, 0.04, '#b9b6ae', { ground: 1 }), ...Array.from({ length: 8 }, (_, i) => block(box(-4345, 5993.5 + i * 0.6, -4342.8, 5994.2 + i * 0.6), 0, -0.25 * (i + 1), '#b9b6ae', { ground: 1 }))];
const PANES = SLOTS.flatMap((x) => [[5978.73, 5979.7], [5998.3, 5999.27]].map(([z0, z1]) => block(box(x - 1, z0, x + 1, z1), 0.3, 6.2, GLASS)));
const dome = (x, z, r, y) => [block(round(x, z, r), y - 0.4, y + 1.7, '#5d7480'), ...[1.06, 1.02, 0.94, 0.8, 0.58].map((k, i) => block(round(x, z, r * k, 12), y + 1.6 + i * 0.3, y + 2.1 + i * 0.3, SILVER))];
const church = {
  style: LAMELLA, walls: [WHITE], gable: WHITE, plain: 1, blind: 1, sober: 1, roof: 'gabled', pitch: 0.55, span: 24, sheet: GREY, stack: 0, lights: 0, boxes: { col: '#aab4b8', at: [0.33, 0.52, 0.72], wide: 1, sill: 1 },
  tower: [...steps(-4342.9, -4342), ...steps(-4309.2, -4308.3), ...OPENINGS, ...STAIR, ...PANES, block(box(-4342.1, 5986.9, -4336.4, 5993.8), 6, 17.5, WHITE, { cap: PALE }), ...dome(-4339.3, 5990.4, 2, 17.5), ...dome(-4315.2, 5990.6, 1.8, 11.4), block(round(-4309, 5989.3, 4.3, 9, -Math.PI / 2 - 0.2, Math.PI / 2 + 0.2), 0, 8, WHITE, { ground: 1, deck: SILVER, cap: SILVER })],
};

const villa = (wall, more) => ({ style: WOOD, walls: [wall], roof: 'gabled', pitch: 0.42, ...more }), shed = (wall) => ({ style: PLAIN, walls: [wall], roof: 'flat' });

/** Middle of each, x east and z south in metres, and its look. */
const { LOOKS, named } = nameLooks('grimmeredSchool', [
  [-4487.1, 5772.3, { style: LAMELLA, walls: [ORANGE], foot: [3.9, BRICK, 1], well: PALE, plain: 1, roof: 'flat', cap: SHEET, deck: [SEDUM], noPlant: 1, grounded: 1, tower: [...top, ...court],
    solar: { at: [[-4496.8, 5756, -4478.7, 5756, 6.6, 4], [-4496.1, 5757.7, -4504.4, 5771.6, 6.6, 4], [-4513.1, 5776.1, -4500.5, 5796.1, 4.1, 4], [-4497.4, 5796.1, -4471.6, 5794.9, 5, 4], [-4469.1, 5793.6, -4460, 5773.2, 4.6, 4]] } }],
  [-4432.9, 5804.2, low([block([-4443.9, -5785.5, -4411.3, -5802, -4419.4, -5819.1, -4452.5, -5802.4], 5.9, 9.8, PALE, { cap: SHEET, deck: SHEET })], { solar: { at: [[-4446.4, 5793.6, -4415.3, 5810.7, 16.5, 3.9]] } })],
  [-4478.8, 5831.2, low([block([-4479, -5823.7, -4470.9, -5835.1, -4483.1, -5842.8, -4490.7, -5831], 5.4, 8.4, PALE, { cap: SHEET, deck: SHEET })])],
  [-4466.4, 5805.6, { style: MODERN, walls: ['#7d8488'], hall: 1, plain: 1, roof: 'flat', cap: SHEET, deck: ['#565c63'], noPlant: 1, tower: block([-4466.5, -5802.7, -4460.8, -5805, -4466.5, -5808.4], 4.1, 6.4, WHITE) }],
  [-4494.4, 5866.6, { style: PLAIN, brick: 1, walls: ['#8d5a4a'], roof: 'flat' }],
  [-4474.1, 5898.1, { style: LAMELLA, walls: ['#d8d3c4'], plain: 1, hall: 2, roof: 'flat', deck: ['#b3b5ab'], noPlant: 1, grounded: 1 }],
  [-4325.6, 5989, church],
  [-4322.5, 6015.7, { style: LAMELLA, walls: ['#7c4a3c'], plain: 1, hall: 1, roof: 'gabled', pitch: 0.4, sheet: '#2f3237', stack: 0, lights: 0 }],
  ...all({ style: LAMELLA, walls: ['#7c4a3c'], plain: 1, hall: 1, roof: 'flat' }, [[-4337.9, 6016.9], [-4322.6, 6029.8]]),
  [-4396.4, 6080.9, { style: LAMELLA, walls: ['#54453c'], well: '#54453c', plain: 1, roof: 'flat', deck: ['#3f464e'], grounded: 1 }],
  [-4428.1, 6089.9, { style: LAMELLA, walls: ['#8b6a58'], brick: 1, plain: 1, hall: 1, roof: 'flat', deck: ['#8f9496'], grounded: 1 }],
  [-4484, 5958.4, villa('#d9d4c8')], [-4446.6, 5956.6, villa('#e4e1d9')], [-4448.8, 5983.4, villa('#e8e2cf', { tiles: 1 })], [-4347.7, 5941.1, villa('#2f5148', { foot: [2.7, '#d5d3cc'] })],
  ...all(shed('#8b7b6a'), [[-4411.4, 5899.5], [-4482.4, 5943.1], [-4373.3, 5944.1], [-4458.6, 6009.9], [-4445.8, 6015.7], [-4441.2, 6018.6], [-4416.9, 6021.8], [-4400.4, 6027.4], [-4333.4, 6043.1], [-4381.5, 6053.6]]),
]);
export { LOOKS };

export const settle = (buildings) => settleHouses(buildings, named, LOOKS);
