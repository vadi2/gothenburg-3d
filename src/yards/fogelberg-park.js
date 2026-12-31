// The playground on the hill in Fogelbergsparken (T46), read off the city's aerial photos of 2021 and 2025 (CC0) to about half a metre: trodden earth under the trees, a square of sand in timbers, and a table.
// Which two things stand by the sand is a guess: from above one is a pale thing 2 m across with a long shadow, the other something with branches, for which a source on the park names a fallen trunk to climb on.
import { playPlaces } from './kalltorp-play.js';

const EARTH = [[-184, 1204], [-181, 1197], [-172, 1192.6], [-166, 1194.4], [-160, 1199.4], [-152, 1196], [-149.6, 1191], [-141, 1189.4], [-133.6, 1192.6], [-129, 1197.4], [-126, 1204], [-131, 1206.6], [-137, 1204.4], [-144, 1205.6],
  [-151, 1204.6], [-158, 1206.4], [-163, 1209], [-170, 1210.6], [-174, 1207], [-179, 1207.4]];
const SAND = [[-141.4, 1197.2], [-137.4, 1197.2], [-137.4, 1201.2], [-141.4, 1201.2]];
/** For BESIDE in features/pitches.js: the later is seen. */
export const FOGELBERG_GROUND = [['playsand', EARTH], ['beachsand', SAND]];
/** Nothing is planted or set out there by chance. */
export const FOGELBERG_KEPT = [EARTH];

/** Things as [sort, x, z, rot, luck, paint], see play-models.js; edge: timbers. */
const PLACE = {
  things: [['tower', -147.4, 1196.4, 0.3, 0.4, 3], ['logs', -167.6, 1205, 0.5, 0.5, 3]],
  edge: SAND.map((a, i) => [...a, ...SAND[(i + 1) % 4]]),
};
/** For placePlay(). */
export const fogelbergPlay = (ctx) => playPlaces(ctx, [PLACE]);
/** For features/doorsteps.js. */
export const FOGELBERG_PICNICS = [{ x: -127.6, z: 1217.6, rot: 0.1 }];
