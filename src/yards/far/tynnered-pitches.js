// Where Tynnered plays, x -4260 to -4010, z 5960 to 6710 (T70): the green pitch, the small one with boards round it and the tennis court by Turkosgatan, the playground of green rubber with the red gravel below it,
// and the sand between the two eastern houses. Traced off the city's aerial photo of 2025 (CC0) to about half a metre; the outlines with a fence are the city's survey, as in plot-edges.json, which draws the low mesh there. Guesses: all heights (fences and masts are off their shadows, to about 2 m), and which play thing stands where.
import { tennis } from '../court-lines.js';
import { disc } from '../brunnsbo-towers.js';
import { fence, goals, lines, mast } from '../kviberg-grounds.js';

const TURF = '#4c7350', TENNIS = '#5b5f64', GRAVELLED = '#a5897a', PINKISH = '#b39a86', SAND = '#b99a6c', PALE = '#8f8a84', MINT = '#5fa287', BLUE = '#5688a0', BOARDS = '#2f4468';
const LARGE = [[-4253.3, 6630], [-4216.8, 6615.2], [-4193.7, 6676.7], [-4230.5, 6690.1]], SMALL = [[-4227.2, 6690.5], [-4194.4, 6678.7], [-4188.7, 6694.7], [-4221.7, 6706.7]];
const HARD = [[-4258, 6574.4], [-4241.1, 6568.1], [-4228.5, 6601.8], [-4245.4, 6608]], RED = [[-4176.9, 6012.3], [-4137.6, 6005.7], [-4134.4, 6025.5], [-4174, 6031.9]];
/** Where the lines run: a corner, the other end of the long side, the corner across. */
const PITCHES = [[, , [[-4249.9, 6632.3], [-4230.1, 6687.1], [-4216.8, 6619.9]]], [, , [[-4224.8, 6690.4], [-4195, 6679.4], [-4220.9, 6704.2]]]];
const COURT = [[-4252.5, 6578.5], [-4243.9, 6601], [-4242.3, 6575]];

// The green rubber, and blue circles in it: all of it is drawn at one height, so no two colours may overlap.
const SPOT = [-4164.4, 5983.1], WHEEL = [-4160, 5995.3, 3.9], HUB = [-4160, 5995.3, 2.2];
/** What of a ring lies within the wheel moves out to just beyond its edge: from corner to corner a ring is straight. */
const besideWheel = (ring) => ring.map(([x, z]) => { const [a, b, r] = WHEEL, k = (r + 0.1) / Math.hypot(x - a, z - b); return k > 1 ? [a + (x - a) * k, b + (z - b) * k] : [x, z]; });

export const COURTS = [
  [TURF, LARGE], [TURF, SMALL], [TENNIS, HARD],
  [GRAVELLED, [[-4252.6, 6620.7], [-4220.7, 6607], [-4218.9, 6615], [-4250.7, 6628]]], // behind the northern goal
  [PALE, [[-4174.4, 5980.6], [-4155.6, 5976.5], [-4137, 5973.8], [-4138.8, 6005], [-4170, 6009.8], [-4171, 5996]]],
  [PINKISH, [[-4173.8, 5971.3], [-4168.8, 5962.5], [-4157.5, 5961.9], [-4151.3, 5970], [-4155.6, 5976.3], [-4168.8, 5979.4]]],
  [GRAVELLED, RED],
  // Between the two eastern houses
  [GRAVELLED, [[-4030.6, 6525], [-4025, 6524.4], [-4021.3, 6533.1], [-4016.9, 6542.5], [-4023.1, 6546.5], [-4028.1, 6537.5], [-4032.5, 6532.5]]],
];
export const LINES = [
  ...PITCHES.flatMap(lines), ...tennis(COURT),
  [MINT, disc(...SPOT, 4), disc(...SPOT, 1.8)], [BLUE, disc(...SPOT, 1.8)],
  ...[[-4154.4, 5985, 5.4], [-4149.4, 5986.5, 3.4], [-4159, 5989.4, 3.8], [-4166.3, 5991.3, 4.4]].map((o) => [MINT, besideWheel(disc(...o))]),
  [BLUE, disc(...WHEEL), disc(...HUB)], [MINT, disc(...HUB)],
  [SAND, [[-4028.3, 6531], [-4025.6, 6528.6], [-4024.4, 6531], [-4027, 6533.3]]], [SAND, [[-4028, 6537.2], [-4021.4, 6534], [-4017.4, 6542.3], [-4023, 6545.8]]],
];
export const PLAY = [
  ['swings', -4167.5, 5968.5, 0.3, 0.5, 1], ['tower', -4161.8, 5973, 0.2, 0.5, 2], ['logs', -4157, 5968, 0.7, 0.5, 0],
  ['rocker', -4164.4, 5982.9, 0.4, 0.5, 1], ['pyramid', -4154.4, 5985.5, 0.5, 0.5, 2], ['bar', -4165.5, 5991, 0.2, 0.5, 0],
  ['tower', -4022.3, 6539.8, 1.1, 0.5, 1], ['rocker', -4026.3, 6531, 0.6, 0.5, 2],
];

/** Boards along the line from a to b, in lengths of about 4 m so that they follow the ground. */
const boards = (a, b, high) => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(l / 4), turn = (Math.atan2(a[1] - b[1], b[0] - a[0]) * 180) / Math.PI;
  return Array.from({ length: n }, (_, k) => [...[0, 1].map((i) => a[i] + ((b[i] - a[i]) * (k + 0.5)) / n), l / n, 0.08, high, turn, BOARDS]);
};
/** Round the small pitch, with the way in on either long side where the survey has it. */
const ROUND = [[SMALL[0], [-4211.3, 6684.8]], [[-4210.1, 6684.3], SMALL[1]], [SMALL[1], SMALL[2]], [SMALL[2], [-4204.4, 6700.4]], [[-4205.7, 6700.8], SMALL[3]], [SMALL[3], SMALL[0]]];
export const BLOCKS = [
  ...PITCHES.flatMap(goals), ...ROUND.flatMap(([a, b]) => boards(a, b, 1.1)),
  ...[[LARGE[0], LARGE[1]], [LARGE[2], LARGE[3]]].flatMap((ends) => fence(ends, 5, 1)), ...fence(HARD, 3), ...fence([...RED, [-4175, 6025]], 3), // the fifth corner sets the posts to either side of the tree at (-4175.5, 6022.5)
  ...[[-4247, 6643.9], [-4236.6, 6673], [-4198.3, 6659.5], [-4208.3, 6630.1]].map(([x, z], i) => [x + (i < 2 ? -0.8 : 0.8), z]).flatMap(([x, z]) => mast(x, z, [-4223.5, 6652], 12)),
  [-4243.1, 6588, 12.8, 0.04, 0.95, 19, '#59605c'], // the net
];
