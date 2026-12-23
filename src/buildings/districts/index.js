// Districts with a table of their own: each file exports LOOKS (see ../suburbs.js) and settle(buildings, chance), which sets `b.look` and heights.
import * as chalmers from './chalmers.js';
import * as guldheden from './guldheden.js';
import * as hogsbo from './hogsbo.js';
import * as newTown from './new-town.js';

const DISTRICTS = [chalmers, guldheden, hogsbo, newTown];

export const DISTRICT_LOOKS = Object.assign({}, ...DISTRICTS.map((d) => d.LOOKS));
export const settleDistricts = (buildings, chance) => DISTRICTS.reduce((n, d) => n + d.settle(buildings, chance), 0);
