// Districts with a table of their own: each file exports LOOKS (see ../suburbs.js) and settle(buildings, chance), which sets `b.look` and heights.
import * as chalmers from './chalmers.js';
import * as guldheden from './guldheden.js';

const DISTRICTS = [chalmers, guldheden];

export const DISTRICT_LOOKS = Object.assign({}, ...DISTRICTS.map((d) => d.LOOKS));
export const settleDistricts = (buildings, chance) => DISTRICTS.reduce((n, d) => n + d.settle(buildings, chance), 0);
