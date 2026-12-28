// The car works at Torslanda, by the western edge of the city's ground: halls of 200 to 400 m, the paint shops, offices, parking decks and yards, x -6592 to -5880, z -3090 to 0 (T52).
// Outlines and heights: the city's survey (pipeline/far/car-works.json). It cuts the largest halls across; those, the decks and the parts of the head office are traced on the city's aerial photo of 2025 (car-works-by-hand-houses.json),
// from which all roofs are read, and the heights of what the survey lacks from the shadows there. Walls and doors are a guess. The ground: src/yards/far/car-works.js. docs/reference/car-works.md
import { INDUSTRY, MODERN } from '../styles.js';
import { DECK } from './backa.js';
import { all, nameLooks, settleHouses } from './settle.js';

const PALE = '#cfd3d1', WHITE = '#e2e5e2', GREY = '#a3abae', STEEL = '#8b979e';

const hall = (wall, felt, more) => ({ style: INDUSTRY, walls: [wall], brick: 0, roof: 'flat', felt, cap: STEEL, noPlant: 1, blind: 1, gable: wall, ...more });
const office = (wall, felt, more) => hall(wall, felt, { style: MODERN, blind: 0, gable: undefined, ...more });
const ridged = (wall, sheet, pitch) => ({ style: INDUSTRY, walls: [wall], brick: 0, roof: 'gabled', pitch, sheet, noPlant: 1, stack: 0, blind: 1, gable: wall });

/** x east and z south of the middle in metres, and the look. */
const { LOOKS, named } = nameLooks('carWorks', [
  // The long halls: the body and paint shops, the hall beside them, the one in the south
  ...all(hall(PALE, '#d3d6d2'), [[-6478.4, -2499.9], [-6527.2, -2427.7], [-6455, -2427.2], [-6190.9, -2530.9], [-6233, -1913.3]]),
  // The two halls of the logistics park at Halvorsäng, outlines from OpenStreetMap, the second younger than the photo of 2025, and the darker strip that stands higher at the first one's end
  ...all(hall(PALE, '#dfe2df'), [[-6099.1, -389.1], [-6300.6, -369.7]]), [-5982.3, -306.1, hall(PALE, '#59626b')],
  // Strips a little higher than the roof round them
  ...all(hall(WHITE, '#dfe2df'), [[-6563.4, -2524], [-6490.9, -2524], [-6419.2, -2531.9], [-6263.2, -2560.6], [-6199.9, -2530.8], [-6136.5, -2530.5]]),
  ...all(hall(WHITE, '#e3e6e4'), [[-6160, -2011.8]]),
  ...all(hall(PALE, '#dcdfdb'), [[-6483.6, -2798.5], [-6479.5, -2923.2], [-6529.2, -2624.4], [-6532.9, -2563.4], [-6515.9, -2451.6], [-6443, -2450.8], [-6572.6, -2350.9], [-6507.4, -2833.9], [-6529.9, -2802.7], [-6416.9, -2771.9], [-6399.1, -2774.6], [-6385.2, -2786.7], [-6495.6, -2744.6], [-6483.1, -2763.2], [-6451.2, -2759.2], [-6416.4, -2730.7], [-6410.9, -2760.9], [-6399.6, -2751], [-6389.3, -2748.8], [-6385.1, -2757.6], [-6367.6, -2768.7], [-6427.4, -2731.3], [-6503.6, -2678.4], [-6408.1, -2697.8], [-6505.1, -2624.4], [-6452.4, -2638.2], [-6118.1, -2613.3], [-6117.9, -2637.4], [-6090.9, -2608.8], [-6454.2, -2614.6], [-6252.8, -2434.4], [-6411.7, -2091.8], [-6184.4, -1681]]),
  ...all(hall(GREY, '#8d9aa6'), [[-6560.1, -2618.7], [-6072.4, -1713.7]]),
  ...all(hall(GREY, '#b3b1a8'), [[-6157.6, -1942.6]]),
  ...all(hall(GREY, '#a3a69e'), [[-6041.4, -1786.2]]),
  ...all(hall('#b9c4b4', '#b3c0ae'), [[-6072.4, -2004]]),
  // Offices, with bands of windows
  ...all(office(WHITE, '#d9dcd9'), [[-6487, -2838], [-6465.2, -2847.8], [-6499.8, -1901.6], [-6540, -1896.2], [-6117, -2431], [-6479, -2925.8], [-6495.8, -2720.9], [-6488.4, -2702.2], [-6338.8, -2488.1], [-6343.1, -2414.3], [-6536.8, -2351.7], [-6445.4, -2320.2], [-6280.6, -2311.1], [-6467.4, -1684.6]]),
  ...all(office('#c9c8c0', '#d6d6cf'), [[-5991.4, -2409.3], [-5944.8, -2386.3], [-5987.4, -2393.1]]),
  // An office in four parts, dark grey and brown, with plant in rows on the highest, and the one in the quarry's yard
  [-6563.4, -2815.6, office(GREY, '#7d868b')], [-6551.6, -2822.6, office(GREY, '#77746e', { noPlant: 0 })], [-6560.8, -2791.2, office(GREY, '#857d76')], [-6547.7, -2790.7, office(GREY, '#4a6077')],
  ...all(office(GREY, '#5d656c'), [[-6426.2, -893], [-6416.2, -903.6]]),
  [-6391.2, -2365.8, office(WHITE, '#6b4a40', { planted: 1 })], // the low house under sedum by the works' entrance
  // Sheds, tents and stores under a ridge
  ...all(ridged(STEEL, '#454d55', 0.12), [[-6480.8, -3026.1], [-6481.6, -2973.7], [-6476.4, -2679.8], [-6271.6, -2192.8], [-6416.8, -2011.3]]),
  ...all(ridged(GREY, '#b4b7b1', 0.08), [[-6362.4, -2988.6], [-6376.2, -2938.2]]),
  ...all(ridged('#3f7391', '#4a86a8', 0.4), [[-6436.2, -2930.2]]),
  ...all(ridged(WHITE, '#e6e8e5', 0.3), [[-6511.4, -3071.8], [-6075.6, -1931.2], [-6510.8, -913]]),
  ...all(ridged(STEEL, '#777d84', 0.12), [[-6470.8, -853.8]]),
  // Small ones: sheds, pump houses, gatehouses, shelters
  ...all(hall(STEEL, '#77828a', { cap: undefined }), [[-6553.9, -2125.1], [-6458.6, -3041.8], [-6541, -2854.2], [-6414.8, -2847.8], [-6396.4, -2881.4], [-6391.9, -2858.9], [-6394.1, -2877.4], [-6384.9, -2817.7], [-6507.8, -2768.3], [-6416.4, -2794.6], [-6409.3, -2792.2], [-6405.4, -2804.4], [-6477.1, -2735.9], [-6533.8, -2683.4], [-6439.3, -2683.1], [-6435.7, -2699.6], [-6436.5, -2670.2], [-6479.4, -2606.8], [-6399.8, -2607.4], [-6325.9, -2614.7], [-6263.6, -2607.5], [-6199.1, -2608.2], [-6454.3, -2592.2], [-6368.6, -2591.4], [-6335.1, -2587.7], [-6589.9, -2546.7], [-6340, -2568.5], [-6079.1, -2536.2], [-6080.2, -2485.7], [-6079.7, -2508.9], [-6345, -2463.2], [-6262.2, -2452.1], [-6241.5, -2454.6], [-6080.4, -2472.1], [-6070.8, -2465.1], [-6070.8, -2479.8], [-6367.8, -2418.9], [-6252.9, -2420.4], [-6203.1, -2442.3], [-6197.3, -2429.8], [-6075.1, -2430.4], [-6323.1, -2376.7], [-6522, -2318.7], [-6304.5, -2307.3], [-6445.6, -2137], [-6341.3, -2130], [-6585.8, -2125.6], [-6571.8, -2102.8], [-6562.1, -2092.7], [-6550.9, -2104.4], [-6482.9, -2013.3], [-6324.8, -2042.5], [-6484.2, -2002.5], [-6154.9, -1973], [-6453.4, -1943.2], [-6446.9, -1959], [-6557.4, -1902.8], [-6394.7, -1758], [-6491.3, -1671.7], [-6450.7, -1654.3], [-6102.6, -1664.9], [-6102.8, -1671.7], [-6079.6, -1674.2], [-6478.4, -899.6], [-6491.4, -845.8]]),
  // The stairs of the parking decks
  ...all(hall(PALE, '#c9cbc6', { cap: undefined }), [[-6264.1, -2335.7]]),
  // Parking decks
  ...all(DECK, [[-6556.6, -2724.9], [-6231.1, -2299.7], [-6346.9, -2263.7], [-6501.4, -1972], [-6546.2, -1765.9], [-6128.5, -2225.2], [-5976, -2224.7]]),
  // Four pyramids of glass over the head office
  [-6033.4, -2419.2, office('#c9c8c0', '#d6d6cf', { pyramid: { at: [-6033.3, -2419.2], half: 5, rise: 3.6, way: [1, 0] } })], [-6016.6, -2401.7, office('#c9c8c0', '#d6d6cf', { pyramid: { at: [-6016.7, -2401.7], half: 5, rise: 3.6, way: [1, 0] } })], [-5999.1, -2384.7, office('#c9c8c0', '#d6d6cf', { pyramid: { at: [-5999.2, -2384.7], half: 5, rise: 3.6, way: [1, 0] } })], [-5981.9, -2366.7, office('#c9c8c0', '#d6d6cf', { pyramid: { at: [-5981.8, -2366.7], half: 5, rise: 3.6, way: [1, 0] } })],
  // The cube, with glass over its middle
  [-6511.9, -1849, office(WHITE, '#d9dcd9', { pyramid: { at: [-6511, -1852.5], half: 4.5, rise: 1, way: [0.93, -0.37] } })],
]);
export { LOOKS };

export const settle = (buildings) => settleHouses(buildings, named, LOOKS);
