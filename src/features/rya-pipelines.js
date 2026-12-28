// Long pipelines between the works of Rya: the pair of hot water pipes on the north side of the big street, two pairs along the edge of the wood down to the power station, and the rusty one from the refinery round the depots to the quay (T61).
// Traced on the city's aerial photo of 2025 (CC0), x east and z south, m; how high they lie is a guess: docs/reference/rya.md.
import { paint } from '../core/landmark-kit.js';
import { worksBeyond } from '../landmarks/works-beyond.js';

const RUST = paint('#7c5140', 'smooth'), PIECE = 9; // m: a pipe follows the ground from piece to piece
const UP = 0.8, UNDER = -0.8; // m above the ground, and where a pipe goes under a street
/** Pipes from bend to bend; at both ends they go into the ground. */
const pipes = (apart, r, at) => {
  const beyond = ([x, z], [x1, z1]) => { const l = Math.hypot(x1 - x, z1 - z); return [x + ((x - x1) / l) * 1.5, z + ((z - z1) / l) * 1.5, UNDER]; };
  return { n: 2, apart, r, at: [beyond(at[0], at[1]), ...at.map(([x, z]) => [x, z, UP]), beyond(at.at(-1), at.at(-2))] };
};
const hot = (at) => pipes(1.3, 0.42, at), long = (at) => pipes(1.6, 0.35, at);
const RUSTY = [
  [[-4976, 1455], [-4971, 1520], [-4970, 1555], [-4979, 1569]],
  [[-4995, 1577.5], [-5033, 1615.5]], [[-5043.5, 1626], [-5047.5, 1630], [-5071, 1649], [-5067.5, 1700], [-5117.5, 1747.5]],
];
const RACKS = [
  // The hot water: with teeth that let the pipes stretch; the rest of it, further east, is in rya-tanks.js
  hot([[-5720, 869.3], [-5700, 880.5], [-5675, 891.8], [-5655, 898.3], [-5630, 904.8], [-5607, 910], [-5560, 912.1], [-5520, 914], [-5480, 914.7], [-5420, 916.6], [-5343, 918.1], [-5300, 919.7], [-5253, 920.9], [-5230, 917.1], [-5220, 917.1],
    [-5217, 921.4], [-5213.6, 918.1], [-5209.7, 922.9], [-5206, 918.9], [-5202, 921.7], [-5199, 920.4], [-5126.4, 925], [-5122.1, 929.3], [-5118.6, 925.7], [-5115.4, 930], [-5112, 926.9], [-5080, 929.6], [-5036, 933.6]]),
  hot([[-5015, 936], [-4979, 940.6]]),
  // Along the wood, under the street and up the slope behind it
  long([[-4967, 1532], [-4957.5, 1542.5], [-4920, 1585], [-4876, 1630], [-4870, 1634], [-4865.5, 1646]]), long([[-4852.5, 1675], [-4795, 1709], [-4770, 1724], [-4752, 1733]]),
  long([[-4964, 1528], [-4951, 1541.5], [-4917.5, 1577.5], [-4865, 1627.5], [-4857, 1645]]), long([[-4845, 1675], [-4789, 1707]]),
  ...RUSTY.map((at) => pipes(2.6, 0.25, at)),
];

export default {
  name: 'rya-pipelines',
  order: 13, // as rya-harbour.js
  init: (ctx) => worksBeyond(ctx, 'rya-pipelines', {
    racks: RACKS, at: [-5050, 1300],
    stand() {},
    draw(p, to, ground) { // the rusty pipe between two of tin
      for (const at of RUSTY) for (const [i, b] of at.slice(1).entries()) {
        const a = at[i], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / PIECE), spot = (k) => { const x = a[0] + ((b[0] - a[0]) * k) / n, z = a[1] + ((b[1] - a[1]) * k) / n; return to(x, ground(x, z) + UP + 0.3, z); };
        for (let k = 0; k < n; k++) p.limb(spot(k), spot(k + 1), 0.3, 0.3, RUST, 8);
      }
    },
  }),
};
