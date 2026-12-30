// Where Annedalskyrkan stands; the church itself is in annedal.js.
import { rect } from './facade.js';
import { annedal } from './annedal.js';

const halfRound = (x, z, r, s) => Array.from({ length: 9 }, (_, i) => { const a = Math.PI * (i / 8 - 0.5); return [x + s * r * Math.cos(a), z + r * Math.sin(a)]; });
/** What stands outside the church's outline on the map: stair turret, eastern bays, and the rims of chapel and apse. */
const CHURCH_SOLIDS = [rect(-22.1, -18.5, -17.8, -14.2), rect(-12.6, 13.4, 13, 14.2), halfRound(23.4, 4.8, 4, 1), halfRound(-22.3, 4.7, 4.7, -1)];

export default [
  { name: 'Annedalskyrkan', at: [-759.7, 2231.1], origin: [-759.7, 2231.1], heading: 89.3, door: [24.4, 10], hall: true, solids: CHURCH_SOLIDS, build: annedal },
];
