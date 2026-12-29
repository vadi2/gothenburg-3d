// The halls for goods, the lorry park and the container yard north of the port of Rya (T61), traced on the city's aerial photo of 2025 (CC0), the container yard and what is parked by the eastern hall on that of 2023; format as in ../far.js.
// The houses are in pipeline/far/rya-halls.json, the asphalt in rya-halls-ground.js, which pipeline/works_ground.py writes; containers, tanks and pipes: src/features/rya-halls.js.
export const BUILT = [[-6592, 290, -5712, 905]];
export const HEDGED = BUILT;

const PALE = '#9a978f', WHITE = '#e4e5e2', CREAM = '#cbbd91', YELLOW = '#c79a2c', RED = '#94473a', GREY = '#8d959a', BLUE = '#3f6f9e';
/** Concrete where lorries stand: the two fields of the lorry park, the yards of the southern hall. */
export const COURTS = [
  [PALE, [[-6478, 494], [-6497, 514], [-6486, 540], [-6466, 564], [-6446, 579], [-6427, 586], [-6432, 560], [-6455, 545], [-6469, 520]]],
  [PALE, [[-6455, 480], [-6427, 475], [-6409, 500], [-6400, 530], [-6399, 555], [-6404, 571], [-6420, 556], [-6424, 530], [-6437, 500]]],
  [PALE, [[-6489, 628], [-6459, 621], [-6443, 634], [-6438, 663], [-6479, 675]]],
  [PALE, [[-6415, 731], [-6365, 717], [-6361, 745], [-6364, 778], [-6385, 795], [-6399, 799]]],
];

const DOCK = 13.6, wall = (z) => -6271.2 + ((z - 461.5) * 14.2) / 163.8; // the western wall of the eastern hall
const docked = [[476, CREAM], [481, CREAM], [508, WHITE], [520, WHITE], [526, WHITE], [554, WHITE], [559, WHITE], [565, WHITE], [576, '#4f9a68']].map(([z, colour]) => [wall(z) - 0.7, z, wall(z) - 0.7 - DOCK, z + 0.9, colour].map((v) => (typeof v === 'number' ? Math.round(v * 10) / 10 : v)));
/** From the end with the doors to where the lorry was. */
const long = ([x, z, turn, colour]) => { const a = (turn * Math.PI) / 180; return [x, z, Math.round((x + Math.cos(a) * DOCK) * 10) / 10, Math.round((z - Math.sin(a) * DOCK) * 10) / 10, colour]; }; // turn: degrees from east to north
export const TRAILERS = [
  ...docked,
  ...[[-6492.5, 513, 57, CREAM], [-6404, 568, 126, GREY], [-6315.6, 491, 96, WHITE], [-6554, 467.5, 103, WHITE], [-6536, 485.5, 98, YELLOW], [-6543.5, 518, 108, WHITE], [-6532, 518.5, 98, YELLOW], [-6372, 756, 102, WHITE],
    [-6455.2, 670.7, 106, CREAM], [-6448.2, 668.7, 106, WHITE], [-6441.2, 666.7, 106, RED]].map(long),
];
/** The same with a lorry before them. */
export const LORRIES = [
  [-6491.5, 518.5, -6482, 505, WHITE, WHITE], [-6489.3, 525.7, -6480, 512, BLUE, WHITE], [-6482.6, 537.8, -6475, 523, '#2f6a68', YELLOW], [-6479, 541.5, -6472, 526.5, WHITE, WHITE], [-6474, 545, -6469, 529.3, WHITE, WHITE], [-6465, 554.2, -6462, 538, WHITE, YELLOW],
  [-6427.6, 478.8, -6444, 480, WHITE, WHITE], [-6424.7, 484.2, -6441, 486, WHITE, CREAM], [-6413.2, 500, -6429.6, 498, WHITE, CREAM], [-6414.8, 505.2, -6431, 502, BLUE, WHITE], [-6406.4, 536.8, -6421, 529, WHITE, CREAM],
  [-6488, 464.3, -6496, 450, WHITE, CREAM], [-6474, 456.5, -6482, 442, GREY, YELLOW], [-6311, 499.8, -6314.2, 516, WHITE, YELLOW], [-6313.5, 518.7, -6312.4, 535.2, WHITE, WHITE], [-6307.8, 535.2, -6308.9, 518.7, WHITE, WHITE], [-6312, 541.2, -6310.6, 557.7, RED, WHITE],
];
/** What was taken for trees from space, and is a pipe or scrap at the edge of the gravel. */
export const FELLED = [[-5908.5, 538.5], [-6091.5, 797.5], [-6003.5, 796.5], [-5971.5, 796.5], [-5966.5, 801.5], [-6089.5, 735.5], [-6087.5, 743.5]];
