// The old kitchen garden at Klippan behind its board fence (T28), after the city's aerial photo of 2025 (CC0): about twenty small beds in rows with grass between them, bushes along both sides, white
// tables. Where a bed lies is seen, to half a metre; what grows in it is a guess. Metres, x east and z south.

/** The garden inside its hedges, for KEPT in features/pitches.js: nothing is planted there by chance. */
export const KLIPPAN_KEPT = [[[-3335.4, 1756], [-3306.6, 1761.2], [-3308.4, 1779.4], [-3337.6, 1774.2]]];

const TURN = -0.18; // the beds lie along the fence
const BEDS = [
  ['greens', -3333.2, 1757.9], ['potatoes', -3328.6, 1758.3], ['greens', -3328.8, 1760], ['blooms', -3322.8, 1759.4], ['beans', -3317.6, 1760.8], ['potatoes', -3317.9, 1762.4], ['greens', -3313, 1761.2], ['blooms', -3313.3, 1762.9],
  ['potatoes', -3326.2, 1763], ['greens', -3326.5, 1764.6], ['potatoes', -3321.6, 1764.2], ['blooms', -3321.9, 1765.9], ['greens', -3317.2, 1765], ['potatoes', -3313.4, 1765.6], ['potatoes', -3313.7, 1767.2],
  ['beans', -3323.8, 1768.8], ['greens', -3324.1, 1770.4], ['blooms', -3318.8, 1769.2], ['potatoes', -3319.1, 1770.9], ['greens', -3323.4, 1773.4], ['blooms', -3318.6, 1773.2],
];
/** What stands in the lists of gardens.js: list, x, z, turn, luck (which also picks its colour). */
export const KLIPPAN_THINGS = [
  ...BEDS.map(([crop, x, z], i) => [crop, x, z, TURN, (i * 0.382) % 1]),
  ['table', -3324.9, 1760.6, 0.4, 0.6], ['table', -3314.9, 1771.8, 1.1, 0.7], ['compost', -3321.4, 1772.2, TURN, 0.5], ['compost', -3320, 1775.6, TURN, 0.9], ['barrel', -3311, 1768.4, 0, 0.2], ['barrel', -3330.6, 1761.2, 0, 0.8],
];

/** Loose bushes: x, z, how wide, m. */
export const KLIPPAN_BUSHES = [
  [-3335, 1759.6, 2.2], [-3335.2, 1763.2, 2.4], [-3334.6, 1766.8, 2], [-3335.8, 1770.4, 2.4], [-3333.8, 1773, 2.2], [-3329.6, 1762.8, 1.8], [-3327.4, 1774.4, 1.8], [-3317.4, 1777.4, 1.7],
  [-3309, 1763, 2.4], [-3308.4, 1766.4, 2.2], [-3309.8, 1769.6, 1.8], [-3312.2, 1773.6, 2.4], [-3310.2, 1776.6, 1.8],
];
