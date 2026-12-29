// The flats between Guldringen and Påvelund, x -4960 to -4500, z 5168 to 5720 (pipeline/guldringen-west.json, by far_houses.py in public/data/far-houses.json): the western half of Guldringen, three storeys behind open galleries, 1965 to 1968;
// Beryllgatan's six blocks round a yard each, 1969, of concrete with red and grey stone in level bands, each with one corner higher and on pillars; their parking decks, food hall and school; four slabs of four storeys; and the last villas of Påvelund.
// Outlines and eaves are the city's survey, roofs, stairs and solar cells its aerial photo of 2025, walls the city museum's survey of modern Gothenburg. What is a guess: docs/reference/grimmered.md.
import { INDUSTRY, LAMELLA, PLAIN, WOOD } from '../styles.js';
import DOORS from './beryllgatan-doors.js';
import { giveDoors } from './entrances.js';
import { all, houseAt, nameLooks, settleHouses } from './settle.js';
import { settleVillas } from './hagen-west.js';

const WHITE = '#e9e9e4', POST = '#8d9190', YELLOW = '#dfc27c', SCREEN = '#8f7f7d', CREAM = '#e4d9b4', SHADE = '#3b3c3c';
const RED = '#735d58', GREY = '#cfc3b0'; // the stone in the concrete of Beryllgatan
const SOUTH = [0.555, -0.832]; // the way the balconies of the slabs look, east and north

/** The side of a house with its galleries, whose middle is `near`, [east, north], and stairs `at` these parts of its length; and the other side, with a balcony from end to end. As in grimmered-flats.js. */
const front = (near, at) => ({ near, parts: [{ from: 0, upto: 1, gallery: WHITE, post: POST, screen: SCREEN, ways: at }, { from: 0, upto: 1, spiral: WHITE, at }] });
const back = (near) => ({ near, parts: [{ from: 0, upto: 1, gallery: WHITE, doors: 0, post: POST }] });
const gallery = (fronts, turn) => ({ style: LAMELLA, walls: [YELLOW], gable: CREAM, plain: 1, sober: 1, roof: 'gabled', pitch: 0.16, eaves: 0.2, felt: '#687278', pasted: 1, lights: 0, stack: 0, dress: { fronts }, ...(turn && { turn }) });

const beryll = { style: LAMELLA, walls: [RED], sober: 1, bands: { col: GREY, from: 0.36, to: 0.73, ground: 1 }, stack: 0, lights: 0 };
const NORTHEAST = [0.837, 0.547], NORTHWEST = [-0.547, 0.837]; // the free sides of the raised corners, east and north
/** Those corners: the bottom of what hangs there, `deep` metres in, the pillars under its edge, and three rows of windows with a grey field between each two. */
const corner = [[NORTHEAST, 7.4], [NORTHWEST, 8.3]].flatMap(([to, deep]) => [
  { kind: 'underside', to, hex: '#b5aea3', deep }, { kind: 'pillars', to, hex: '#b5aea3', out: -0.35, r: 0.2, step: 4.7, top: 0.05 },
  { kind: 'bands', to, wall: RED, rows: [1.5, 4.27, 7.04], h: 1.1, a: 0, b: 0, group: [2, 0.75, 2], fill: '#e6dac5', sash: '#e2ddd2' },
]);

/** Solar cells of the preschool, on the slopes towards its yard: the corners, and how many panels up the slope and along it. */
const PRESCHOOL = [
  [[-4623.4, 5519.9], [-4614.0, 5513.4], [-4616.2, 5509.8], [-4625.9, 5515.8], 4, 7], [[-4613.6, 5513.2], [-4606.8, 5508.6], [-4609.0, 5504.4], [-4615.8, 5509.2], 4, 5],
  [[-4600.4, 5516.0], [-4599.2, 5518.1], [-4596.0, 5515.4], [-4597.1, 5513.6], 2, 2], [[-4598.6, 5519.0], [-4592.1, 5528.8], [-4588.9, 5526.0], [-4595.2, 5516.5], 4, 7],
  [[-4591.9, 5529.5], [-4585.6, 5538.8], [-4582.2, 5536.0], [-4588.5, 5526.8], 4, 7],
].map(([p, q, r, s, rows, cols]) => ({ at: [p, q, r, s], rows, cols, fill: [0.94, 0.96] }));

/** Solar cells, x and z, on the inner slopes of a block whose ridge runs along `turn`: five fields on each wing. */
function cells([e1, r1, c2, e2, half]) {
  const fields = [];
  for (const [a, b, next] of [[e1, r1, c2], [r1, c2, e2], [e2, c2, r1]]) {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
    const turned = (next[0] - b[0]) * d[1] < (next[1] - b[1]) * d[0] ? -1 : 1, m = [turned * d[1], -turned * d[0]]; // m: towards the yard
    const at = (s, o) => [a[0] + d[0] * s + m[0] * o, -a[1] - d[1] * s - m[1] * o];
    const inner = a === r1 ? [half, L - half] : [0, L - half], step = (inner[1] - inner[0]) / 5.6;
    for (let i = 0; i < 5; i++) {
      const s = inner[0] + step * (i + 0.8), w = 2.1 * turned; // counter-clockwise from above
      fields.push({ at: [at(s - w, half - 1.2), at(s + w, half - 1.2), at(s + w, half - 4.4), at(s - w, half - 4.4)], rows: 3, cols: 6, fill: [0.72, 0.72] });
    }
  }
  return fields;
}

const deck = (cap) => ({ style: INDUSTRY, plain: 1, blind: 1, gable: SHADE, walls: [SHADE], roof: 'flat', cap, board: 1.1, noPlant: 1, paved: 1, street: 1 });
const shop = (wall) => ({ style: INDUSTRY, walls: [wall], plain: 1, roof: 'flat', cap: '#d9d9d4', stack: 0 });

/** Middle of each block of Beryllgatan, x east and z south in metres, and where its ridge runs, metres east and north, and half its width. */
const TURNS = [
  [-4671.1, 5472.4, [[-4628.6, -5485.0], [-4666.5, -5427.5], [-4709.9, -5456.3], [-4672.0, -5513.8], 6.45]], [-4748.3, 5523.6, [[-4705.9, -5536.2], [-4743.8, -5478.7], [-4787.1, -5507.5], [-4749.3, -5565.0], 6.45]],
  [-4825.6, 5574.9, [[-4783.1, -5587.4], [-4821.0, -5529.9], [-4864.4, -5558.7], [-4826.6, -5616.2], 6.45]], [-4659.0, 5574.9, [[-4616.6, -5587.5], [-4654.4, -5530.0], [-4697.8, -5558.8], [-4660.0, -5616.4], 6.45]],
  [-4736.2, 5626.2, [[-4693.8, -5638.8], [-4731.7, -5581.3], [-4775.1, -5610.0], [-4737.2, -5667.5], 6.45]], [-4813.5, 5677.4, [[-4771.1, -5690.0], [-4809.0, -5632.5], [-4852.4, -5661.3], [-4814.5, -5718.8], 6.45]],
];

const { LOOKS, named } = nameLooks('guldringenWest', [
  [-4562.6, 5359.4, gallery([back([-4565.5, -5354.2]), front([-4559.4, -5364.4], [0.085, 0.437, 0.766])])],
  [-4523.1, 5377.7, gallery([front([-4531.8, -5372.3], [0.783, 0.492, 0.235]), front([-4492.2, -5365.3], [0.68]), back([-4499.2, -5378.1]), back([-4530.6, -5386.8])], [[-4559.5, -5398.5], [-4502.9, -5360.9], [-4488.6, -5382.8], 6.6])],
  [-4605.7, 5424.8, gallery([front([-4609.2, -5397.9], [0.452]), front([-4596.8, -5431.0], [0.769, 0.323]), back([-4621.8, -5391.1]), back([-4610.9, -5432.3])], [[-4606.3, -5388.5], [-4624.4, -5400.4], [-4583.3, -5462.9], 6.6])],
  [-4547.4, 5447.9, gallery([back([-4548.4, -5423.1]), front([-4561.0, -5416.1], [0.757]), back([-4538.1, -5454.7]), front([-4553.0, -5456.5], [0.772, 0.509, 0.21])], [[-4544.6, -5413], [-4564.8, -5426.2], [-4526.3, -5484.9], 6.6])],
  [-4551.2, 5502.4, gallery([front([-4555.9, -5493.4], [0.733, 0.293]), front([-4530.3, -5517.7], [0.494]), back([-4562.6, -5505.6]), back([-4529.0, -5532.0])], [[-4579.9, -5468.1], [-4538.6, -5530.8], [-4520.7, -5518.9], 6.6])],
  ...TURNS.map(([x, z, turn]) => [x, z, { ...beryll, roof: 'gabled', hips: 1, pitch: 0.16, eaves: 0.25, felt: '#4c5a64', pasted: 1, turn, cells: cells(turn), balcony: { cols: [RED], every: 3, from: 0, into: 1.3, low: 1 } }]),
  ...all({ ...beryll, roof: 'flat', cap: '#6b7880', noPlant: 1, blind: 1, gable: RED, hangs: 1, art: corner }, [[-4668.4, 5425.0], [-4745.8, 5476.3], [-4823.1, 5527.4], [-4656.4, 5527.6], [-4733.7, 5578.8], [-4810.9, 5630.1]]),
  ...all(deck('#d9d7d0'), [[-4704.3, 5404.6]]), ...all(deck('#b4b0a8'), [[-4785.9, 5458.6]]),
  ...all(shop('#b7a48f'), [[-4637.9, 5340.7]]), ...all(shop('#cfc9bd'), [[-4509.4, 5575.9]]), ...all(shop('#c9c4b8'), [[-4498.8, 5226.1], [-4522.1, 5237.1], [-4504.4, 5251.9]]),
  ...all({ style: LAMELLA, walls: ['#e6dcbd'], plain: 1, roof: 'hipped', pitch: 0.12, felt: '#c9d3d3', pasted: 1, stack: 0, lights: 0, balcony: { to: SOUTH, cols: ['#c8ccca'], every: 2, min: 5, from: 1 } }, [[-4934.9, 5504.1], [-4898.1, 5479.6], [-4939.2, 5528.0], [-4922.6, 5577.5]]),
  ...all({ style: PLAIN, walls: ['#dcdcd6'], roof: 'flat', cap: '#e4e6e4', noPlant: 1 }, [[-4920.0, 5493.3], [-4923.9, 5522.8], [-4908.9, 5569.7]]), // stairs and lifts
  ...all({ style: WOOD, walls: ['#d9c9b4'], roof: 'gabled', pitch: 0.3, felt: '#b06a42', pasted: 1, turn: [[-4579.8, -5537.5], [-4604.2, -5500.8], [-4627.2, -5516.2], 7.6], cells: PRESCHOOL }, [[-4602.4, 5516.0]]),
  ...all({ style: PLAIN, walls: ['#8b8378'], roof: 'gabled', pitch: 0.25 }, [[-4523.9, 5487.0], [-4513.2, 5540.7], [-4649.4, 5500.8], [-4635.1, 5606.9], [-4712.3, 5658.1], [-4803.9, 5603.4], [-4726.7, 5552.1]]),
]);
export { LOOKS };
const RAISED = named.filter(([, , look]) => LOOKS[look].hangs);

// Villas: [x, z of the middle in metres, the roof in the words of gables.js].
const VILLAS = [
  [-4941, 5214, ''], [-4948, 5270, 'W Hip'], [-4921, 5183, 'Hip'], [-4819, 5321, 'Hip'], [-4834, 5209, 'W Hip'], [-4789, 5261, 'W Hip'], [-4761, 5263, 'W Hip'], [-4959, 5188, ''], [-4894, 5193, 'U@-4:2.4 U@4:2.4'], [-4873, 5194, ''],
  [-4855, 5198, ''], [-4887, 5220, ''], [-4919, 5237, ''], [-4915, 5263, ''], [-4884, 5246, ''], [-4954, 5243, 'W'], [-4861, 5233, 'W'], [-4841, 5259, ''], [-4871, 5283, ''], [-4842, 5299, ''], [-4811, 5198, 'V'], [-4782, 5207, ''],
  [-4764, 5230, 'W'], [-4819, 5232, 'W'], [-4740, 5216, ''], [-4734, 5235, ''], [-4733, 5255, ''], [-4736, 5274, ''], [-4813, 5280, 'W'], [-4784, 5298, 'W'], [-4759, 5313, ''], [-4775, 5324, ''], [-4790, 5336, ''], [-4806, 5347, ''],
  [-4898, 5292, ''], [-4918, 5294, 'W'],
];
// In the form of grimmered-panels.js.
const PANELS = [
  [-4855, 5198, '-3.8:6.2,0.2:4.7 -1:5.6,-5.2:-2.6 -4.6:-2,-5:-1'], [-4915, 5263, '-6.8:6,0.4:4.4 -6.8:6,-4.4:-0.4'], [-4819, 5232, '-8:0,-4.2:-1'],
];

const within = (x, z) => x > -4968 && x < -4715 && z > 5168 && z < 5372;

/** Sets looks, roofs, walls, panels and the doors of Beryllgatan. Comes before grimmered-annexes.js. Returns how many houses it found. */
export function settle(buildings, chance) {
  for (const b of buildings) if (b.mh && !b.look) b.look = houseAt(RAISED, b.r[0])?.[2]; // settleHouses leaves out what stands on nothing
  return settleHouses(buildings, named, LOOKS) + settleVillas(buildings, chance, { villas: VILLAS, panels: PANELS, within }) + giveDoors(buildings, DOORS);
}
