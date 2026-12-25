// The yard of the school in Toltorp (T63): its ball court behind fences, the play yard before the long house and the garden south of the court, after the
// city's aerial photo of 2021, to about half a metre. Where each thing stands is seen; which sort it is and how high the fences are is partly guessed from the shadows.
// The court itself is in the pitches layer. See docs/reference/toltorp.md.
import { onGround } from './skar-play.js';
import { fenceBars } from './preschool.js';

const PATH = [[1720.6, 3506.7], [1720.4, 3513.3], [1721.4, 3517.2], [1723.9, 3521.7], [1728.9, 3526.1], [1735.6, 3529.7], [1742.2, 3533.3], [1748.9, 3534.6], [1755, 3534.2], [1761.1, 3531.1], [1766.7, 3526.1], [1771.7, 3520.6]]; // the outer edge of the path round the play yard
const BED = [[1722.9, 3508.3], [1722.9, 3513.3], [1724.4, 3518.3], [1728.9, 3523.3], [1736.1, 3527.5], [1742.2, 3530.6], [1748.9, 3532.1], [1755.6, 3531.7], [1760, 3529.7], [1763.6, 3526.1]]; // its inner edge: a bed of shrubs lies between it and the play yard
const LEFT = [[1725.7, 3509.7], [1727.2, 3515.6], [1730.3, 3519.4], [1734.4, 3521.6], [1733.3, 3518.3], [1733.3, 3515], [1731.1, 3510.8]], RIGHT = [[1754.2, 3521.4], [1752.8, 3524.4], [1751.9, 3528.3], [1758.3, 3526.9], [1761.1, 3524.2], [1757.2, 3521.7]]; // soft and green

/** For BESIDE in features/pitches.js: surface and outline in metres, east and south. */
export const TOLTORP_GROUND = [
  ['concrete', [...PATH, [1768.3, 3520.3], [1763.6, 3526.1], ...BED.slice(0, -1).reverse()]],
  ['concrete', [[1718.3, 3501.1], [1720.6, 3506.7], [1722.9, 3508.3], [1725.7, 3509.7], [1731.1, 3510.8], [1757.2, 3521.7], [1761.1, 3524.2], [1763.6, 3526.1], [1768.3, 3520.3], [1725.3, 3501.9], [1724, 3500.5]]], // along the house
  ['gravel', [[1731.1, 3510.8], [1733.3, 3515], [1733.3, 3518.3], [1734.4, 3521.6], [1738.9, 3526.2], [1747.8, 3527.8], [1751.9, 3528.3], [1752.8, 3524.4], [1754.2, 3521.4], [1757.2, 3521.7]]],
  ['rubber', LEFT], ['rubber', RIGHT],
  ['gravel', [[1721.4, 3517.2], [1723.9, 3521.7], [1728.9, 3526.1], [1735.6, 3529.7], [1742.2, 3533.3], [1748.3, 3534.5], [1750.5, 3539.4], [1748.3, 3545], [1738, 3543], [1733.3, 3538], [1726.7, 3533.3], [1719.4, 3528.3], [1717.8, 3525], [1713.3, 3523.9], [1713.3, 3520.5]]], // beyond the path, among the trees
  ['concrete', [[1672.5, 3509], [1680.5, 3513.8], [1682.3, 3517.9], [1685.3, 3521.7], [1689.8, 3519], [1693.2, 3519.6], [1694.8, 3522.5], [1702.8, 3525], [1705, 3526.3], [1704, 3528.8], [1700.3, 3529.7], [1696.5, 3527.1], [1693.2, 3526.3], [1689, 3527.7], [1683.2, 3527.7], [1679.2, 3523.3], [1677.3, 3515.8], [1671.8, 3510.4]]], // the garden with its tables
];

/** Things as [sort, x, z, rot, luck, paint], see play-models.js. */
const THINGS = [
  ['tower', 1739.2, 3518.3, 0.9, 0.4, 3], ['swings', 1748.6, 3519.4, -0.46, 0.4, 1], ['rocker', 1750.4, 3525, 0.6, 0.6, 1], ['nest', 1728.9, 3513.6, 0.7, 0.3, 3],
  ['sandpit', 1723.6, 3525.1, 0.5, 0.5, 3], ['swings', 1743.9, 3536.6, 0.7, 0.7, 1], ['logs', 1741.5, 3541, -0.4, 0.4, 3],
];

/** Fences as height, m, and lines: high behind the goals, low along the sides, with a way in at the western corner and one at the north-east. */
const FENCES = [
  [3.5, [[[1679.6, 3489], [1671.8, 3507.3]], [[1715.6, 3504.4], [1707.8, 3522.8]]]], // 0.7 m outside the court: the goals reach that far back
  [1.1, [[[1679.8, 3488.9], [1712.6, 3503]], [[1674.7, 3508.7], [1707.6, 3522.8]]]],
];
const BAY = 2.5; // m from post to post
const bays = ([[x0, z0], [x1, z1]]) => {
  const n = Math.round(Math.hypot(x1 - x0, z1 - z0) / BAY), at = (i) => [x0 + ((x1 - x0) * i) / n, z0 + ((z1 - z0) * i) / n];
  return Array.from({ length: n }, (_, i) => [...at(i), ...at(i + 1)]);
};

/** Fences of one height, as in FENCES, as a place for placePlay(): its middle and how far it reaches. */
export function fencePlace(x, z, r, [high, lines]) {
  const fence = { colour: '#83898a', high, bays: lines.flatMap(bays), leaves: [] };
  return { x, z, r, edge: [], things: [], fence, posts: fenceBars(fence) };
}

/** The yard as places for placePlay(). */
export const toltorpYard = (ctx) => [
  { x: 1738, z: 3522, r: 32, edge: [], things: onGround(ctx, THINGS) },
  ...FENCES.map((f) => fencePlace(1693.7, 3505.9, 26, f)),
];
