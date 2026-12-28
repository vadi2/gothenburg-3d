// By Frölunda torg, on both sides of the tram, x -3000 to -2720, z 5178 to 5765: the eight orange towers of 1960 by Mandolingatan and Fagottgatan, the long bent house and its neighbours at Saxofongatan, Marconihallen, the small quarter behind it, the block with
// the roofs of sedum by the tram, the first of the towers on Dragspelsgatan. Outlines and heights: the city's survey (pipeline/far/frolunda-torg-east.json). Walls: the city's survey of the district's heritage (Kulturmiljöunderlag Frölunda), building
// colours in OpenStreetMap and the south walls in the city's aerial photo of 2025; roofs: that photo. Guesses: the walls of the block with sedum and of the shops. The boiler house "Tratten" is in ../../landmarks/tratten.js. docs/reference/jarnbrott.md
import { LAMELLA, PLAIN } from '../styles.js';
import { bridge } from './dragspelsgatan.js';
import { garages, rails, works } from './jarnbrott-north.js';
import { all, floors, nameLooks, settleHouses } from './settle.js';

const ORANGE = '#d8955c', PALE = '#dcdad2';
/** "Lösgommarna": point blocks with hollow long sides in orange sheet, windows in ribbons, a strip of white up the middle of the south end. */
const tower = { style: LAMELLA, walls: [ORANGE], plain: 1, grounded: 1, sober: 1, roof: 'flat', felt: '#565f68', cap: '#b9d3cb', stack: 0, foot: [3, '#6c6861'], fields: { col: '#ece6da', at: [[0.36, 0.64]], to: [0.3, -1] } };
const brick = (walls, felt, more) => ({ style: LAMELLA, walls: [walls], brick: 1, grounded: 1, sober: 1, roof: 'gabled', tiles: 1, pitch: 0.4, felt, ...more });
const quiet = { style: LAMELLA, walls: ['#8f6440'], grounded: 1, sober: 1, roof: 'gabled', pitch: 0.36, sheet: '#c6cdd0', stack: 0, balcony: rails('#d8dcdc', { to: [0.8, -0.8] }), boxes: { sill: 0.6, bay: 12, wide: 2, col: '#b9c1c5' } };
const sedum = (felt, more) => ({ style: LAMELLA, walls: ['#d7d3c8'], grounded: 1, sober: 1, fresh: 1, roof: 'flat', felt, cap: '#4d4b48', noPlant: 1, stack: 0, balcony: rails('#c9cbc9'), ...more });

/** The long bent house: orange tiles on one side of the ridge, dark brown on the other, which is the outer one in its western arm and that of the yard in its southern one. */
const BROWN_SIDE = { col: '#64473a', at: [[-2845, 5135], [-2868, 5165], [-2880, 5195], [-2845, 5222], [-2810, 5232], [-2775, 5228]] };

const { LOOKS, named } = nameLooks('frolundaTorgEast', [
  ...floors(13, all(tower, [[-2989.6, 5290.2], [-2935.1, 5319.8], [-2878, 5356.7], [-2958.7, 5392.4], [-2903.4, 5421.4], [-2995.1, 5458.1], [-2940, 5487], [-2976.3, 5550.6]])),
  // Saxofongatan: the long bent house of red and yellow brick, the short one beside it, the one of seven floors in the bend, clad in sheet
  ...floors(3, [...all(brick('#a5644a', '#c0714d', { roof: 'hipped', bend: 1, felt: '#cf8258', sheetBy: BROWN_SIDE, boxes: { col: '#8d4f44', every: 11, sill: 1.2, to: [0.1, 1] }, wells: { col: '#cba768', every: 17, brick: 1 }, balcony: rails(PALE, { to: [-0.5, -0.9] }) }), [[-2818.2, 5182.6]]), ...all(brick('#a9694d', '#9c614b', { balcony: rails(PALE, { to: [0, -1] }) }), [[-2919.4, 5197.1]])]),
  ...floors(7, all({ style: LAMELLA, walls: ['#e2ded2'], grounded: 1, sober: 1, roof: 'flat', felt: '#dfe3e2', cap: '#c9cdcc', stack: 0, noPlant: 1, balcony: rails('#c98a5a', { every: 2, to: [-1, 0.3] }) }, [[-2788.3, 5190.6]])),
  // The quarter behind the ice hall: four floors and an attic under pale sheet
  ...floors(4, all(quiet, [[-2801.6, 5539.1], [-2770.8, 5559.8], [-2787.4, 5596.6], [-2838, 5557.4], [-2869.6, 5604.9]])),
  // The block by the tram: a hall and flats round a yard, all under sedum
  ...floors(5, [[-2977.2, 5627.3, sedum('#7d7a3c')], [-3009.2, 5678.4, sedum('#745238')], [-2993.8, 5656.4, sedum('#745238')]]),
  // The first "Kommandobrygga" of 1961: silver sheet, wedge-shaped, twelve floors
  ...floors(12, all(bridge, [[-2908.7, 5762]])),
  // Ice hall, shop, kitchen by the road, garages
  ...all(works('#cfd2d0', '#aab6bb'), [[-2746.1, 5460.4]]), ...all(works('#d5d3cb', '#dadad4'), [[-2755.4, 5296.8]]), ...all(works('#c7c2b6', '#6f7c84'), [[-2798, 5341.6], [-2760.7, 5444.9]]),
  ...all(garages('#9d4b3d', '#a8564a'), [[-2960.2, 5253.4], [-2868.8, 5321.1], [-2816.8, 5372.4], [-2844.2, 5413.6], [-2866.6, 5447.8], [-2948.7, 5572.8], [-2913.4, 5572.8]]), ...all(garages('#7b7f80', '#4f5c67'), [[-2918.2, 5245.9], [-2875.3, 5276.9], [-2852.8, 5293.9], [-2787.7, 5384.1], [-2844.4, 5469.7], [-2915.7, 5286.2]]),
  ...all({ style: PLAIN, walls: ['#7b5a42'], roof: 'flat', felt: '#8c979d', cap: '#5d6266', board: 0.2, noPlant: 1 }, [[-2915.9, 5186.4], [-2820, 5532.6], [-2766.8, 5539.2], [-2743.2, 5536.4], [-2852.8, 5581.7], [-2820.3, 5569.2], [-2773.9, 5579.3], [-2849.2, 5612.3], [-2806.8, 5607.9], [-2840.6, 5590], [-2788.4, 5577.1]]),
  ...all({ style: PLAIN, walls: ['#8f6440'], blind: 1, gable: '#8f6440', roof: 'flat', felt: '#aeb6ba', cap: '#aeb6ba', noPlant: 1, shut: 1 }, [[-2843.8, 5553.4], [-2825.3, 5551.9], [-2804.4, 5545.8], [-2838.3, 5571.3], [-2875.2, 5600.9], [-2869.8, 5618.8], [-2856.8, 5599.4]]),
]);
export { LOOKS };

/** Looks and roofs east of Frölunda torg. */
export const settle = (buildings) => settleHouses(buildings, named, LOOKS);
