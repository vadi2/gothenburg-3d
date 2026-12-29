// The halls and the container yard north of the port of Rya, x -6592 to -5712, z 290 to 905 (T61): containers, five tanks and the pipes between the depots and the refineries.
// Containers and the four great tanks are read off the city's aerial photo and survey (pipeline/port_goods.py, far_tanks.py); the pipes are traced on the photo of 2025 (CC0), their heights are a guess: docs/reference/rya.md.
// The houses are in src/buildings/districts/rya-depots.js, the ground, lorries and trailers in src/yards/far/rya-halls.js.
import { paint } from '../core/landmark-kit.js';
import { STACKS } from '../landmarks/goods/rya-halls.js';
import { TALL, WIDE, containers, floorOver, footOf, longOf } from '../landmarks/port-goods.js';
import { TANKS } from '../landmarks/tanks/rya-halls.js';
import { lattice, worksBeyond } from '../landmarks/works-beyond.js';
import { COURTS } from '../yards/far/rya-halls.js';

const STEEL = paint('#7b8386', 'smooth');
const WATER_TANK = [-6141, 625, 4.9, 9.3, '#e6e8e6']; // beside the eastern hall, for its sprinklers

/** Pipes over the ground, see works-beyond.js; 1.2 m up in the wood and beside the road, high where they cross one; at their ends they go into the ground. */
const pipes = (n, at, more) => ({ n, apart: 0.6, span: 12, straight: true, at: at.map(([x, z, y = 1.2]) => [x, z, y]), ...more });
/** Over two streets and the railway, and over the railway alone; they stand only where the list says, beside the tracks. */
const BRIDGES = [
  pipes(3, [[-6266.4, 819.5, -0.8], [-6266, 822, 7], [-6263.5, 855, 7], [-6261, 890, 7], [-6259, 917, 7], [-6255.8, 962, 7], [-6255.6, 964.5, -0.8]], { span: 40 }),
  pipes(7, [[-6281, 901, 6], [-6279.7, 927, 6]], { span: 40 }),
];
const RACKS = [
  pipes(2, [[-5878, 430.6, -0.8], [-5880, 430], [-5889, 428], [-5925, 509], [-5813, 718], [-5847, 777], [-5848.2, 779, -0.8]], { straight: false }), // over a hill: up and down with the ground
  pipes(3, [[-6096, 788, -0.8], [-6095, 790], [-6090, 801], [-6040, 797.5], [-5950, 799.5], [-5884, 799.5], [-5882, 799.5, -0.8]]),
  pipes(7, [[-6591, 905, 6], [-6440, 896, 6], [-6345, 889.7, 6], [-6332, 889, 6], [-6292, 887, 6], [-6281.5, 893, 6], [-6281, 901, 6]]),
  ...BRIDGES,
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
      draw(p, to, ground) { for (const one of BRIDGES) lattice(p, to, ground, one, STEEL); },
    });
  },
};
