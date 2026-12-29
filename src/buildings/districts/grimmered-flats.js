// The flats south of the works: the eastern half of Guldringen, 1965 to 1968, three storeys behind open galleries with winding stairs, and the long house south-east of it that winds round its yards,
// with another round a yard of its own, their parking decks, sheds and the preschool: x -4520 to -4160, z 5300 to 5780 (pipeline/grimmered-flats.json, by far_houses.py in public/data/far-houses.json).
// Outlines and eaves are the city's survey's, colours of most roofs and where the stairs stand its aerial photo's of 2025. Galleries, stairs and yellow boards at Guldringen: the city museum. What is a guess: docs/reference/grimmered.md.
import { INDUSTRY, LAMELLA, PLAIN, WOOD } from '../styles.js';
import { all, nameLooks, settleHouses } from './settle.js';

const WHITE = '#e9e9e4', POST = '#8d9190', YELLOW = '#dfc27c', SCREEN = '#8f7f7d', CREAM = '#e4d9b4', CONCRETE = '#b4b0a8', SHADE = '#3b3c3c', PALE = '#8b9aa0';

/** The side of a house with its galleries, whose middle is `near`, [east, north], and stairs `at` these parts of its length; and the other side, with a balcony from end to end. */
const front = (near, at) => ({ near, parts: [{ from: 0, upto: 1, gallery: WHITE, post: POST, screen: SCREEN, ways: at }, { from: 0, upto: 1, spiral: WHITE, at }] });
const back = (near) => ({ near, parts: [{ from: 0, upto: 1, gallery: WHITE, doors: 0, post: POST }] });
/** Its roof reaches over the galleries. `turn`: where the ridge of a bent one runs, metres east and north, and half its width. */
const gallery = (fronts, turn) => ({ style: LAMELLA, walls: [YELLOW], gable: CREAM, plain: 1, sober: 1, roof: 'gabled', pitch: 0.16, eaves: 1.4, felt: '#5f696b', pasted: 1, lights: 0, stack: 0, dress: { fronts }, ...(turn && { turn }) });

/** A box of sheet on the ridge for the plant: its middle, x east and z south, how it is turned, in degrees, and its colour: dark ones on the long house, pale ones on the other. */
const plant = ([x, z, turn, hex = '#5d6468']) => {
  const a = (turn * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
  return { ring: [[-2.6, -1.9], [2.6, -1.9], [2.6, 1.9], [-2.6, 1.9]].flatMap(([u, v]) => [x + u * c - v * s, -z + u * s + v * c]), h: 11.6, wall: hex, gable: hex, blind: 1, cap: hex, noPlant: 1 };
};
/** The `floor` of these, and of the eastern deck, is set by hand in the list: the game's ground lies up to 4 m higher at their southern ends, where the city's survey has it level. Once it is right, `floor` and `exact` can go, and `floor` in FLATS_DECKS.
 * The houses that wind round their yards: yellow brick on a pale foot and balconies with red fronts, as on a photo of the Freja school from the air; hips at the ends too. Dark felt on the roof, smooth in the photo of 2025. Where each balcony is, is a guess. */
const court = (turn, rooms) => ({ style: LAMELLA, walls: ['#dcb063'], brick: 1, foot: [0.9, '#d6d1c4'], sober: 1, roof: 'gabled', hips: 1, pitch: 0.2, eaves: 0.45, felt: '#565a5c', pasted: 1, lights: 0, stack: 0, turn, tower: rooms.map(plant), balcony: { cols: ['#ad5f4e'], every: 3, from: 1 } });

const deck = (col, cap = CONCRETE) => ({ style: INDUSTRY, plain: 1, blind: 1, gable: SHADE, walls: [SHADE], roof: 'flat', cap, board: 1.1, deck: [col], noPlant: 1, paved: 1, street: 1 });
const deckHigh = deck('#a59f99', '#d9d7d0'), deckLow = deck('#a89a94');
const school = (turn) => ({ style: WOOD, walls: ['#b8b3a5'], roof: turn ? 'gabled' : 'hipped', pitch: 0.36, felt: '#5a646e', pasted: 1, ...(turn && { turn }) });
const shelter = { style: PLAIN, walls: ['#6d5a4a'], roof: 'gabled', pitch: 0.3 }, bins = { style: PLAIN, walls: ['#8a7f76'], roof: 'flat' };

/** Middle of each, x east and z south in metres, and its look. */
const { LOOKS, named } = nameLooks('grimmeredFlats', [
  [-4468.5, 5343.4, gallery([back([-4491.3, -5315.4]), front([-4491.7, -5326.9], [0.747, 0.372]), front([-4448.0, -5349.8], [0.314, 0.606, 0.895]), back([-4441.4, -5340.4])], [[-4516.7, -5330.0], [-4466.4, -5312.3], [-4423.1, -5377.9], 5.35])],
  [-4449.1, 5407.2, gallery([front([-4444.6, -5399.2], [0.836, 0.588, 0.3]), back([-4456.5, -5400.6]), back([-4444.6, -5435.4]), front([-4434.2, -5441.3], [0.521])], [[-4471.6, -5368.0], [-4429.5, -5431.8], [-4449.3, -5444.9], 5.35])],
  [-4392.1, 5434.2, gallery([back([-4387.6, -5422.1]), front([-4399.5, -5423.5], [0.084, 0.353, 0.627, 0.903]), front([-4390.0, -5468.2], [0.567]), back([-4379.6, -5474.1])], [[-4418.4, -5385.2], [-4368.8, -5460.5], [-4400.9, -5481.8], 5.35])],
  [-4475.4, 5488.9, gallery([back([-4478.4, -5484.4]), front([-4472.4, -5493.4], [0.754, 0.537, 0.231])])],
  [-4432.9, 5503.1, gallery([back([-4430.0, -5507.5]), front([-4435.9, -5498.6], [0.112, 0.605])])],
  [-4355.4, 5602.4, court([[-4312.1, -5651.3], [-4279.0, -5701.6], [-4224.9, -5665.8], [-4271.0, -5595.8], [-4310.0, -5621.7], [-4333.3, -5586.4], [-4294.2, -5560.5], [-4331.9, -5503.3], [-4396.9, -5546.3], [-4367.7, -5590.7], [-4402.8, -5613.9], [-4431.9, -5569.4], [-4486.0, -5605.3], [-4444.5, -5668.4], 6.45], [[-4446.5, 5578.5, 33], [-4402.5, 5611.5, 33], [-4470.3, 5625.3, -57]])],
  [-4383.2, 5720.5, court([[-4336.0, -5739.5], [-4379.0, -5767.9], [-4425.0, -5697.9], [-4382.0, -5669.6], 6.45], [[-4400, 5679.5, 33, PALE], [-4401, 5735, -57, PALE], [-4353.3, 5749.3, 33, PALE]])],
  ...all(deckHigh, [[-4349.6, 5421.4]]),
  ...all(deckLow, [[-4285.2, 5508.1], [-4207.4, 5610.9]]),
  ...all(bins, [[-4265.9, 5543.6], [-4399.9, 5358.9], [-4186.6, 5666.4]]),
  ...all(shelter, [[-4438.2, 5606.6], [-4360.5, 5555.6], [-4328.9, 5560.9], [-4446.7, 5633.4], [-4252.9, 5653.4], [-4265.0, 5628.4], [-4299.3, 5638.5], [-4386.5, 5686.9], [-4401.2, 5697.4], [-4385.2, 5733.7], [-4355.9, 5730.7], [-4350.1, 5725.4], [-4335.9, 5682.6], [-4311.2, 5683.6]]),
  ...all(school([[-4340.1, -5666.1], [-4360.3, -5679.3], [-4341.7, -5707.6], 7]), [[-4352.9, 5685.8]]),
  ...all(school(), [[-4330.2, 5665.4]]),
]);
export { LOOKS };

export const settle = (buildings) => settleHouses(buildings, named, LOOKS);
