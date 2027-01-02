// The benches before the former restaurant on Guldhedstorget: the map has them in its low wall. On the city's aerial photos of 2025 (CC0) two stand before the hedge; that the others do, and all with their backs to it, is a guess.
const O = [16.7, 1953], A = (31 * Math.PI) / 180, C = Math.cos(A), S = Math.sin(A); // as the restaurant: src/features/landmarks/guldhedstorget.js
const ROW = 3.8; // m from the restaurant's front to the middle of a bench

/** Where a bench that the map has at x, z stands, and how it is turned; null if it is none of these. */
export function squareBench(x, z) {
  const u = (x - O[0]) * C + (z - O[1]) * S, v = (z - O[1]) * C - (x - O[0]) * S; // along the front, and away from it
  return u > 9 && u < 28 && v > 0 && v < ROW ? { x: O[0] + u * C - ROW * S, z: O[1] + u * S + ROW * C, rot: -A } : null;
}
