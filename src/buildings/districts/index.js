// Districts with a table of their own: each file exports LOOKS (see ../suburbs.js) and settle(buildings, chance), which sets `b.look` and heights.
import * as chalmers from './chalmers.js';
import * as guldheden from './guldheden.js';
import * as hogsbo from './hogsbo.js';
import * as langgatorna from './langgatorna.js';
import * as lindholmen from './lindholmen.js';
import * as newTown from './new-town.js';
import * as olofshojd from './olofshojd.js';
import * as parks from './parks.js';
import * as sannegard from './sannegard.js';
import * as works from './works.js';

const DISTRICTS = [chalmers, guldheden, hogsbo, newTown, lindholmen, sannegard, langgatorna, olofshojd, parks, works];

export const DISTRICT_LOOKS = Object.assign({}, ...DISTRICTS.map((d) => d.LOOKS));
export const settleDistricts = (buildings, chance) => DISTRICTS.reduce((n, d) => n + d.settle(buildings, chance), 0);
