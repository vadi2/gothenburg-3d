// Halls that tracks lead into (T10). Where the tracks meet the walls: roads.json; tests/depot-gates.mjs keeps the two together. docs/reference/depots.md
import { INDUSTRY } from '../styles.js';
import { settleHouses } from './settle.js';

const CONCRETE = '#c9c8c2', PALE = '#cfc9bb', RED = '#a8433a';

/** The tram depot on Ringön, two halls of smooth pale slabs. That the gates are blue is a guess. */
const RINGON = [
  [145.7, -1860], [141.3, -1861.7],
];
export const DEPOT_WALLS = { blind: 1, gable: CONCRETE, art: [{ kind: 'trackGates', tracks: RINGON, wall: CONCRETE, hex: '#3f6687', slits: 13, min: 0.5 }] };
