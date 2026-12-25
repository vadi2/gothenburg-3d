// Fences read off the city's aerial photo of 2025 (CC0) and the map by hand, where pipeline/plot_edges.py has no district. The same form as public/data/plot-edges.json, in decimetres, x east and y north.
import { COURT_EDGES } from './karralund-courts.js';

const none = { wall: [], blocks: [], fence: [], railing: [], hedge: [] };

export const TRACED = {
  "Kärralund's courts": COURT_EDGES,
  // Steel mesh round the bare quay by Hugo Hammars kaj, between the car park and the river. The gateway, 5.6 m wide at its north-west corner, is a guess: something drives in there.
  'Hugo Hammars kaj': {
    ...none, area: [-9100, 2900, -7500, 2900, -7500, 1700, -9100, 1700],
    look: { tall: 0.8, luck: 0.2 }, // 2 m high (a guess; the model is 1.3 m at 0.51), galvanised
    steel: [[-8778, 2877, -8894, 2600], [-8915, 2548, -8055, 2181, -8192, 1794, -7963, 1704]],
  },
};
