// Yards at the western edge north of the river, seen from straight above (T66): between the two white tanks at (-4880, 479), the pad of the switchyard at (-4961, -258), and the yard of a firm for machines at (-4853, -160). Traced on the city's aerial
// photo of 2025 (CC0) to about half a metre. How high things are, and what the switchgear and the goods look like from the side, is a guess. Format: ../far.js. docs/reference/biskopsgarden.md
const DRY = '#857b5e', GREENER = '#6d6c49', GRIT = '#807c75', RED = '#a83a2c', DARK = '#33363a', STEEL = '#8b9194', WHITE = '#dcdcd4';

/** Trees that a survey from the air took for some where the machines stand, or that have gone. */
export const FELLED = [[-4860.5, -190.5], [-4858.5, -199.5], [-4854.5, -204.5], [-4849.5, -193.5], [-4843.5, -183.5], [-4841.5, -193.5], [-4877.5, -165.5], [-4862.5, -178.5], [-4856.5, -171.5], [-4852.5, -179.5], [-4845.5, -176.5], [-4839.5, -173.5], [-4822.5, -162.5], [-4811.5, -122.5], [-4828.5, -119.5]];

export const COURTS = [
  // dry grass between the tanks
  [DRY, [[-4900, 463], [-4893, 456.5], [-4884, 453], [-4876, 451], [-4868, 453.5], [-4863, 460], [-4862, 513], [-4902, 513], [-4902, 480]]],
  // the switchyard's pad: grey grit, not the sand of the map
  [GRIT, [[-5005, -300.8], [-4934.4, -272.8], [-4916.2, -235], [-4928.8, -216.8], [-4959.6, -216.8], [-4993.2, -219.6], [-5005, -216.8]]],
];

/** On top of those: the road of grit between the tanks, trodden grit where it ends, and grass on the pad where nobody drives. */
export const LINES = [
  [GRIT, [[-4897, 452.6], [-4890, 454.6], [-4884, 454.8], [-4876, 452.6], [-4869, 448.6], [-4865, 450], [-4870, 456], [-4874.4, 461], [-4875, 470], [-4874.6, 484], [-4871.6, 487], [-4871.6, 512], [-4889.4, 512], [-4886.6, 494], [-4884.4, 486], [-4878.6, 483], [-4878.2, 470],
    [-4879.4, 462.4], [-4883, 459], [-4890, 458.2], [-4897, 457.4]]],
  [GREENER, [[-4953.6, -273], [-4949, -275.6], [-4936.6, -271], [-4926.4, -250.6], [-4930, -249.6], [-4934, -252.4], [-4940, -250.6], [-4949.8, -249.4], [-4954.8, -246.4], [-4955.4, -258], [-4953.4, -263]]],
  [GREENER, [[-5004.6, -300], [-4994.4, -296.4], [-4993.8, -270], [-5004.6, -269]]],
];

/** A thing on wheels or tracks: body and cab. */
const machine = (x, z, turn, colour = RED) => { const a = (turn * Math.PI) / 180, at = (d) => [x + d * Math.cos(a), z - d * Math.sin(a)]; return [[...at(0), 3.4, 1.7, 0.9, turn, DARK], [...at(0.7), 1.7, 1.3, 0.7, turn, colour, 0.9], [...at(-0.6), 1.2, 1.3, 1.5, turn, colour, 0.9]]; };
/** A transformer: its tank, three insulators on it, coolers at its side. */
const transformer = (x, z) => [[x, z, 1.8, 3.4, 2.6, 0, STEEL], [x + 1.3, z, 0.6, 2.6, 2, 0, '#767c7f'], ...[-1, 0, 1].map((d) => [x, z + d, 0.25, 0.25, 1.3, 0, '#6a4a36', 2.6])];
/** A gate of steel over the switchgear, from west to east: two posts and a beam. */
const gate = (x0, x1, z, tall) => [[x0, z, 0.3, 0.3, tall, 0, STEEL], [x1, z, 0.3, 0.3, tall, 0, STEEL], [(x0 + x1) / 2, z, x1 - x0, 0.3, 0.4, 0, STEEL, tall]];
const SHED = [DARK, WHITE, '#8f857b', WHITE, '#7f93a6']; // the colours of its roof, from north to south
export const BLOCKS = [
  ...[[-4996, -247], [-4992.2, -246], [-4988.4, -245]].flatMap(([x, z]) => transformer(x, z)), ...transformer(-4977, -251),
  ...gate(-4999, -4988.6, -266, 7), ...gate(-4999, -4988.6, -254.6, 7), ...gate(-4981, -4972, -259.6, 6),
  ...[-4997, -4993.8, -4990.6].flatMap((x) => [-262.6, -258.4].map((z) => [x, z, 0.35, 0.35, 3.4, 0, STEEL])), ...[-4979.6, -4976.6, -4973.6].map((x) => [x, -256, 0.35, 0.35, 3.2, 0, STEEL]),
  // the machines, as they stand
  ...[[-4863.4, -170, 65], [-4862, -165.4, 110], [-4858.6, -166.4, 65], [-4855, -165.4, 60], [-4866.4, -163.6, 80], [-4863, -162, 60], [-4860.8, -159.6, 70], [-4853.6, -157, 60], [-4881, -144.4, 70], [-4877, -144, 65], [-4858.4, -136.4, 70], [-4856.4, -135.6, 70]].flatMap((m) => machine(...m)),
  ...SHED.flatMap((roof, i) => { const x = -4846.6 + i * 1.35, z = -184.4 + i * 3.05; return [[x, z, 7.2, 3.3, 3, -25, '#8d9290'], [x, z, 7.6, 3.4, 0.15, -25, roof, 3]]; }),
  [-4832.8, -140, 5.2, 12, 2.8, -3, WHITE], [-4832.8, -140.6, 5.3, 4, 0.15, -3, '#3f7fb5', 2.8], // the huts by the fence, the middle one under a blue roof
];

/** Iron, pipes and parts along the fence. */
const IRON = ['#6b4c32', '#7a5a35', '#51565a', '#33363a', '#8a8d8a'];
export const SCRAP = [[-4828.6, -164, 3.6, 1.8, 0.9, 80], [-4830.6, -157, 3.4, 2.4, 0.9, 5], [-4829, -152, 2.4, 1.6, 1.2, 20], [-4835, -152.6, 2, 1.6, 1.1, 60], [-4838.4, -167.6, 1.6, 1.2, 1.2, 40], [-4833.4, -169.4, 2.6, 1.4, 1.2, -35]].map((heap) => [...heap, IRON]);

/** Small goods before the long wall of the works: pallets and drums. */
export const GOODS = [...Array.from({ length: 11 }, (_, i) => [i % 3 ? 'pallets' : 'drum', -4852 + i * 2.1, -129.4 + i * 0.86 + (i % 2) * 1.1, 21 + 13 * i, i % 3 ? '#9a7b52' : '#4f5b63'])];
