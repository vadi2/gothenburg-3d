// Positivgatan, Fiolgatan and Altplatsen, x -3345 to -3000, z 5147 to 5595 (T57): three of the twelve-storey houses under pagoda roofs of 1961 and 1962 (Lars Sjölander), two of the ten Lösgommarna of 1960 (GAKO), Frölundaskolan
// of 1962 to 1964 (John Snis), Nya Altplatsen of 2024, the care home and the terraces of coloured houses west of the road. Outlines and heights: the city's survey (pipeline/far/positivgatan.json), but the gabled homes of two floors all get 6.3 m; Nya Altplatsen, younger than that, was traced off the
// aerial photo of 2025 and its heights off its shadow. What the walls are like: the city museum's survey of Frölunda and a picture by the builder (looked at only); which of its houses holds what is a guess; the terraces, the care home and the nursery schools: as far as walls show from above, else a guess. docs/reference/frolunda.md
import { LAMELLA, PLAIN } from '../styles.js';
import { tower } from './kaveros.js';
import { lay } from './roof-pieces.js';
import { all, floors, houseAt, nameLooks, settleHouses } from './settle.js';

const RED = ['#8f4f3e', '#894a3a'], SLATE = '#5b6a75', ORANGE = '#cf7a3c';
const rails = (col, more) => ({ cols: [col], every: 3, from: 1, min: 14, ...more });
const base = (wall, more) => ({ style: LAMELLA, walls: [].concat(wall), plain: 1, stack: 0, lights: 0, sober: 1, ...more });
/** Two long sides bent inwards, all in orange sheet, with white windows floor by floor. */
const gomma = { style: LAMELLA, walls: [ORANGE], grounded: 1, roof: 'flat', felt: '#56605f', cap: '#d8d5cc', board: 0.5, stack: 0, bands: { col: '#c56f34', from: 0, to: 0.3 }, balcony: rails('#ecebe6', { every: 2, min: 16 }) };
/** Homes side by side, each under a gable of its own to the street and the garden. */
const gabled = (wall, sheet, more) => base(wall, { roof: 'gabled', pitch: 0.42, sheet, grounded: 1, ...more });
const flat = (wall, felt = SLATE, more = {}) => base(wall, { roof: 'flat', felt, cap: '#d5d6d2', board: 0.3, noPlant: 1, grounded: 1, ...more });
const ridge = (wall, sheet, more) => base(wall, { roof: 'gabled', pitch: 0.28, sheet, grounded: 1, ...more });
const school = (felt, more) => flat(RED, felt, { brick: 1, cap: '#4a5258', ...more });
const store = (wall, felt = SLATE) => ({ style: PLAIN, walls: [wall], roof: 'flat', felt, cap: felt, rim: 0.08, board: 0.15, noPlant: 1 });
const FALU = '#a5402f', GREY = '#a9aca6', WHITE = '#dedcd3', TILED = '#c8623e';
const care = base('#e3d3a4', { roof: 'gabled', pitch: 0.32, tiles: 1, felt: '#cf8154', plain: undefined, balcony: rails('#e6e4dc', { every: 3, from: 0 }) });
const altplatsen = (more) => ({ style: LAMELLA, walls: ['#94503d'], brick: 1, grounded: 1, stack: 0, lights: 0, sober: 1, ...more });

const { LOOKS, named } = nameLooks('positiv', [
  ...floors(12, [[-3251.3, 5220.6, tower('#a3c4ae')], [-3223.2, 5276.4, tower('#a3c4ae')], [-3071.5, 5188.8, tower('#7c878a')]]),
  ...floors(13, all(gomma, [[-3020, 5351], [-3029.6, 5520.7]])),
  // Nya Altplatsen: the bent house and its wing, the tower, and the shop round its foot with a garden on the roof
  ...floors(11, [[-3020.5, 5229.8, altplatsen({ roof: 'gabled', pitch: 0.16, sheet: '#6e4a3e', gable: '#b9b0a2', balcony: rails('#7a4a3c', { every: 2, to: [1, 0], both: 1 }) })]]),
  ...floors(8, [[-3007.5, 5180.2, altplatsen({ roof: 'gabled', turn: [[-3040, -5154.2], [-3019, -5175.5], [-2973.5, -5207.5], 8.6], pitch: 0.42, tiles: 1, felt: '#c4693f', balcony: rails('#e3ddce', { every: 4, to: [-0.6, -0.8] }) })], [-3018.2, 5195.1, altplatsen({ walls: ['#e3ddce'], brick: 0, plain: 1, shut: 1, roof: 'gabled', pitch: 0.36, tiles: 1, felt: '#c4693f' })]]),
  ...floors(1, [[-3018.5, 5224.5, flat('#b9946a', '#b3ada1', { fresh: 1, board: 0.9, cap: '#a4503c', works: [
    // Lawns on both sides of the tower, with low hedges across the western one, and coolers by the bent house
    lay('lawn', -3049.4, 5219, -3037.2, 5241.2), ...[5226.4, 5235.4].map((z) => lay('hedge', -3049, z - 0.2, -3037.4, z + 0.2, 0.7)),
    { at: [-3006.4, 5219.4, -3001.4, 5219.4, -2991, 5234.4, -3006.4, 5234.4], skin: 'lawn', walls: 0.1 }, { at: [-3006.4, 5234.4, -2991, 5234.4, -2998, 5241.2, -3006.4, 5241.2], skin: 'lawn', walls: 0.1 }, { at: [-3000.4, 5219.6, -2998.8, 5221, -2990.8, 5231.4, -2991.6, 5232.6], skin: 'hedge', walls: 0.7 },
    { at: [-3016, 5208.6, -3010.6, 5213, -3014, 5216.6, -3019, 5212.8], skin: 'dark', walls: 0.4 }, lay('light', -3016.6, 5209.8, -3014.2, 5212, 1.3), lay('light', -3015.6, 5213.4, -3013.4, 5215.6, 1.3)] })]]),
  // The nursery school in the park, the terraces' gardens in the west
  ...floors(2, [[-3115.6, 5219.3, flat('#cfd3d2', '#d5dadb', { fresh: 1, solar: { at: [[-3137, 5212.5, -3106, 5212.5, 9], [-3107, 5222, -3107, 5236, 9.5]] } })]]), [-3139.1, 5238.2, store('#8a6a55', '#786058')],
  [-3295.8, 5354.4, ridge('#c9b48c', undefined, { tiles: 1, felt: '#cf8750', wings: 1 })],
  // The care home, the link between its houses, and what belongs to it
  ...floors(3, all(care, [[-3132.9, 5297.8], [-3133.8, 5353]])), ...floors(1, [...all(flat('#e3d3a4', '#c08050'), [[-3130.2, 5325.5], [-3120.9, 5325.4], [-3116.6, 5313.4], [-3116.9, 5337.2]]), [-3087.6, 5340.4, store('#8d7060', '#8a6a62')]]),
  ...floors(2, [[-3181, 5288.4, ridge('#d8c79c', undefined, { felt: '#a58a6c', tiles: 1 })]]), [-3181.4, 5350.8, ridge(RED, undefined, { brick: 1, tiles: 1, felt: '#ab6448', solar: { parts: [[-1, 0, 0.05, 0.9, 0.1, 0.9], [1, 0, 0.2, 0.65, 0.1, 0.9]] } })],
  // The terraces: homes with a gable each to the street, under green, red and grey sheet, slate or tiles, and long ones between them
  ...floors(2, [...all(gabled(WHITE, '#7f9a88'), [[-3265.8, 5334.2], [-3256.4, 5334.2]]), ...all(gabled('#d9b98a', TILED), [[-3244, 5343.6], [-3234.4, 5343.6], [-3224.8, 5343.6], [-3215.2, 5343.6]]),
    ...all(gabled(WHITE, '#a8493c'), [[-3266.6, 5365.2], [-3258.6, 5365.2], [-3250.4, 5365.2], [-3242.4, 5365.2]]), [-3231, 5365.2, gabled(GREY, '#3f4550')], ...[[-3222.8, 5365.2], [-3214.8, 5365.2]].map(([x, z]) => [x, z, gabled(GREY, '#7f7a78')])]).map((line) => line.with(3, 63).with(4, 1)),
  ...floors(3, [...all(gabled(RED, SLATE, { brick: 1, pitch: 0.2 }), [[-3267.1, 5501.6], [-3260.3, 5501.6], [-3246.7, 5501.6], [-3231.1, 5501.8], [-3217.4, 5501.8]]), ...all(gabled('#8fa3ad', SLATE, { pitch: 0.2 }), [[-3253.5, 5501.6], [-3239.9, 5501.6], [-3224.3, 5501.8]])]),
  ...floors(2, [...all(gabled(GREY, '#66757f', { pitch: 0.2 }), [[-3245.8, 5569.4], [-3238.6, 5569.4], [-3231.5, 5569.4], [-3224.4, 5569.4]]),
    [-3287.2, 5402.8, ridge(FALU, '#53616b', { wings: 1 })], ...all(ridge(RED, '#7d8c95', { brick: 1 }), [[-3279.6, 5470], [-3229.2, 5478.9]]), [-3239.7, 5539.2, ridge(RED, '#7d8c95', { brick: 1, wings: 1 })],
    ...all(flat(WHITE), [[-3270, 5433.7], [-3218.4, 5434.2], [-3292.5, 5437.8]]), ...all(flat(GREY), [[-3259.8, 5412.5], [-3234, 5408.4], [-3214.9, 5412.8]]), [-3244.2, 5438.2, flat(FALU)]]),
  ...all(store(FALU), [[-3300.6, 5415.2], [-3255.6, 5446.8], [-3248.8, 5446.8], [-3242, 5446.9], [-3235.4, 5446.9], [-3228.6, 5447]]), ...all(store('#9a9d98'), [[-3214.8, 5401.9], [-3215, 5467.2], [-3259.6, 5484.6], [-3218.5, 5549.7]]),
  // Frölundaskolan: the low halls in the north, the long houses in the south, the yellow corner of the 1990s
  ...floors(1, [[-3182.6, 5409.8, school('#55636e')], [-3146.2, 5395.2, school('#a59a93')], [-3103.2, 5397.5, school('#5d6c78')], [-3107.8, 5408, school('#66747f')], [-3081.3, 5394.4, school('#66747f')],
    ...all(school(SLATE), [[-3117.2, 5504.6], [-3111.6, 5488], [-3117.4, 5520]]), [-3118.2, 5530.7, school('#808e9a')]]), [-3160.6, 5508.7, flat('#c5a55f', '#5b6a75', { brick: 1, shut: 1 })],
  ...floors(2, [[-3184.3, 5490.2, ridge(RED, '#868582', { brick: 1, pitch: 0.1 })], [-3170, 5550.6, ridge(RED, '#5d6c78', { brick: 1, pitch: 0.1 })], [-3093.1, 5503.5, ridge(RED, '#566470', { brick: 1, pitch: 0.1 })],
    [-3159.2, 5519.1, flat('#c5a55f', '#a09c94', { brick: 1 })], [-3173, 5515.8, flat('#c9d2d3', '#c4cccc', { seed: 255 })], [-3104.6, 5512, school('#4f5c68', { solar: { at: [[-3104.5, 5494, -3104.5, 5532, 5]] } })]]),
]);
export { LOOKS };

/** The care home's roofs and their solar panels, off the aerial photo of 2025: [x, z, the ridges as words for ../gables.js, fields as in ../panels.js]. The photo leans, so they are moved to where the slopes are on the map. */
const CARE_ROOFS = [
  [-3132.9, 5297.8, 'V[0:13.3] L@-8.4:16.4/0.26 R@-1:16.6/0.26', '-21:-18.7,-9:-14.7 -18.7:-14.4,-10.8:-14.7 -14.4:0.2,-9:-11.3 -14.4:-8.4,-11.3:-14.7 1.5:5,2:14 20.6:28.8,-1.6:-6'],
  [-3133.8, 5353, 'V[0:13.2] L@9.2:15.4/0.28 R@-0.8:16.6/0.26', '-28.5:-25.7,8.7:4 -16.7:-12.5,8.6:3 -12.5:-7.2,6.6:3 -8:1.3,8.6:6.8 1.8:3.4,2.3:-13.8 3.4:5,-1.7:-13.8 15:18,-3.5:-6.9 21:29.2,-1.4:-5.5'],
];

/** Looks for the houses round Positivgatan and Altplatsen. Returns how many were found. */
export function settle(buildings) {
  const found = settleHouses(buildings, named, LOOKS);
  for (const b of buildings) {
    if (LOOKS[b.look]?.style === PLAIN) b.hut = 1; // else no doors: isLow() in ../classify.js
    const roof = houseAt(CARE_ROOFS, b.r[0]);
    if (roof) [, , b.gables, b.solar] = roof;
  }
  return found;
}
