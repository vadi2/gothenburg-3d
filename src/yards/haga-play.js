// The garden in the court of Residenset (-411, 158), and three playgrounds, read off the city's aerial photo of 2025 (CC0) to about half a metre (T42): Haga kyrkoplan (-256, 961), the north end of Skanstorget (-618, 1045) and Annedal (-437, 1795).
// The ground round them is in pipeline/seen_ground.py. What each toy is, is a guess. Metres, x east and z south.
import { onGround } from './skar-play.js';

const disc = (x, z, r) => Array.from({ length: 16 }, (_, i) => [x + r * Math.cos((i * Math.PI) / 8), z + r * Math.sin((i * Math.PI) / 8)]);

/** For BESIDE in features/pitches.js. What comes later lies on top. */
export const HAGA_PLAY_GROUND = [
  // Haga kyrkoplan: two pads of blue rubber, three round patches of sand at their western corners, sand under the swings
  ['ballcourt', [[-256.8, 958.4], [-255.5, 957.8], [-249.5, 958.5], [-249, 963], [-253, 963.4], [-255.4, 962.2], [-256.8, 960.4]]],
  ['ballcourt', [[-256.6, 967.6], [-255.4, 965.6], [-253, 964.6], [-249, 965], [-249, 969.6], [-255, 969.8], [-256.6, 969]]],
  ['sand', disc(-256.8, 959.5, 1)], ['sand', disc(-258, 963.8, 2)], ['sand', disc(-257.4, 968.4, 1.7)],
  ['sand', [[-259, 942.2], [-250.2, 942.2], [-250.2, 948.5], [-251.6, 950.6], [-254, 951], [-256.4, 950], [-258.4, 947.6]]],
  // Annedal: two floors of reddish slabs with sand between them, three more patches of sand
  ['johannebergSetts', [[-437.5, 1790], [-434, 1791.6], [-438.4, 1800], [-442.2, 1797.8]]],
  ['johannebergSetts', [[-429.7, 1793.8], [-425.8, 1796.4], [-425.6, 1799], [-429.6, 1806.4], [-435, 1802.6]]],
  ['sand', [[-433, 1791.8], [-430, 1793.8], [-435.2, 1802], [-438.2, 1800.2]]],
  ['sand', [[-440, 1772.6], [-436.4, 1775.6], [-436.4, 1779.6], [-438.6, 1781], [-443.6, 1791], [-448.6, 1788.2], [-443, 1778]]],
  ['sand', [[-452, 1793.6], [-447.2, 1796.2], [-447.4, 1799], [-450.4, 1803.6], [-451, 1805.4], [-453.4, 1805.4], [-457.6, 1802.6]]],
  // Residenset: a path of reddish slabs from the middle of the long house, between the two lawns
  ['johannebergSetts', [[-412.6, 147.6], [-409.4, 148.4], [-411.4, 157.6], [-414.4, 156.8]]],
  ['sand', [[-408.6, 1799.2], [-404.6, 1799.6], [-402.4, 1797.6], [-399.6, 1796.8], [-396.8, 1798.8], [-396.6, 1801.6], [-401.6, 1803.6], [-404.4, 1806], [-408.4, 1803.8]]],
];

/** For placePlay(). */
export const hagaPlay = (ctx) => [
  { x: -254, z: 958, r: 20, edge: [], things: onGround(ctx, [
    ['swings', -254.4, 944.6, 0, 0.3, 0], ['tower', -252, 954.6, 0.1, 0.4, 1], ['nest', -251.6, 960.4, 0.6, 0.5, 3], ['rocker', -256.8, 959.5, 0.4, 0.3, 2], ['rocker', -258.6, 963.6, 1.2, 0.7, 1], ['rocker', -257.4, 968.4, 2.2, 0.2, 3], ['logs', -253, 973.8, -0.5, 0.6, 0]]) },
  { x: -614, z: 1044, r: 18, edge: [], things: onGround(ctx, [
    ['swings', -608.8, 1047.2, -0.24, 0.6, 2], ['tower', -614.6, 1043, 1.4, 0.7, 1], ['rocker', -601.2, 1043.2, 0.5, 0.4, 2], ['bar', -624, 1043, 0.1, 0.5, 3]]) },
  { x: -430, z: 1791, r: 34, edge: [], things: onGround(ctx, [
    ['swings', -444.4, 1785.4, 1.05, 0.4, 2], ['tower', -453.6, 1800.6, -0.5, 0.6, 1], ['rocker', -432.4, 1793.4, 0.9, 0.3, 0], ['rocker', -434.6, 1797, 0.4, 0.6, 2], ['rocker', -436.2, 1799.8, 1.9, 0.8, 1], ['nest', -429.4, 1801, 1.05, 0.5, 3],
    ['rocker', -407.2, 1801, 0.3, 0.7, 1], ['rocker', -400.4, 1798.6, 1.3, 0.2, 2], ['logs', -402.6, 1801.6, 0.6, 0.4, 0]]) },
];

const run = (h, wide, kind, ...points) => points.slice(1).map((to, i) => ({ a: points[i], b: to, wide, h, kind }));
/** Hedges and rows of bushes, from a to b. How high they are is a guess after their shadows. */
export const HAGA_PLAY_HEDGES = [
  // Residenset: low clipped hedges along the southern edge of the lawns, a bush that flowers yellow south of the path
  ...run(0.7, 0.6, 'hedge', [-421.2, 155.4], [-414.8, 157.4]), ...run(0.7, 0.6, 'hedge', [-410.4, 158.5], [-404.2, 160.2]), ...run(1.5, 1.8, 'shrubs', [-411.9, 160.9], [-410.1, 161.4]),
  // Annedal: the hedge between the houses and the playground, and bushes round its north end; the hedges along its west side are the survey's
  ...run(1.2, 1.4, 'hedge', [-420, 1784.6], [-412.6, 1789]),
  ...run(1.8, 1.8, 'shrubs', [-442.6, 1773], [-439.4, 1771.2], [-435.4, 1775]),
];
