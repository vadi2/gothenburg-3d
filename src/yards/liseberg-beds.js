// Low clipped box between Liseberg's main walk and the beds beside it (T46): along the outer edges of WALK_BEDS in pipeline/small_parks.py, 0.25 m inside. The aerial photos of 2021 and 2025 (CC0)
// show the strips with a pale rim; that low hedges and white fences stand there says docs/reference/liseberg-inside.md. Which of the two stands where is a guess, and so is the height.
import { row } from './linnegatan-west-gardens.js';

const EDGES = [[[1424.5, 1158.7], [1432.2, 1159.2], [1434.2, 1162.1], [1445.2, 1165.2], [1453.2, 1180.8], [1464.2, 1198.7], [1468.2, 1206.6]], [[1472.8, 1215.1], [1479, 1227.6]]];

/** Rows as features/yards.js takes them. */
export const WALK_HEDGES = EDGES.flatMap((line) => line.slice(1).map((to, i) => row(line[i], to, { h: 0.45, wide: 0.45, luck: 0.4 })));
