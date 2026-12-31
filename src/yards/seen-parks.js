// The places in parks and gardens that T46 reads off photos, each with a file of its own, gathered here: the lists that many change (features/pitches.js, features/seen-courts.js, seen-yards.js, play.js)
// name this file once each, and a new place changes nothing there.
import { GARDEN_PLAY_GROUND, GARDEN_PLAY_KEPT, GARDEN_PLAY_SHRUBS, gardenPlay } from './garden-play.js';
import { TERRACE_GARDEN_KEPT, TERRACE_GARDEN_SHRUBS } from './gotaplatsen-garden.js';
import { JUBILEE_GROUND, jubileePlay } from './jubileumsparken.js';
import { KUNGSHOJD_GROUND, KUNGSHOJD_KEPT, kungshojdPlay } from './kungshojd-play.js';
import { GOLF_GROUND, GOLF_KEPT } from './nya-allen-golf.js';
import { ROUNDABOUT_GROUND } from './roundabouts.js';
import { SILVERKALLA_GROUND, SILVERKALLA_KEPT } from './silverkalla-beds.js';

/** For BESIDE in features/pitches.js: the later is seen. */
export const PARKS_GROUND = [...JUBILEE_GROUND, ...GARDEN_PLAY_GROUND, ...KUNGSHOJD_GROUND, ...GOLF_GROUND, ...ROUNDABOUT_GROUND, ...SILVERKALLA_GROUND];
/** Rings in which nothing is planted or set out by chance. */
export const PARKS_KEPT = [...SILVERKALLA_KEPT, ...TERRACE_GARDEN_KEPT, ...GARDEN_PLAY_KEPT, ...KUNGSHOJD_KEPT, ...GOLF_KEPT];
/** What features/seen-courts.js plants. */
export const PARKS_SHRUBS = [...TERRACE_GARDEN_SHRUBS, ...GARDEN_PLAY_SHRUBS];
/** For placePlay(). */
export const parksPlay = (ctx) => [...jubileePlay(ctx), ...gardenPlay(ctx), ...kungshojdPlay(ctx)];
