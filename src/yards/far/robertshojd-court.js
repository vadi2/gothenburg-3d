// The court between the two white houses at Robertshöjd, x 5259 to 5332, z -883 to -820 (T67): reddish slabs, two places to play, sheds, a round bed, tables, hedges before the gardens, traced on the
// city's aerial photo of 2025 (CC0) to about half a metre. How high the sheds, the fence and the hedges are, and what one plays on, are guesses. The map has its paths across it: they end at its edge.
const COURT = [
  [5260, -867], [5270, -869], [5279, -870.5], [5290, -874], [5294.5, -875], [5297.5, -871.5], [5301.5, -865], [5302.5, -857], [5304.5, -850.5], [5309.5, -845], [5315.5, -838], [5318.5, -833.3], [5325, -832.5], [5331, -834],
  [5331, -831.5], [5329, -829.5], [5324.5, -824], [5319, -821], [5318, -822.3], [5305.5, -826], [5300.5, -831], [5300, -836], [5296.6, -844.6], [5286.2, -855], [5275, -855.8], [5271.5, -857], [5269, -862], [5260, -863.5]];
const round = (x, z, r, from = 0, to = 24) => Array.from({ length: to - from + 1 - (to - from === 24) }, (_, i) => [+(x + r * Math.cos(((from + i) * Math.PI) / 12)).toFixed(2), +(z + r * Math.sin(((from + i) * Math.PI) / 12)).toFixed(2)]);

export const WALKLESS = [COURT, [[5291, -849], [5295, -844.5], [5297, -846], [5294, -851]]]; // and the end of a path before the fence
export const YARDS = [[[[5292.6, -875.5], [5293.4, -880.3], [5297.6, -880.3], [5299, -876.5], [5297, -872.3]]]]; // before the door in the corner
export const COURTS = [['#87726b', COURT]];
/** What lies on the slabs. */
export const LINES = [
  ['#9b8f83', round(5290, -866.5, 3.9)], ['#9b8f83', round(5276.5, -865, 3.3, 12, 24)], ['#3f4240', [[5273, -865], [5280.4, -865], [5280.4, -862], [5273, -862]]], // sand, and a dark mat
  ['#5a5644', round(5305.4, -838.5, 2.5)], ['#76746d', [[5290.5, -861.5], [5297.5, -860.5], [5299, -853], [5291, -852]]], // the bed, and worn ground round the sandpit
];
export const PAVED = [['#a59f94', [[5268.4, -876.5], [5269.6, -876.8], [5270.7, -869.6], [5269.5, -869.3]], [[5288, -883], [5289.3, -883], [5290.6, -874.4], [5289.3, -874]]]]; // from the doors across the lawn
export const PLAY = [['swings', 5276.7, -864.2, 1.57, 0.5, 1], ['rocker', 5289, -867, 0.6, 0.4, 0], ['sandpit', 5293.2, -854, 0.3, 0.5, 2]];

/** A block from a to b, `wide` and `tall` in m. */
const along = ([ax, az], [bx, bz], wide, tall, colour, ...lift) => [(ax + bx) / 2, (az + bz) / 2, +Math.hypot(bx - ax, bz - az).toFixed(2), wide, tall, +((Math.atan2(az - bz, bx - ax) * 180) / Math.PI).toFixed(1), colour, ...lift];
const spots = ([ax, az], [bx, bz], n) => Array.from({ length: n + 1 }, (_, i) => [ax + ((bx - ax) * i) / n, az + ((bz - az) * i) / n]);
/** A low board, which stops a bike, and above it a rail on posts, one at each corner. */
const fence = (...line) => line.slice(1).flatMap((to, i) => [along(line[i], to, 0.06, 0.55, '#4a4d4b'), along(line[i], to, 0.07, 0.07, '#4a4d4b', 0.95),
  ...spots(line[i], to, Math.ceil(Math.hypot(to[0] - line[i][0], to[1] - line[i][1]) / 2.4)).slice(i ? 1 : 0).map(([x, z]) => [x, z, 0.08, 0.08, 1.02, 0, '#3b3e3d'])]);
/** From end to end, with doors at these parts of its length on the side to the left as one looks from a to b; the plinth and the roof stand out a little. */
const shed = (a, b, wide, doors) => {
  const long = Math.hypot(b[0] - a[0], b[1] - a[1]), [s, t] = [(b[0] - a[0]) / long, (b[1] - a[1]) / long];
  const door = (at) => [-0.55, 0.55].map((d) => [a[0] + s * (at * long + d) + t * (wide / 2 + 0.02), a[1] + t * (at * long + d) - s * (wide / 2 + 0.02)]);
  const wider = (by) => [[a[0] - (s * by) / 2, a[1] - (t * by) / 2], [b[0] + (s * by) / 2, b[1] + (t * by) / 2], wide + by];
  return [along(a, b, wide, 2.3, '#8a7460'), along(...wider(0.08), 0.15, '#6f6c66'), along(...wider(0.5), 0.14, '#5b4c40', 2.3), ...doors.map((at) => along(...door(at), 0.06, 2.05, '#4f463d'))];
};
const table = (x, z, turn) => [[x, z, 2, 0.8, 0.08, turn, '#d9dad6', 0.7], [x, z, 1.5, 0.12, 0.7, turn, '#8b8f8d']];
export const BLOCKS = [
  ...shed([5276, -857.5], [5285, -857], 2.8, [0.17, 0.5, 0.83]), ...shed([5297.8, -844], [5301.2, -835], 2.4, [0.25, 0.75]),
  ...fence([5271.5, -857], [5275, -855.6], [5286, -854.8], [5296.4, -844.4]), ...fence([5300.4, -832], [5305.5, -825.9], [5318, -822.2], [5322.7, -826]),
  ...table(5304.6, -831.8, 40), ...table(5306.6, -831.2, 40), ...table(5315.8, -825.6, 80), [5302.3, -845.6, 1.8, 0.45, 0.45, -35, '#d9dad6'],
];
export const HEDGES = [
  [[5281, -878], [5288, -879.6]], [[5297.4, -873.6], [5301.5, -866.5]], [[5302.5, -868.2], [5306, -870.2]], [[5303.5, -865], [5308.5, -857]], [[5305.8, -855.5], [5310.6, -848.7]], [[5312.3, -846.6], [5318.5, -837]],
];
