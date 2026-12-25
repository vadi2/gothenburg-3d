// Roofs of the hospital, of Zoologen and round them that stand out from the air, read off the city's aerial photo of 2025: dormers, turrets, decks with machines, and the many levels
// between the wings of the cancer clinic. The other houses there: sahlgrenska.js. docs/reference/sahlgrenska.md.
import { LAMELLA } from '../styles.js';
import { GREEN as COPPER } from './sahlgrenska.js';
import { keepDecks, settleHouses } from './settle.js';

const RED = '#8f5d4c', PALE = '#789d8d', OLIVE = '#6a6d63', GREY = '#5d676e', DARK = '#565a5c';
const brick = (more, wall = RED) => ({ style: LAMELLA, walls: [wall], brick: 1, plain: 1, sober: 2, eaves: 0.35, ...more });
const SLATE = '#5a6a77', WARD = brick({ roof: 'hipped', wings: 1, pitch: 0.75, sheet: SLATE });
/** A block that stands on a roof: its corners on the map (x east, z south), its height over the ground of the house, wall and roof. */
const step = (corners, h, wall, deck, cap = deck) => ({ ring: corners.flatMap(([x, z]) => [x, -z]), h, wall, gable: wall, blind: 1, noPlant: 1, cap, deck });

// Zoologen's low hall: three rows of eleven square skylights with pale sides, and two white rooms for machines. `x`, `z`: the first of a row; the others follow 5.4 m apart along the hall.
const row = (x, z) => Array.from({ length: 11 }, (_, i) => [x + 3.71 * i, z + 3.95 * i]);
const skylight = ([x, z]) => step([[x - 1.1, z], [x, z - 1.1], [x + 1.1, z], [x, z + 1.1]], 7.1, '#a9a69b', '#23282c', '#a9a69b');
const WHITE = ['#dfe0db', '#cfd0c8', '#dfe0db'], ROOMS = [
  step([[-425.7, 2085.9], [-414.4, 2098.5], [-418.4, 2102.3], [-429.8, 2089.7]], 8.9, ...WHITE),
  step([[-437.7, 2075.5], [-434.5, 2078.9], [-436.7, 2081.9], [-440, 2078]], 7.9, ...WHITE),
];
const DECK = [COPPER, '#8b9295', COPPER], MACHINE = ['#a3a8aa', '#8b9295']; // wall, roof, its edge

// The long low house on the hill behind the hospital: a rib across its dark roof every 2.9 m, two of them white, and one field of dark glass. `i`: ribs from the south-eastern end.
const along = (i, v) => [-594.8 - 0.766 * 2.92 * i + 0.643 * v, 2776.3 - 0.643 * 2.92 * i - 0.766 * v];
const across = (i, wide, h, ...cols) => step([along(i, 0.3), along(i + wide, 0.3), along(i + wide, 9), along(i, 9)], h, ...cols);
const RIBS = Array.from({ length: 19 }, (_, i) => across(i + 1, 0.06, 3.0, ...(i === 7 || i === 8 ? ['#d6d8d6', '#d6d8d6'] : ['#33383b', '#33383b'])));

export const LOOKS = {
  zooHall: { style: LAMELLA, walls: ['#cfc6b2'], plain: 1, sober: 2, roof: 'flat', deck: ['#4e5357'], cap: '#6a7176', board: 0.4, noPlant: 1, tower: [...[[-466.3, 2072.3], [-461.7, 2068], [-457.3, 2063.3]].flatMap(([x, z]) => row(x, z)).map(skylight), ...ROOMS] },
  // Two rows of white dormers over the street and the yard.
  jkTiled: brick({ roof: 'gabled', pitch: 0.8, steep: 1, felt: '#c58a6b', dormers: { col: '#cfccc2', every: 5.6 } }),
  jkYard: brick({ roof: 'flat', deck: ['#6f7168'], cap: '#6b6d64', board: 0.4, noPlant: 1, tower: [
    step([[-238, 2637.5], [-230.2, 2644], [-236.3, 2653], [-244.5, 2647.5]], 3, OLIVE, OLIVE),
    step([[-244.5, 2647.5], [-236.3, 2653], [-240.5, 2660], [-249, 2653.5]], 3.1, PALE, PALE),
    step([[-249, 2653.5], [-240.5, 2660], [-247.5, 2669], [-256.5, 2663]], 3, OLIVE, OLIVE),
    step([[-256.5, 2663], [-248, 2669.4], [-253, 2675.7], [-261, 2669.8]], 2.7, OLIVE, '#6f7164'),
    step([[-236.3, 2637.2], [-221.8, 2631.6], [-215.2, 2645.6], [-221.2, 2651]], 2.6, GREY, GREY),
    step([[-231.5, 2648], [-222.8, 2654.5], [-226.5, 2659], [-235, 2653.2]], 3.3, GREY, '#5b636a'),
    step([[-235.4, 2653.8], [-227.2, 2659.5], [-229, 2664.5], [-240, 2659.6]], 3.4, PALE, '#6d8a82'),
    step([[-242, 2662], [-233.8, 2667.6], [-238, 2672], [-245.5, 2666.5]], 3.3, GREY, '#5b636a'),
    step([[-245, 2669], [-237, 2674.5], [-242, 2684], [-251.5, 2678]], 5.4, DARK, GREY, '#9a4f55'),
  ] }),
  // The long house at the edge of the wood.
  shRow: brick({ roof: 'gabled', pitch: 0.7, felt: '#a37560', dormers: { col: '#8a6a5a', every: 4.4 } }),
  // The institute's southern house.
  shBrown: brick({ roof: 'hipped', pitch: 0.8, felt: '#9c7461' }),
  // The wing on the slope over Per Dubbsgatan: orange tiles, on the ridge four copper vents and a wider one over the gable to the street.
  shVents: brick({ roof: 'hipped', pitch: 0.8, stack: 0, felt: '#c58a6b', tower: [[-551.5, 2567.4], [-543, 2569.3, 1.1, 19.3], [-538.5, 2570.2], [-532, 2571.6], [-520, 2574.1]].map(([x, z, r = 0.6, h = 18.9]) =>
    step([[x - r, z - r], [x + r, z - r], [x + r, z + r], [x - r, z + r]], h, COPPER, COPPER)) }),
  shRibbed: brick({ roof: 'flat', deck: ['#5a6266'], cap: '#4b4f51', noPlant: 1, tower: [...RIBS, across(9.1, 0.86, 3.52, '#1d2430', '#1d2430')] }),
  // Two decks just over the copper of the laboratory, a grey machine on each.
  shLab: brick({ roof: 'hipped', pitch: 0.28, sheet: COPPER, grounded: 2, tower: [
    step([[-479.2, 2570.6], [-475.2, 2571.5], [-476.8, 2581], [-480.9, 2580.1]], 19.3, ...DECK),
    step([[-478.2, 2572.3], [-476.6, 2572.7], [-477.8, 2579.2], [-479.4, 2578.8]], 20.1, ...MACHINE),
    step([[-471, 2571.2], [-467, 2572.1], [-469, 2582.8], [-473, 2581.9]], 19.3, ...DECK),
    step([[-470, 2573], [-468.4, 2573.4], [-469.8, 2580.4], [-471.4, 2580]], 20.1, ...MACHINE),
  ] }),
  // The home of 1903: blue-grey sheet, two turrets to the road, which start below the ground of the house because the slope falls there. The house by its corner under paler sheet, and the two long ones to the north.
  shWard: WARD,
  shWardTurrets: { ...WARD, cap: SLATE, towers: [[-643.2, -2471.3, 1.7, 'swept', 0.8, -0.75], [-631.4, -2485.7, 1.7, 'swept', 0.8, -0.75]] },
  shWardPale: brick({ roof: 'hipped', wings: 1, pitch: 0.3, sheet: '#8b9899' }),
  shPaleSheet: { style: LAMELLA, walls: ['#cfc9bb'], roof: 'gabled', wings: 1, pitch: 0.12, eaves: 0.35, sheet: '#93a19f', plain: 1, sober: 2, grounded: 2 },
  // The two angled houses: salmon walls, as far as the photo shows their south-western ends.
  shAngled: { style: LAMELLA, walls: ['#d2a785'], roof: 'gabled', pitch: 0.12, eaves: 0.35, sheet: '#93a19f', stack: 0, plain: 1, sober: 2, grounded: 2 },
  shAngledBay: { style: LAMELLA, walls: ['#d2a785'], roof: 'flat', deck: ['#93a19f'], cap: '#93a19f', plain: 1, sober: 2, noPlant: 1 },
  // The old pavilion on the hill: red sheet.
  shRedSheet: brick({ roof: 'hipped', wings: 1, pitch: 0.6, sheet: '#8e5b51' }),
};

// Middle of each on the map (x east, z south, metres) and its look.
const HOUSES = [
  [-442, 2086, 'zooHall'],
  [-246, 2620, 'jkTiled'], [-243, 2660, 'jkYard'], [-655, 2695, 'shRow'], [-531, 2564, 'shVents'], [-411, 2597, 'shBrown'], [-475, 2578, 'shLab'],
  [-650, 2450, 'shWard'], [-629, 2473, 'shWardTurrets'], [-616, 2462, 'shWard'], [-613, 2491, 'shWard'], [-592, 2485, 'shWardPale'],
  // The two angled houses, in the pieces of pipeline/blocks/guldhedens_terraces.py, and their bays.
  [-622, 2414, 'shAngled'], [-605, 2396, 'shAngled'], [-590, 2400, 'shAngled'], [-605, 2409, 'shAngledBay'], [-579, 2460, 'shAngled'], [-562, 2443, 'shAngled'], [-565, 2426, 'shAngled'], [-558, 2424, 'shAngledBay'], [-588, 2394, 'shAngledBay'], [-629, 2407, 'shAngledBay'],
  [-608, 2454, 'shPaleSheet'], [-614, 2754, 'shRibbed'], [-554, 2725, 'shRedSheet'], [-538, 2731, 'shRedSheet'], [-570, 2729, 'shRedSheet'],
];

/** Sets the look of the houses above. Returns how many were found. */
export function settle(buildings) {
  const n = settleHouses(buildings, HOUSES, LOOKS);
  for (const b of buildings) {
    if (b.look === 'shBrown') b.gables = 'W U@-2.2:6.5/0.7 u@-13:1.1 u@-10.9:1.1 u@3.5:1.1 u@6.5:1.1 u^@-19.3:1.1 u^@16:1.1 r^@8.6:1.1 r^@2.4:1.1 r^@-4.3:1.1 l^@6.7:1.1 l^@1.2:1.1 l^@-4.5:1.1'; // a wing and dormers to the yard, dormers on both side wings
    if (b.look === 'shVents') b.gables = 'W D@-10.6:10.5/0.8 d@-19.4:3.2 d@-3.6:3.2 d@1:3.2 d@7.9:3.2 d@14.4:3.2 l^@-9.8:2.2'; // to the street, and one in the western end
    if (/^shWard/.test(b.look)) b.c = 'hospital'; // a home for the old: its dining room is no shop on the street
  }
  keepDecks(buildings, LOOKS);
  return n;
}
