// Guldheden, 1947 to 1961: a mix of slabs, bent rows and point houses, each group in a look of its own. Floors, materials and roofs are written
// in the city museum's books on the area; colours are read off an air photo in one of them. See docs/reference/chalmers-and-guldheden.md.
import { LAMELLA, MODERN } from '../styles.js';

const WHITE = ['#e4e3de'], GREY = ['#8f948f'];

export const LOOKS = {
  // Doktor Linds gata: four slabs in red sheet on a rock, a strip of windows up the end walls, balconies of raw concrete.
  linds: { style: LAMELLA, walls: ['#8f4637'], roof: 'flat', cap: '#3c3e46', board: 0.35, felt: '#3a3c43', gable: '#8f4637', strip: { from: 0.28, to: 0.72, col: '#dfddd4', seed: 40 }, balcony: { cols: ['#9c9284'], every: 2, long: 1 } },
  // Syster Estrids gata: point houses with white balconies under low orange tiles, by turns yellow and red.
  estridYellow: { style: LAMELLA, walls: ['#d3b183'], brick: 1, roof: 'gabled', balcony: { cols: WHITE, every: 2, from: 0 } },
  estridRed: { style: LAMELLA, walls: ['#9a4a38'], brick: 1, roof: 'gabled', balcony: { cols: WHITE, every: 2, from: 0 } },
  studios: { style: MODERN, walls: ['#6e7172'], seed: 130, roof: 'flat', cap: '#5b3c3b', board: 0.8 },
  // Doktor Forselius backe: two long bent houses, fronts of blue and green glass towards the yard.
  forselius: { style: LAMELLA, walls: ['#bcb6b0'], roof: 'flat', cap: '#7f968a', board: 0.4, balcony: { cols: ['#6b919b', '#92a985', '#6b919b', '#86a59c'], every: 2, min: 6, court: 1 } },
  // Doktor Belfrages gata: 180 m in a slow bend, orange-red with pale parts at every bend.
  belfrage: { style: LAMELLA, walls: ['#94523f'], roof: 'gabled', panels: { col: '#dccbad', width: 8 }, balcony: { cols: ['#5c5a58'], every: 2, long: 1 } },
  // Doktor Saléns gata: yellow brick under low roofs of red sheet; three white slabs with dark roofs.
  salen: { style: LAMELLA, walls: ['#c29f72'], brick: 1, roof: 'hipped', sheet: '#a4545a', balcony: { cols: ['#cfcac0'], every: 4, min: 13 } },
  salenRow: { style: LAMELLA, walls: ['#c29f72'], brick: 1, roof: 'hipped' },
  salenSlab: { style: LAMELLA, walls: ['#e6ddd1'], roof: 'flat', cap: '#3f444a', felt: '#3a3e43', board: 0.5, balcony: { cols: ['#d9d3ca'], every: 3, long: 1 } },
  // Doktor Heymans gata: render in pale yellow, one of them pale green, under grey sheet.
  heyman: { style: LAMELLA, walls: ['#e0cda3', '#dcc494'], roof: 'hipped', sheet: '#8e9394', balcony: { cols: ['#dedbd2'], every: 2, min: 11 } },
  heymanGreen: { style: LAMELLA, walls: ['#b9c9a8'], roof: 'hipped', sheet: '#8e9394', balcony: { cols: ['#dedbd2'], every: 2, min: 11 } },
  // Doktor Fries torg: two rows of shops with homes above, orange-red under dark sheet, and the low grey houses beside them.
  friesRow: { style: LAMELLA, walls: ['#97513c'], roof: 'gabled', sheet: '#4b5157', balcony: { cols: ['#dad6cb'], every: 3, long: 1 } },
  friesLow: { style: MODERN, walls: ['#a9aca8'], seed: 60, roof: 'flat', cap: '#59616a' },
  forum: { style: MODERN, walls: ['#c9c3b6'], seed: 140, roof: 'flat', cap: '#59616a' },
  // Syster Ainas and Doktor Liborius gata: two thin volumes pushed past each other, pale render, dark balconies.
  liborius: { style: LAMELLA, walls: ['#d8d3c6', '#d2ccbd'], roof: 'flat', cap: '#9a9c9a', board: 0.25, balcony: { cols: GREY, every: 3, min: 9 } },
  redRow: { style: LAMELLA, walls: ['#8a4c3c'], brick: 1, roof: 'hipped' },
  yellowRow: { style: LAMELLA, walls: ['#c5a77b'], brick: 1, roof: 'gabled' },
  westring: { style: LAMELLA, walls: ['#6f3b31'], brick: 1, roof: 'gabled', balcony: { cols: WHITE, every: 3, min: 20 } },
};

// Middle of each house on the map (x east, z south, metres), its look, and its height in decimetres where the map only guesses it.
const HOUSES = [
  [-3, 2814, 'linds'], [51, 2827, 'linds'], [-19, 2877, 'linds'], [28, 2915, 'linds'],
  [149, 2809, 'estridYellow'], [186, 2841, 'estridRed'], [217, 2875, 'estridYellow'], [247, 2913, 'estridRed'], [275, 2954, 'estridYellow'], [303, 2993, 'estridRed'],
  [246, 2981, 'studios', 100], [273, 3028, 'studios', 100],
  [827, 3196, 'forselius'], [745, 3236, 'forselius'],
  [41, 2450, 'belfrage', 220],
  [78, 2340, 'salen', 227], [37, 2314, 'salen', 227], [114, 2397, 'salen', 227], [127, 2450, 'salen', 227], [120, 2501, 'salen', 227], [143, 2548, 'salen', 227], [177, 2581, 'salen', 227],
  [139, 2339, 'salenRow', 118], [151, 2399, 'salenRow'],
  [185, 2497, 'salenSlab'], [215, 2525, 'salenSlab'], [245, 2556, 'salenSlab'],
  [217, 2328, 'heyman'], [231, 2376, 'heyman'], [245, 2423, 'heyman'], [264, 2469, 'heymanGreen'], [287, 2517, 'heyman'],
  [283, 2585, 'friesRow'], [320, 2600, 'friesRow'], [222, 2596, 'friesLow', 70], [277, 2654, 'forum'],
  [412, 2534, 'liborius'], [454, 2547, 'liborius'], [496, 2560, 'liborius'], [549, 2649, 'liborius', 290], [523, 2614, 'liborius', 290], [571, 2690, 'liborius', 290],
  [594, 2731, 'liborius', 290], [605, 2773, 'liborius', 290], [617, 2816, 'liborius', 290],
  [632, 2699, 'redRow'], [604, 2852, 'redRow'], [396, 2779, 'yellowRow'], [485, 2825, 'yellowRow'],
  [451, 3113, 'yellowRow'], [423, 3088, 'yellowRow'], [394, 3064, 'yellowRow'], [367, 3041, 'yellowRow'], [339, 3019, 'yellowRow'],
  [400, 2985, 'westring', 118], [429, 3009, 'westring', 118], [458, 3033, 'westring', 118], [487, 3057, 'westring', 118],
];

/** Sets look and height of the houses above. Returns how many were found. */
export function settle(buildings) {
  let found = 0;
  for (const b of buildings) {
    if (b.mh || b.look) continue;
    const r = b.r[0];
    if (r[0] < -500 || r[0] > 9500 || r[1] > -22500 || r[1] < -33000) continue;
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (let i = 0; i < r.length; i += 2) { x0 = Math.min(x0, r[i]); x1 = Math.max(x1, r[i]); y0 = Math.min(y0, r[i + 1]); y1 = Math.max(y1, r[i + 1]); }
    const house = HOUSES.find(([x, z]) => Math.abs((x0 + x1) / 20 - x) < 2 && Math.abs((y0 + y1) / 20 + z) < 2);
    if (!house) continue;
    b.look = house[2]; found++;
    if (house[3] && b.g) b.h = house[3];
    if (LOOKS[b.look].felt) b.rc = LOOKS[b.look].felt; // the map's colour is read off a sunlit roof
  }
  return found;
}
