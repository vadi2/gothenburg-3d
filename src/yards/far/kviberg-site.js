// The building ground north of the new estate at Kviberg (T68), off the city's aerial photo of 2025 (CC0). Its gravel is SITE in ../kortedala-yards.js.
import { WEEDS, ragged } from '../kortedala-yards.js';

export const COURTS = [['#857b5e', WEEDS]];
/** What grows greener in the middle of the dry grass. */
export const LINES = [['#6d6c49', ragged([[4291, -3022], [4300, -3026], [4311, -3024.5], [4312, -3016], [4303, -3013], [4294, -3013]], 0.8)]];

/** What fills the outline `ring`: things of long x wide x tall m side by side, turned by `turn` degrees, each in one of the colours. Those at the edge stop a bike. */
const heap = (ring, [long, wide, tall], turn, colours) => {
  const a = (turn * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a), luck = (i, j, k) => { const v = Math.sin(i * 12.9898 + j * 78.233 + k * 37.719) * 43758.5453; return v - Math.floor(v); };
  const own = ring.map(([x, z]) => [x * c - z * s, x * s + z * c]), us = own.map(([u]) => u), vs = own.map(([, v]) => v), out = [];
  const inside = (u, v) => own.reduce((odd, [x, z], i) => { const [p, q] = own[(i + 1) % own.length]; return (z > v) !== (q > v) && u < x + ((p - x) * (v - z)) / (q - z) ? !odd : odd; }, false);
  const at = (u, v) => [u * c + v * s, -u * s + v * c];
  for (let j = 0, v = Math.min(...vs) + wide / 2; v < Math.max(...vs); v += wide * 1.06, j++) {
    for (let i = 0, u = Math.min(...us) + long * (0.5 + 0.4 * luck(j, 0, 5)); u < Math.max(...us); u += long * 1.05, i++) {
      if (!inside(u, v)) continue;
      const edge = [[long, 0], [-long, 0], [0, wide], [0, -wide]].some(([p, q]) => !inside(u + p, v + q));
      out.push([...at(u + long * 0.06 * (luck(i, j, 1) - 0.5), v), long, wide, tall * (0.9 + 0.2 * luck(i, j, 2)), turn + 7 * (luck(i, j, 3) - 0.5), colours[Math.floor(luck(i, j, 4) * colours.length)], ...(edge ? [] : [0])]);
    }
  }
  return out;
};
const WHITE = ['#dedfdc', '#d3d6d4', '#e4e4e0', '#c5cbc8'], PALE = ['#a9b9ab', '#93ab98', '#cdd3ce'], OCHRE = ['#8f8265', '#998b6c', '#857a60'], ROLLS = ['#a3a392', '#8f9583', '#989b8a', '#b0a98c'], TAN = ['#b39560', '#bd9f6a', '#a98c5a'], DARK = ['#4a555c', '#5b666b', '#434d55', '#6d7779', '#3f6b45'];
/** The store beside the sports ground (its gravel is in ../kviberg-grounds.js): white sacks, stacks and rolls. Outlines and colours off the photo, what they are and how high is a guess. */
const STORE = [
  ...heap([[4393, -5035], [4406.5, -5040], [4407.5, -5035]], [0.9, 0.9, 1], -18, PALE), ...heap([[4393, -5034.8], [4407.5, -5035], [4408.8, -5031], [4407.5, -5028.5], [4412, -5027.5], [4413.3, -5023.5], [4406, -5017.2], [4399, -5022.5], [4398.5, -5025], [4393, -5028]], [0.9, 0.9, 1], -18, WHITE),
  ...heap([[4416, -4992.5], [4420.5, -4991], [4424, -4988], [4427, -4980], [4412, -4975.8], [4410.5, -4982.5], [4413, -4987], [4414.5, -4988]], [0.9, 0.9, 1], 16, WHITE),
  ...heap([[4369.5, -5029], [4379.5, -5031], [4376.8, -5015], [4367.2, -5016]], [2.5, 1.1, 1.1], -7, OCHRE), ...heap([[4396.5, -4977.5], [4405, -4979.5], [4405.5, -4973], [4397, -4970.8]], [1.4, 1.6, 1.2], 14, TAN),
  ...heap([[4404, -5011], [4414, -5011], [4419, -5002], [4421.5, -4993], [4410, -4992], [4407, -5000]], [2.7, 1.2, 1.1], 82, ROLLS), ...heap([[4409, -5014], [4416, -5015.5], [4417, -5012.7], [4409, -5011.7]], [1.5, 1.4, 1], 12, TAN),
  ...heap([[4380.6, -4989], [4388.5, -4990.5], [4394.5, -4971], [4388, -4970.8]], [2.4, 1.3, 1.2], 14, DARK),
];

/** What is kept on the building ground north of the estate: a container, a workmen's hut in two parts, planks, sacks, drums, pipes. Places and colours off the photo, heights are guesses. */
export const BLOCKS = [
  [4254.5, -3051, 6.4, 2.5, 2.6, 90, '#4a4f54'], [4274.5, -2992.9, 6, 2.9, 2.7, 0, '#b98a80'], [4274.5, -2989.9, 6, 2.9, 2.6, 0, '#4189a8'], [4258.4, -3046.2, 2.6, 2.2, 1.1, 10, '#5a5c86'],
  [4294.6, -3045.5, 4, 1.1, 0.6, 0, '#a58f69'], [4294.6, -3042.4, 4, 1.1, 0.4, 0, '#a58f69'], [4269.2, -3041.2, 3.2, 2.4, 1.1, 35, '#6d7078'], [4271, -3032.4, 2.6, 2.4, 1, 60, '#2f77a5'],
  [4271.6, -3049, 7, 0.35, 0.35, 42, '#a8a39a'], [4270.7, -3049.9, 6, 0.35, 0.35, 42, '#8f8a82'], [4304.5, -3032.4, 6.5, 0.4, 0.4, -28, '#a8a39a'],
  ...[[4317.3, -3032], [4318.8, -3031.2], [4320.3, -3030.6], [4319, -3029.6], [4320.6, -3029]].map(([x, z]) => [x, z, 1.1, 1.1, 1, -20, '#c9c8c2']),
  ...[[4323.2, -3020.6, '#a83e32'], [4324.4, -3019, '#c9702c'], [4323, -3018.2, '#2f6f98'], [4326.2, -3017.4, '#c7a92e'], [4324.4, -3015.6, '#3d6f94']].map(([x, z, colour]) => [x, z, 1.2, 1.2, 1.1, 15, colour]),
  [4272.4, -3003.1, 1, 1.2, 0.8, 0, '#9d9a92'], [4273.9, -3003.1, 1, 1.2, 0.8, 0, '#9d9a92'], [4270.6, -2970, 2.2, 1.8, 0.9, 0, '#b5b3ab'], [4274.6, -2969.6, 1.2, 1.8, 0.9, 0, '#55585a'],
  ...STORE,
];
