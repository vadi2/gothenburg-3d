// Fences read off the city's aerial photo of 2025 (CC0) and the map by hand, where pipeline/plot_edges.py has no district or the survey lacks them. The same form as public/data/plot-edges.json, in decimetres, x east and y north.
import { CAMP_EDGES } from './karralund-camp.js';
import { COURT_EDGES } from './karralund-courts.js';

const none = { wall: [], blocks: [], fence: [], steel: [], railing: [], hedge: [] };

export const TRACED = {
  "Kärralund's courts": COURT_EDGES,
  "Kärralund's camping ground": CAMP_EDGES,
  // Steel mesh round the bare quay by Hugo Hammars kaj, between the car park and the river. The gateway, 5.6 m wide at its north-west corner, is a guess: something drives in there.
  'Hugo Hammars kaj': {
    ...none, area: [-9100, 2900, -7500, 2900, -7500, 1700, -9100, 1700],
    look: { tall: 0.8, luck: 0.2 }, // 2 m high (a guess; the model is 1.3 m at 0.51), galvanised
    steel: [[-8778, 2877, -8894, 2600], [-8915, 2548, -8055, 2181, -8192, 1794, -7963, 1704]],
  },
  // The court of the school in the wood in Mölndal (2170, 4015), off the photo of 2021: its eastern edge stands on a wall over the path. How high both are is a guess.
  'The school in the wood': {
    ...none, area: [21000, -39800, 22100, -39800, 22100, -40500, 21000, -40500],
    look: { tall: 0.8, luck: 0.2 },
    wall: [[8, 21825, -39972, 21892, -40303]], steel: [[21825, -39972, 21892, -40303]],
  },
  // The walled yard for cars north of the long house at (2921, 4011) in Mölndal, off the photo of 2021. Its height is a guess.
  'The walled car yard': { ...none, area: [28700, -39300, 29300, -39300, 29300, -39700, 28700, -39700], wall: [[9, 28925, -39620, 28884, -39468, 29105, -39385, 29145, -39530]] },
  // The low hedge on Stora Nygatan's little square, seen in the photo; the bench beside it is not there yet
  'Stora Nygatan': { ...none, look: { h: 0.8 }, area: [3130, -3160, 3210, -3160, 3210, -3310, 3130, -3310], hedge: [[3170, -3185, 3173, -3295]] },
  // Low hedges round the lawns on Arkivgatan's west side, towards the street
  'Arkivgatan': {
    ...none, look: { h: 0.7 }, // m, a guess
    area: [5760, -10080, 5870, -10080, 5870, -10720, 5740, -10720],
    hedge: [[5853, -10105, 5850, -10240], [5833, -10437, 5829, -10480], [5827, -10495, 5821, -10585], [5817, -10606, 5809, -10700]],
  },
  // Krokslätt north of z 2300 (T65), docs/reference/krokslatt-north.md: the wall round the open store behind the shed at Södra vägen, 18 dm high by its shadow, and the hedge at the paved corner of Olofshöjd's court.
  'Södra vägen, open store': { ...none, area: [13870, -14735, 13975, -14690, 14020, -14810, 13930, -14860], wall: [[18, 13873, -14744, 13935, -14845, 14005, -14808, 13966, -14736]] },
  'Olofshöjd, paved corner': { ...none, area: [15268, -21500, 15318, -21490, 15322, -21512, 15270, -21526], hedge: [[15270, -21517, 15313, -21504]] },
  // Steel mesh round the yard of the electricity station in Bräcke (T51), docs/reference/bracke-villas.md. Closed: the gate towards the road is not to be seen in the photo.
  'Bräcke, electricity station': {
    ...none, look: { tall: 0.8, luck: 0.2 }, area: [-41150, -10040, -40790, -10040, -40790, -10500, -41150, -10500],
    steel: [[-41034, -10158, -41110, -10192, -41067, -10289, -40925, -10469, -40831, -10397, -40833, -10242, -40950, -10085, -41015, -10135]],
  },
};
