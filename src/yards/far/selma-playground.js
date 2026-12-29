// The yard between the houses north of Selma Lagerlöfs torg at (1000, -4985): a playground in sand, a red court, paths and beds (T74).
// Traced on the city's aerial photo of 2025 (CC0) to about half a metre; how high things are, and what stands in the playground, is by eye off the same photo.
import { way } from '../far-yards-plan.js';

const RED = '#87726b', SAND = '#c2ab8b', GREEN = '#4c5a34', WOOD = '#7d6a52';

export const YARDS = [
  [way(3, [[967.2, -4989.4], [975.6, -4988.6], [988.9, -4985.2], [1006.7, -4981.7], [1020, -4977.8], [1028.9, -4975.9]])],
  [way(2.2, [[997.2, -5031.1], [996.9, -5025], [998.3, -5017.2], [997.6, -5008.3], [995, -4998.3], [993.3, -4985]])],
  [way(1.6, [[995.3, -4998.5], [1006.7, -4995.9], [1012.8, -4994.6], [1021.9, -4992.2], [1031.4, -4989.6]])],
  [way(1.2, [[1012.2, -4994.2], [1009.1, -4981.1]])],
];

export const COURTS = [
  [SAND, [[987.2, -4978.3], [990, -4982.8], [997.8, -4982.2], [1006.7, -4979.4], [1015.6, -4976.7], [1016.4, -4971.7], [1018.6, -4966.1], [1017.8, -4961.1], [1013.9, -4956.9], [1010.6, -4957.8], [1007.8, -4963.3], [1003.3, -4966.1], [993.3, -4968.9], [988.9, -4971.7]]],
  [RED, [[1014.2, -5013.8], [1027.3, -5012], [1023.1, -4993.9], [1009.2, -4997], [1013.2, -5001.2], [1014.2, -5006]]],
];

const bed = (x, z, long, wide, turn, tall = 1.1) => [x, z, long, wide, tall, turn, GREEN];
export const BLOCKS = [
  // planted beds south of the path along the red court, and the bushes in its west and north
  bed(1009.3, -4992.2, 3.4, 2.3, -14, 0.5), bed(1017.2, -4991.4, 8.6, 1.8, -13, 0.5), bed(1027.2, -4988.9, 4.3, 1.5, -13, 0.5), bed(1012.6, -5007.5, 10, 1.2, 84), bed(1024.2, -5014, 5.5, 1.6, -8),
  // four raised beds in a row on it
  ...[[1015.3, -4997.1], [1017.4, -4996.6], [1019.4, -4996.1], [1021.3, -4995.7]].flatMap(([x, z]) => [[x, z, 1.5, 2.1, 0.45, -13, WOOD, 0], [x, z, 1.2, 1.8, 0.5, -13, '#5b5a38', 0]]),
  [1012.2, -4960.6, 2, 1.6, 2, 20, WOOD],
];

export const PLAY = [
  ['swings', 1010, -4970, 0.3, 0.4, 0], ['tower', 1001.7, -4972.2, 0.3, 0.5, 1], ['tower', 1011, -4975.5, 0.3, 0.3, 0], ['rocker', 1015.6, -4966, 0, 0.5, 2], ['nest', 994.5, -4977.5, 0.2, 0.5, 0],
];
