// The places in parks and gardens that T46 reads off photos, each with a file of its own, gathered here: the lists that many change (features/pitches.js, features/seen-courts.js, seen-yards.js, play.js)
// name this file once each, and a new place changes nothing there.
import { AVENYN_KERB, AVENYN_WALK } from './avenyn-walk.js';
import { CAFE_GROUND, CAFE_KEPT } from './garden-cafe.js';
import { FOGELBERG_GROUND, FOGELBERG_KEPT, fogelbergPlay } from './fogelberg-park.js';
import { GARDEN_PLAY_GROUND, GARDEN_PLAY_KEPT, GARDEN_PLAY_SHRUBS, gardenPlay } from './garden-play.js';
import { TERRACE_GARDEN_KEPT, TERRACE_GARDEN_SHRUBS } from './gotaplatsen-garden.js';
import { JUBILEE_GROUND, jubileePlay } from './jubileumsparken.js';
import { KATRINELUND_GROUND, KATRINELUND_KEPT, KATRINELUND_SHRUBS } from './katrinelund-yard.js';
import { KUNGSHOJD_GROUND, KUNGSHOJD_KEPT, kungshojdPlay } from './kungshojd-play.js';
import { GOLF_GROUND, GOLF_KEPT } from './nya-allen-golf.js';
import { RODA_STEN_GROUND, RODA_STEN_KEPT } from './roda-sten-park.js';
import { ROUNDABOUT_GROUND } from './roundabouts.js';
import { SILVERKALLA_GROUND, SILVERKALLA_KEPT } from './silverkalla-beds.js';
import { WIESELGREN_GROUND, WIESELGREN_KEPT } from './wieselgren-loop.js';

/** For BESIDE in features/pitches.js: the later is seen. */
export const PARKS_GROUND = [...JUBILEE_GROUND, ...GARDEN_PLAY_GROUND, ...KUNGSHOJD_GROUND, ...GOLF_GROUND, ...ROUNDABOUT_GROUND, ...SILVERKALLA_GROUND,
  ...RODA_STEN_GROUND, ...CAFE_GROUND, ...AVENYN_KERB, ...AVENYN_WALK, ...KATRINELUND_GROUND, ...WIESELGREN_GROUND, ...FOGELBERG_GROUND];
/** Rings in which nothing is planted or set out by chance. */
export const PARKS_KEPT = [...SILVERKALLA_KEPT, ...TERRACE_GARDEN_KEPT, ...GARDEN_PLAY_KEPT, ...KUNGSHOJD_KEPT, ...GOLF_KEPT, ...RODA_STEN_KEPT, ...CAFE_KEPT,
  ...AVENYN_WALK.map(([, ring]) => ring), ...KATRINELUND_KEPT, ...WIESELGREN_KEPT, ...FOGELBERG_KEPT];
/** What features/seen-courts.js plants. */
export const PARKS_SHRUBS = [...TERRACE_GARDEN_SHRUBS, ...GARDEN_PLAY_SHRUBS, ...KATRINELUND_SHRUBS];
/** For placePlay(). */
export const parksPlay = (ctx) => [...jubileePlay(ctx), ...gardenPlay(ctx), ...kungshojdPlay(ctx), ...fogelbergPlay(ctx)];
