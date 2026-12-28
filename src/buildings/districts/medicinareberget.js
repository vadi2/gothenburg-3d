// The university on Medicinareberget and at Guldhedsgatan: what the tables of Änggården and Sahlgrenska leave out. Roofs, and the colour of the walls that
// lean into the picture, are read off the city's aerial photos of 2021 and 2025. See docs/reference/medicinareberget.md.
import { LAMELLA, MODERN, PLAIN } from '../styles.js';
import { keepDecks, settleHouses } from './settle.js';
import { groundAll } from './ground-doors.js';

const COPPER = '#8db5a6', FELT = '#5b605f';
const render = (wall, deck, cap, more) => ({ style: LAMELLA, walls: [wall], plain: 1, sober: 2, roof: 'flat', deck: [deck], cap, board: 0.4, ...more });
const brick = (wall, deck, cap, more) => render(wall, deck, cap, { brick: 1, ...more });
const later = (wall, seed, deck, cap, more) => ({ style: MODERN, walls: [wall], seed, fresh: 1, roof: 'flat', deck: [deck], cap, ...more });
/** A box on the roof; `corners` as [x, z] clockwise on the map, turned round here: walls face out when a ring runs the other way. */
const box = (corners, h, wall, cap, more) => ({ ring: [...corners].reverse().flatMap(([x, z]) => [x, -z]), h, wall, cap, deck: cap, ...more });

/** Places on roofs in the houses' own directions: `u` metres along [dx, dz] from [ox, oz], `v` across it to the right. */
export const frame = (ox, oz, dx, dz) => {
  const at = (u, v) => [ox + dx * u - dz * v, oz + dz * u + dx * v];
  return {
    /** Solar panels on the rectangles [u from, u to, v from, v to], `up` metres above the roof. */
    cells: (rects, up = 0) => rects.map(([a, b, c, d]) => (b - a >= d - c ? [...at(a, (c + d) / 2), ...at(b, (c + d) / 2), d - c, up] : [...at((a + b) / 2, c), ...at((a + b) / 2, d), b - a, up])),
    /** One of the `works` on the rectangle a to b along, c to d across; its ridge runs along `u`. */
    piece: (a, b, c, d, skin, walls, more) => ({ at: [...at(a, c), ...at(b, c), ...at(b, d), ...at(a, d)], skin, walls, ...more }),
    box: (a, b, c, d, h, wall, cap, more) => box([at(a, c), at(b, c), at(b, d), at(a, d)], h, wall, cap, more),
  };
};
// The laboratories all lie along these two directions. A roof leans off its foot in the photo, the more the higher it is: each house has its own zero.
const labs = (du, dv) => frame(-451.4 + du * 0.718 - dv * 0.696, 2219 + du * 0.696 + dv * 0.718, 0.718, 0.696);
const lab = (at, more) => brick('#b99f74', '#74818b', '#8b9599', { noPlant: 1, solar: { at }, ...more });
/** The four wings of experimental biomedicine, `h` high, with square exhausts of white sheet that stand 4 m above the roof. */
const wing = (h, cells, stacks) => {
  const f = labs(4.2, 2.1);
  return lab(f.cells(cells), { tower: stacks.map(([u, v]) => f.box(u - 0.7, u + 0.7, v - 0.7, v + 0.7, h + 4.2, '#dfe1e0', '#dfe1e0', { style: PLAIN })) });
};
const crown = labs(4.8, 2.5), white = labs(2.4, 1), natrium = labs(4.2, 3.7), natriumTop = labs(4.9, 4.2), forensic = frame(-496.3, 2057.9, 0.474, -0.881);
const slab = (at) => render('#d8d0bd', '#6f7a81', '#d9d8d1', { noPlant: 1, solar: { at } });
/** On one of the three slabs of Medicinarlängan. */
const long = (ox, oz, rects) => slab(frame(ox, oz, 0.882, -0.471).cells(rects));

// Natrium's court lies under glass with one ridge, in a white grid. Heights over the felt of its lower roof.
const COURT = { from: 24.3, to: 55.3, left: 128, right: 149, eaves: 5.1, rise: 1.5 };
const court = (() => {
  const { from, to, left, right, eaves, rise } = COURT, turned = labs(4.9, 4.2), mid = (left + right) / 2;
  /** A piece whose ridge runs across the labs' long direction. */
  const across = (a, b, c, d, skin, walls, more) => { const { at } = turned.piece(a, b, c, d); return { at: [...at.slice(2), ...at.slice(0, 2)], skin, walls, ...more }; };
  const steps = (n, a, b) => Array.from({ length: n }, (_, i) => a + (b - a) * i / (n - 1));
  return [
    across(left, right, from, to, 'deepGlass', eaves, { rise }),
    ...steps(16, from, to - 0.1).map((v, i) => across(left, right, v, v + (i % 15 ? 0.1 : 0.4), 'white', eaves + 0.06, { rise })),
    ...steps(11, left, right - 0.08).map((u) => across(u, u + 0.08, from, to, 'white', eaves + 0.06 + rise * (1 - Math.abs(u - mid) / (mid - left)))),
    across(left - 0.3, left + 0.1, from, to, 'white', eaves + 0.15), across(right - 0.1, right + 0.3, from, to, 'white', eaves + 0.15), across(mid - 0.2, mid + 0.2, from, to, 'white', eaves + rise + 0.15),
  ];
})();
// The machines that cool it: three bays between white rims, eight banks of ten round fans, the middle one half empty.
const cooling = frame(-391.5, 2284.5, 0.718, 0.696);
/** A dark hole, nearly round: a square and the same one turned by 45 degrees. */
const round = (u, v) => [cooling.piece(u - 0.33, u + 0.33, v - 0.33, v + 0.33, 'dark', 1.66), { at: [[u - 0.46, v], [u, v - 0.46], [u + 0.46, v], [u, v + 0.46]].flatMap(([a, b]) => cooling.piece(a, a, b, b).at.slice(0, 2)), skin: 'dark', walls: 1.67 }];
const bank = (u, v) => [cooling.piece(u - 2.8, u + 2.8, v - 1.15, v + 1.15, 'light', 1.6), ...[-2, -1, 0, 1, 2].flatMap((i) => [-0.55, 0.55].flatMap((k) => round(u + i * 1.08, v + k)))];

const low = labs(0, 0), HIP = { rise: 0.7, hip: 0 };
const LINK = [low.piece(25, 71.7, 90, 107, 'link', 1, HIP), low.piece(44.6, 59, 103.5, 120.3, 'link', 1.15, HIP), low.piece(35.5, 51.5, 102.6, 103.2, 'steel', 1.7)];
const LINK_SOUTH = [low.piece(89.6, 188, 90, 107, 'link', 1, HIP), ...[[116.5, 127.3], [141.4, 150.4], [165.3, 176]].map(([a, b]) => low.piece(a, b, 104, a === 141.4 ? 113 : 116.3, 'link', 1.1, HIP))];

export const LOOKS = {
  // Microbiology: yellow brick under dark felt, a lift house in copper where the wings meet and a long pale lantern north of it, a terrace and a low copper roof on a white house below it.
  mbYellow: brick('#bfa77c', FELT, '#c9c5b8'),
  mbYellowMain: brick('#bfa77c', FELT, '#c9c5b8', { tower: [box([[-119.5, 2472], [-111.5, 2476.5], [-116.5, 2486], [-124.5, 2482]], 26.5, COPPER, COPPER), box([[-101, 2436.8], [-99.7, 2437.5], [-107.3, 2453.4], [-108.7, 2452.7]], 23.8, '#c9cdce', '#c9cdce', { style: PLAIN })] }),
  // Its northern end: copper slopes round a flat middle of felt, on which five white exhausts stand in a row.
  mbNorth: brick('#bfa77c', '#616562', COPPER, { skirt: [2.3, 2.2, '#616562', 1], sheet: COPPER, noPlant: 1, stack: 0, tower: [0, 1, 2, 3, 4].map((i) => box([[-89.9, 2418.2], [-88.8, 2418.7], [-89.3, 2419.8], [-90.4, 2419.3]].map(([x, z]) => [x - 1.03 * i, z + 2.4 * i]), 15.6, '#dfe1e0', '#dfe1e0', { style: PLAIN })) }),
  mbLow: render('#dcdad2', '#93baab', '#dcdad2'),
  mbSheds: brick('#a9926c', '#596067', '#4b5055'),
  // Natrium, 2023: seven floors behind a pale screen with a pattern of slanting lines, a dark floor for the machines set in from the edge, a glass roof over the court.
  mbNatrium: later('#cfc9b9', 80, '#5a5f64', '#d8d3c5', {
    tower: [natriumTop.box(110.5, 165.5, 12, 67.5, 31.5, '#4d5257', '#50565b', { noPlant: 1 }), natriumTop.box(127, 131, 14.5, 23, 33.5, '#4d5257', '#5a5f64', { noPlant: 1 })],
    works: [...court, ...[[128.8, 16.6], [128.8, 18.4]].map(([u, v]) => natriumTop.piece(u - 0.7, u + 0.7, v - 0.7, v + 0.7, 'white', 7.8)), // two white fans on the stairs, four tall pipes
      ...[[113.8, 34.2], [113.8, 38.3], [161.6, 34.2], [161.6, 38.3]].map(([u, v]) => natriumTop.piece(u - 0.45, u + 0.45, v - 0.45, v + 0.45, 'white', 8))],
    noPlant: 1,
    solar: { at: [...natrium.cells([[111, 166, 68.7, 73], [166.7, 172, 11.5, 67.2]]), ...natriumTop.cells([[112.5, 116.5, 17, 30], [116.5, 126.5, 17, 34.5], [118.5, 126.5, 38, 42], [112.5, 118.5, 42.5, 61], [118.5, 126.5, 42, 61], [122.5, 128, 63, 66.3], [128, 142.5, 57, 66.3],
      [142.5, 147, 61.5, 66.3], [147, 155.5, 58.5, 66.3], [151, 164, 17, 31], [151, 158.5, 31, 33], [151, 157.8, 37.5, 41], [151, 164, 41.3, 57], [156.5, 164, 57, 61.2]], 4.4)] },
  }),
  // The conference centre of 1994 in red brick under pale blue sheet, Academicum of 2004 under pale green.
  mbLyktan: brick('#9a5f4a', '#8796a4', '#a9b4bd'),
  mbLyktanSquare: brick('#9a5f4a', '#485361', '#a9b4bd', { noPlant: 1, solar: { at: labs(1.5, 0.8).cells([[-29, -19.5, -89.5, -86.2], [-27, -19.8, -86, -83], [-32.4, -29, -90.3, -89.2], [-35.5, -31.5, -88, -77], [-31.5, -29.5, -85, -80],
    [-27.5, -20.5, -80.5, -78], [-31, -20.5, -78, -75], [-33.5, -31, -76.3, -75], [-27, -20.3, -74.8, -73.8]]) } }),
  mbAcademicum: later('#6f756f', 80, '#8c9c99', '#646b64', { noPlant: 1, solar: { at: labs(1.8, 1).cells([[-22.5, -13.7, -141.3, -128.7], [-12, -3, -140.8, -128]]) } }),
  // The laboratories of the 1990s on the slope (the glass roof along their northern side is not built); the low houses of the administration; machines.
  mbLab: later('#d6cfbf', 60, '#e3e4e0', '#b7bdbd'),
  mbOffice: render('#7b6a5b', '#6b5a50', '#4b423c'),
  mbCooling: later('#56666e', 80, '#857b70', '#cbd5d8', { blind: 1, gable: '#56666e', noPlant: 1,
    works: [...[-10.2, -1.7, 7].flatMap((u) => [-5.8, -1.2, 3.4].filter((v) => u !== -1.7 || v !== -1.2).flatMap((v) => bank(u, v))), ...[-6.1, 2.8].map((u) => cooling.piece(u - 0.25, u + 0.25, -7.8, 5.4, 'light', 1))] }),
  // The laboratories of the 1970s in yellow brick: solar panels on nearly every roof (photo of 2025).
  // The low wing from one of them to the next: pale sheet with a slight ridge, one step lower along its northern side, and a square hall with a lean ridge to the south.
  mbLink: brick('#b99f74', '#b9bcb1', '#c3c6bf', { noPlant: 1, works: LINK }),
  mbLinkSouth: { style: LAMELLA, walls: ['#cfc9bb'], plain: 1, sober: 2, grounded: 2, roof: 'flat', deck: ['#b9bcb1'], cap: '#c3c6bf', board: 0.4, noPlant: 1, works: LINK_SOUTH },
  mbWingA: wing(16.7, [[10.7, 20.2, -2, 1.2], [6.8, 10.7, -0.3, 1.3], [20.2, 24.3, -0.3, 1.3], [9.7, 28.3, 2.9, 6.5], [5.2, 7.2, 3, 6.4]], [[3, -1], [32, -1], [3, 5], [32, 5]]),
  mbWingB: wing(16.2, [[9.8, 16, 13.1, 18.3], [17.8, 27.4, 13.1, 18.3], [10, 24.6, 20.2, 23.8], [26.5, 30.7, 20.2, 23.8]], [[33, 13.7], [3.5, 22.3], [33, 22.3]]),
  mbWingC: wing(15.2, [[7.8, 15.9, 40, 43.4], [17.2, 21.3, 40, 43.4], [23.5, 27.7, 40, 43.4], [40, 58, 40.7, 42.3], [5.6, 39, 44.8, 48.2], [40.4, 61.2, 44.8, 48.2]], [[4, 41], [33, 40.7], [65, 41], [4, 47], [65, 46.7]]),
  mbWingD: wing(15.7, [[7.9, 14, 56.8, 60], [17.7, 27, 55, 60], [35.5, 37.5, 56.8, 60], [40.2, 50.4, 57.2, 60], [52, 61, 56.8, 60], [6, 22.5, 61.8, 65.2], [23.7, 60.5, 61.8, 65.2]], [[33, 55], [33, 59], [4, 64], [65, 64]]),
  mbNeuro: lab(labs(4.4, 2).cells([[5.5, 9.5, 86, 91], [5.5, 11.5, 91, 98.5], [5.3, 11.6, 100, 112], [5.3, 11.4, 114.3, 119], [13.8, 19.2, 80, 86.3], [13.5, 17, 91.5, 97], [13, 16.8, 99, 119.3]])),
  mbBiomedicine: lab(labs(3.3, 2).cells([[71.8, 77.2, 71.5, 75], [71.8, 78, 75, 95], [75.8, 78, 95, 98], [72, 77.3, 100, 104], [79.3, 83, 74.3, 102.5]])),
  mbLundberg: lab(labs(2.5, 1).cells([[80, 96, 125.5, 127], [80, 102, 129, 131], [83.5, 98, 133.5, 136.5], [98.5, 109, 133.5, 136.5], [110, 122, 133.5, 136.5], [110, 124, 128.5, 131], [27.5, 41, 148.5, 150.5], [27.5, 44.5, 151.5, 154],
    [31, 39.5, 157, 159.8], [40.5, 57.5, 157, 159.8], [59, 71, 157, 159.8], [55.5, 77, 148.5, 150.2], [52.5, 77, 151.5, 154]])),
  // Forensic medicine: a slab of red brick with a box for the machines, and low houses under moss.
  mbForensic: brick('#8f5d4c', '#5f6b75', '#7a848b', { noPlant: 1, tower: forensic.box(-10, 15.8, -11.5, -0.7, 18.8, '#8d979d', '#9aa5ad', { style: PLAIN, noPlant: 1 }), solar: { at: forensic.cells([[-8.3, -4, -10, -6.7], [0.3, 3.8, -10, -7], [5, 14.5, -10.3, -7.2], [-8.3, -4, -5, -1.7], [1.5, 14.5, -5.5, -2]], 3) } }),
  mbForensicLow: brick('#8f5d4c', '#5f6b75', '#7a848b'),
  mbMoss: brick('#8f5d4c', '#7c7030', '#6d6f66', { planted: 1 }),
  // Behind the children's hospital: a pale raised roof on a dark one, and a dark one that is nearly all panels, round a long raised roof.
  mbCrown: render('#cfc6b2', '#4e5357', '#c9cbc8', { noPlant: 1, tower: crown.box(-119, -90.8, -90.6, -79.8, 19, '#d0ccbd', '#c9c5b6', { style: PLAIN, noPlant: 1 }),
    solar: { at: [...crown.cells([[-89, -70.5, -91.6, -90.2], [-88, -76.4, -83, -80], [-74.5, -71.3, -88, -83], [-88, -76, -78.5, -75.5]]), ...crown.cells([[-101, -96, -89.3, -86.3], [-95.7, -91.7, -89, -87.7], [-101, -96, -84.8, -79.9], [-93.8, -91.8, -84.5, -80]], 2.9)] } }),
  mbPanels: render('#dedcd5', '#4a545d', '#e0e1df', { noPlant: 1, tower: white.box(-92.5, -64.5, -26.5, -12.5, 8.8, '#c9cdce', '#6a7680', { style: PLAIN, noPlant: 1 }),
    solar: { at: [...white.cells([[-103, -97.5, -39.3, -19], [-103.3, -98, -18, -7], [-97.5, -94, -17.5, -11], [-94.5, -80.5, -37.5, -32], [-79.5, -63, -36, -31], [-62.3, -52.3, -38, -27], [-57.5, -52.8, -25.5, -15.5], [-58, -53, -14.5, -4.5],
      [-63, -60, -10, -6.3], [-58.5, -54, -1, 11], [-65, -62, 7, 13.8], [-97, -81.5, -10.8, -5.5]]), ...white.cells([[-91.8, -65.2, -25.7, -20.5]], 2.5)] } }),
  // Medicinarlängan: three cream slabs across the long low house, pale roofs. The round hall by the southern slab lies under grey felt.
  mbSlabNorth: { ...long(-394.7, 2432.9, [[6.5, 11.5, -0.7, 5.3], [16, 37.5, 3.5, 5.5], [21.3, 26.6, -0.7, 3.5], [30.4, 34, -0.7, 3.5], [7, 21, 7.7, 11.1], [21.8, 37.6, 7.7, 11.1], [41.5, 57, -8.2, -3], [58, 71, -8.2, -3],
    [48.7, 52, -0.4, 1.6], [56, 61, -0.4, 1.6], [65, 70.3, -0.4, 1.6]]), deck: ['#9aa09f'] },
  mbSlabMiddle: long(-366.7, 2484.7, [[0.8, 6, -10.1, -2.9], [7, 12.8, -8.7, -5.3], [20.6, 27.3, -8.7, -5.3], [30.8, 34, -8.5, -5.5], [7, 38.5, -5.1, -3.3], [7.8, 39, -1.4, 2.2]]),
  mbSlabSouth: long(-349.7, 2542.6, [[8.8, 24.7, -3.2, 2.3], [2.3, 8.9, 4.3, 9], [10.3, 19.3, 4.2, 5.8], [20.3, 29, 4.2, 5.8], [9.3, 30.7, 7, 9], [31, 36.3, 5.2, 9]]),
  mbRound: { style: MODERN, walls: ['#cfc9bb'], seed: 60, roof: 'flat', deck: ['#787f82'], cap: '#a5abad', board: 0.4 },
  // A laboratory under a white roof with two small fields of panels.
  mbWhiteRoof: render('#cfc9bb', '#e6e7e5', '#e9eae8', { noPlant: 1, solar: { at: [[-411.8, 2456.1, -409.6, 2461.1, 3.2], [-420.5, 2453.4, -418.3, 2458.4, 3.2]] } }),
  mbHut: render('#6a6f70', '#3d4144', '#c9cbc8', { board: 0.3 }),
  mbDome: { style: PLAIN, walls: ['#b4b8b9'], roof: 'flat', shut: 1, street: 1, noPlant: 1, towers: [[-272.6, -2479.7, 4.4, 'shell', 0, 1, '#bcc1c3']] }, // round, silver, on a low wall: 5 m high by its shadow
};
groundAll(LOOKS);

// Middle of each house on the map (x east, z south, metres) and its look.
const HOUSES = [
  [-88, 2417, 'mbNorth'], [-112, 2464, 'mbYellowMain'], [-100, 2494, 'mbYellow'], [-131, 2494, 'mbLow'], [-61, 2452, 'mbSheds'], [-66, 2426, 'mbSheds'], [-59, 2476, 'mbSheds'],
  [-379, 2350, 'mbNatrium'], [-414, 2142, 'mbLyktanSquare'], [-404, 2156, 'mbLyktan'], [-376, 2127, 'mbAcademicum'], [-530, 2284, 'mbLab'], [-572, 2228, 'mbOffice'],
  [-393, 2282, 'mbCooling'], [-517, 2170, 'mbHut'], [-422, 2056, 'mbHut'], [-411, 2068, 'mbHut'],
  // Many of these are cut from one outline by the edges of their roofs: pipeline/blocks/medicinareberget.py.
  [-467, 2291, 'mbWingD'], [-455, 2279, 'mbWingC'], [-450, 2251, 'mbWingB'], [-439, 2238, 'mbWingA'], [-514, 2307, 'mbNeuro'], [-457, 2341, 'mbBiomedicine'], [-492, 2375, 'mbLundberg'], [-485, 2324, 'mbLink'], [-418, 2386, 'mbLinkSouth'],
  [-498, 2051, 'mbForensic'], [-482, 2022, 'mbForensicLow'], [-469, 2031, 'mbMoss'], [-496, 2016, 'mbMoss'], [-460, 2097, 'mbCrown'], [-492, 2157, 'mbPanels'],
  [-362, 2417, 'mbSlabNorth'], [-349, 2471, 'mbSlabMiddle'], [-331, 2534, 'mbSlabSouth'], [-381, 2522, 'mbRound'], [-406, 2457, 'mbWhiteRoof'], [-273, 2480, 'mbDome'],
];

/** Sets the look of the houses above. Returns how many were found. */
export function settle(buildings) {
  const n = settleHouses(buildings, HOUSES, LOOKS);
  keepDecks(buildings, LOOKS);
  return n;
}
