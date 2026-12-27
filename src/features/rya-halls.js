// The halls and the container yard north of the port of Rya, x -6592 to -5712, z 290 to 905 (T61): containers, five tanks and the pipes between the depots and the refineries.
// Containers and the four great tanks are read off the city's aerial photo and survey (pipeline/port_goods.py, far_tanks.py); the pipes are traced on the photo of 2025 (CC0), their heights are a guess: docs/reference/rya.md.
// The houses are in src/buildings/districts/rya-depots.js, the ground, lorries and trailers in src/yards/far/rya-halls.js.
import { STACKS } from '../landmarks/goods/rya-halls.js';
import { TALL, WIDE, containers, floorOver, footOf, longOf } from '../landmarks/port-goods.js';
import { TANKS } from '../landmarks/tanks/rya-halls.js';
import { worksBeyond } from '../landmarks/works-beyond.js';
import { COURTS } from '../yards/far/rya-halls.js';

const WATER_TANK = [-6141, 625, 4.9, 9.3, '#e6e8e6']; // beside the eastern hall, for its sprinklers

/** Pipes over the ground, see works-beyond.js; 1.2 m up in the wood and beside the road, high where they cross one. */
const pipes = (n, at, more) => ({ n, apart: 0.6, span: 12, straight: true, at: at.map(([x, z, y = 1.2]) => [x, z, y]), ...more });
const RACKS = [
  pipes(2, [[-5880, 430], [-5889, 428], [-5925, 509], [-5813, 718], [-5847, 777]], { straight: false }), // over a hill: up and down with the ground
  pipes(3, [[-6095, 790], [-6090, 801], [-6040, 797.5], [-5950, 799.5], [-5884, 799.5]]),
  pipes(7, [[-6591, 905, 6], [-6440, 896, 6], [-6350, 890, 6], [-6292, 887, 6], [-6281.5, 893, 6], [-6280.5, 916, 6]]),
  pipes(3, [[-6266, 822, 7], [-6263, 865, 7], [-6260, 903, 7]]),
];

export default {
  name: 'rya-halls',
  order: 13, // as rya-harbour.js
  init(ctx) {
    if (!ctx.outskirtsComing) return;
    ctx.later('rya-halls-goods', async ({ add, until }) => {
      await until(() => !ctx.outskirtsBuilding);
      if (!ctx.terrain?.beyond) return;
      await add(containers(STACKS, floorOver(ctx, COURTS)));
    }, { standard: true });
    return worksBeyond(ctx, 'rya-halls', {
      tanks: [...TANKS, WATER_TANK], racks: RACKS, at: [-6100, 620],
      stand(solid) { for (const [x, z, way, pitch, tiers, word] of STACKS) solid(footOf(x, z, way, (word.length - 1) * pitch + longOf(word[0]), WIDE), tiers * TALL); },
      draw() {},
    });
  },
};
