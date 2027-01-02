// What grows on the two knolls of bare rock in the courts of Norra Biskopsgården (T59), off the city's aerial photo of 2025 (CC0), to about a metre; x east, z south, in metres.
// The rock itself is in pipeline/bare_rock.py and placed-rocks.js. That the dark ones are pines and junipers, and how high each is, was guessed from their shadows.
const EVERGREEN = 0.6, LEAFY = [0.05, 0.2, 0.35]; // `luck` picks the kind: BUSHES in features/yards.js

// [x, z, m across, m high, evergreen]
const BUSHES = [
  // the court at (-4272, -1629): a row at its northern foot, clumps in the hollows, the bank above the yard in the west
  [-4292, -1644.9, 3, 1.7, 1], [-4286.3, -1645.8, 3, 1.5, 1], [-4281.4, -1647, 2.2, 1.2, 1], [-4297, -1638, 2.6, 1.6], [-4296.3, -1633.5, 2, 1.2], [-4294.9, -1625.6, 2.6, 1.6], [-4294.5, -1621.6, 2, 1.2],
  [-4285, -1634.6, 4.4, 3, 1], [-4288, -1631, 2.8, 1.8, 1], [-4280.6, -1632, 3.4, 2, 1], [-4279, -1627, 3, 1.8], [-4287, -1627.5, 3, 1.8], [-4272.4, -1639, 3.6, 2.8, 1], [-4260, -1628, 2.4, 1.4, 1], [-4283.2, -1617.6, 2, 2.2, 1], [-4273, -1613.4, 2.6, 2.6, 1],
  [-4293, -1617.4, 3.4, 1.8, 1], [-4290.6, -1614, 2.6, 1.5, 1], [-4286, -1609.6, 3.2, 2, 1], [-4282, -1607.4, 4, 2.2, 1], [-4278, -1606, 3.6, 2, 1], [-4283, -1603.8, 3, 1.8], [-4277.4, -1601.6, 3.6, 2, 1], [-4264.6, -1612.4, 3, 1.6],
  // the court at (-4283, -2237): young evergreens on the rock, thorn and birch scrub along its edges
  [-4282, -2256, 5, 3.4, 1], [-4279.4, -2253.4, 3.4, 2.4, 1], [-4284.6, -2243, 5, 3.4, 1], [-4282, -2240.8, 3.2, 2.2, 1], [-4271.6, -2244, 4.6, 3.2, 1], [-4272.6, -2240, 3.4, 2.4, 1], [-4294.2, -2256.4, 3.4, 1.8, 1], [-4275.6, -2212.4, 3, 2.4, 1],
  [-4268, -2214, 4.4, 3, 1], [-4266, -2217.6, 3, 2.2, 1], [-4300.6, -2246.8, 3, 2], [-4301.6, -2239.6, 2.6, 1.8], [-4304.4, -2226, 3.4, 2], [-4300, -2229.6, 2.4, 1.6], [-4288, -2235, 3.2, 2], [-4284, -2229, 3.6, 2.2], [-4278, -2222, 2.6, 1.7], [-4262, -2226, 3, 2],
  [-4264.6, -2236, 2.6, 1.8], [-4291, -2211.6, 2.8, 1.8], [-4283.4, -2210, 3, 2], [-4272.4, -2221, 2.4, 1.6],
];

/** Rows as features/yards.js takes them; `under`: a tree may stand in the middle of it. */
export const KNOLL_BUSHES = BUSHES.map(([x, z, wide, h, dark], i) => ({ x, z, rot: 2.4 * i, len: 0, wide, h, kind: 'bush', luck: dark ? EVERGREEN : LEAFY[i % LEAFY.length], under: true }));
