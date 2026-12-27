// The allotments by Delsjövägen: the car park, and where their lanes lie, so that the map's thin paths do not show beside them. src/yards/far.js says what is read here.
import { ALLOTMENT_PARK, LANES } from '../delsjon-ground.js';
import { band } from '../kortedala-torg.js';
export { ALLOTMENT_RAIL as BLOCKS, ALLOTMENT_ROWS as ROWS } from '../delsjon-ground.js';
export const GRAVEL = [ALLOTMENT_PARK];
export const SURVEYED = ['Allotments by Delsjövägen'];
/** Half a metre more than the lane on either side: the map's line of the same lane lies up to 2 m from its middle, and the paths to the houses still end close to it. */
export const PATHLESS = LANES.map(([line, wide]) => band(line, wide + 1));
/** The common beds under the power line, four rows of them; what grows there is invented. */
export const PLOTS = [[[4099.8, 1167.8], [4116.2, 1167.8]], [[4102.6, 1175.8], [4116.2, 1175.8]], [[4088.8, 1174.4], [4096.2, 1174.4]], [[4100, 1195.6], [4108.6, 1195.6]]];
