// Sports pitches: turf, asphalt, clay or sand with the lines of the game that is played there, and goals, baskets and nets.
// Where, which sport and what surface comes from the map (pipeline/pitches.py and far_pitches.py); the sizes from the rules of each game.
// Everything is laid once, a little per frame. The lines are worked out in the shader, so they stay sharp close up and thin out far off.
import { HOGSBO_PLACES } from '../yards/hogsbo-play.js';
import { SPORTS_GROUND } from '../yards/sports-ground.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { drape } from '../core/drape.js';
import { flatToXZArray, pointInRing, triangulateRings } from '../core/geo.js';
import { onGrid } from '../core/height-field.js';
import { Grid } from '../core/spatial.js';
import { likeMesh } from '../core/warm-programs.js';
import { model, box, cyl } from './street-models.js';
import { GRAVEL_TRACK, LANE, OVALS, TRACKS } from './pitches/tracks.js';
import { COURT_GROUND } from '../yards/kalleback-court.js';
import { LUNDEN_GROUND } from '../yards/lunden-play.js';
import { RING_GROUND } from '../yards/kalleback-ring.js';
import { STEP_GROUND } from '../yards/kalleback-steps.js';
import { SITE, SITE_GROUND } from '../yards/kalleback-site.js';
import { BRUNNSBO_GROUND } from '../yards/brunnsbo-play.js';
import { HOGSBO_GROUND, HOGSBO_YARD } from '../yards/hogsbo-play.js';
import { SKAR_GROUND } from '../yards/skar-play.js';
import { KVILLERED_GROUND } from '../yards/kvillered-courts.js';
import { KILSGATAN_GROUND } from '../yards/kilsgatan-ground.js';
import { SKALLTORP_GROUND } from '../yards/skalltorp-play.js';
import { SLATTA_GROUND } from '../yards/slatta-damm-play.js';
import { KALLTORP_GROUND } from '../yards/kalltorp-play.js';
import { PATIO_GROUND } from '../yards/kalltorp-patios.js';
import { PRISON_GROUND } from '../yards/harlanda-prison-yard.js';
import { HEDEN_GROUND } from '../yards/heden-play.js';
import { NACKROS_GROUND } from '../yards/nackros-play.js';
import { PARKS_GROUND } from '../yards/seen-parks.js';
import { STAGE_GROUND } from '../yards/teatern-stage.js';
import { ENTRANCE_GROUND } from '../yards/entrance-ground.js';
import { SLOTTSSKOGEN_GROUND } from '../yards/slottsskogen-ground.js';
import { LINDHOLMSTORGET_GROUND } from '../yards/lindholmstorget.js';
import { PARK_GROUND } from '../yards/park-ground.js';
import { SCHOOL_YARDS } from '../yards/school-yards.js';
import { RIDING_GROUND } from '../yards/riding-ground.js';
import { SCRUB_GROUND } from '../yards/river-scrub.js';
import { TERRACE_GROUND } from '../yards/skar-terraces.js';
import { PLATFORM_GROUND } from '../yards/hill-platform.js';
import { BLACK_ROW_GROUND } from '../yards/black-rows.js';
import { ROW_GROUND } from '../yards/harlanda-rows.js';
import { PLACE_GROUND, PLACES } from '../yards/harlanda-places.js';
import { LUNDBY_SCHOOL_GROUND } from '../yards/lundby-school-yard.js';
import { TOLTORP_GROUND } from '../yards/toltorp-school-yard.js';
import { KARL_GUSTAV_GROUND } from '../yards/karl-gustavsgatan-yard.js';
import { KARL_GUSTAV_COURT } from '../yards/karl-gustavsgatan-court.js';
import { NORDOST_GROUND } from '../yards/nordost-deck.js';
import { MUSEUM_GARDEN, MUSEUM_GROUND } from '../yards/museum-forecourt.js';
import { near } from '../yards/near.js';
import { SEEN_GROUND, SEEN_KEPT } from '../yards/seen-yards.js';
import { GRIMMERED_PRESCHOOL_GROUND } from '../yards/grimmered-preschool.js';
import { MOSSE_SCHOOL_GROUND } from '../yards/mosse-school-yard.js';
import { TOLTORP_WEST_GROUND } from '../yards/toltorp-west-play.js';
import { OLOFSHOJD_GROUND } from '../yards/olofshojd-corner.js';
import { GRIMMERED_GROUND } from '../yards/grimmered-grounds.js';
import { GARDEN_GROUND } from '../yards/karralund-gardens.js';
import { KARRALUND_GROUND } from '../yards/karralund-grounds.js';
import { FLATS_GROUND } from '../yards/motorway-flats-gardens.js';
import { YARD_GROUND } from '../yards/anggarden-yards.js';
import { DELSJON_GROUND } from '../yards/delsjon-ground.js';
import { ZOO_CAFE_GROUND } from '../yards/zoo-cafe.js';
import { PAVILION_GROUND } from '../yards/pavilion-garden.js';
import { CHURCH_GROUND } from '../yards/hogsbo-church.js';
import { CARE_GROUND } from '../yards/care-home-court.js';
import { KAGGELED_GROUND, KAGGELED_SQUARE } from '../yards/kaggeledstorget.js';
import { KEILLERS_GROUND } from '../yards/keillers-pond-ground.js';
import { CREEK_PLAY_GROUND } from '../yards/kvillebacken-play.js';
import { FJARDINGS_GROUND } from '../yards/fjardings-play.js';
import { DANCE_FLOOR } from '../yards/kvillebacken-dance.js';
import { LUNDBY_GROUND } from '../yards/lundby-grounds.js';
import { WILD_GROUND } from '../yards/lundby-wild.js';
import { QUAY_PAINT } from '../yards/frihamnen-paint.js';
import { RAMBERG_GROUND } from '../yards/ramberg-yard-ground.js';
import { JOHANNEBERG_GROUND } from '../yards/johannebergsskolan-yard.js';
import { RINGON_GROUND } from '../yards/ringon-park.js';
import { YARD_GROUND as RINGON_YARD_GROUND } from '../yards/ringon-yards.js';
import { GROUND as OLD_IRON_GROUND } from '../yards/steel-yards.js';
import { QUAY_GROUND } from '../yards/ringon-quays.js';
import { YARD_GROUND as GULLBERG_YARD_GROUND } from '../yards/gullberg-concrete.js';
import { OVERAS_GROUND } from '../yards/overas-grounds.js';
import { WEST_GROUND } from '../yards/west-play.js';
import { DELSJO_GROUND } from '../yards/delsjo-grounds.js';
import { HAGA_PLAY_GROUND } from '../yards/haga-play.js';
import { NURSERY_GROUND } from '../yards/linnegatan-nursery.js';
import { SLAB_FLOORS } from '../yards/slab-floors.js';
import { MASTHUGG_GARDEN, MASTHUGG_GROUND } from '../yards/masthuggstorget.js';
import { MASTHUGGET_PLAY_GROUND, MASTHUGGET_PLAY_KEPT } from '../yards/masthugget-play.js';

export const LIFT = 0.03, TOL = 0.03;  // m above the ground, and how far it may miss that. What lies on a yard of asphalt (car-park-ground.js: higher) or beyond the city (coarser) says its own height, in dm, after its outline
const SQUARE = 400, NEAR = 700;  // m: the goals and nets are drawn in squares, and how far they are seen
const ROOM = 0.6;               // m between a goal and the middle of a trunk
const TILE = 1200;              // m; one mesh for each square of this size
const PHOTOS = ['lawn', 'gravel', 'asphalt-worn', 'soil'], LAWN = 0, GRAVEL = 1, ASPHALT = 2, SOIL = 3;
const NONE = 0, FOOTBALL = 1, SMALL_FOOTBALL = 2, BASKETBALL = 3, TENNIS = 4, BEACH = 5, HOCKEY = 6, MULTI = 7, PADEL = 8, PLAIN_FOOTBALL = 9, TRACK = 10; // TRACK + the number of lanes
// Colour, photo, colour of the lines and how much is left of them.
// The ball court on Heden (ballcourt) shows none from the air.
// New ground is a file in yards/near/, with COLOURS of its own if none of these is right: no line here (yards/near.js).
const SURFACES = {
  hogsbogravel: ['#75736f', GRAVEL, '#d6d2c8', 0],
  turf: ['#5c7040', LAWN, '#e4e6de', 0.9], grass: ['#667a3c', LAWN, '#dfe2d8', 0.75], asphalt: ['#6a6a68', ASPHALT, '#d6d5cd', 0.75], concrete: ['#8f8d86', ASPHALT, '#e0dfd8', 0.7],
  dust: ['#8a7f70', SOIL, '#ffffff', 0], // the ponies' ring in Slottsskogen
  mist: ['#8f99a3', ASPHALT, '#ffffff', 0], mustard: ['#b3913f', ASPHALT, '#ffffff', 0], palestone: ['#b3aea2', ASPHALT, '#ffffff', 0], cream: ['#c4b596', ASPHALT, '#ffffff', 0], // the entrance park, Slottsskogen: yards/entrance-ground.js, slottsskogen-ground.js
  dustyturf: ['#485e49', LAWN, '#ffffff', 0], // on Heden: pipeline/pitch_looks.py
  scrub: ['#77705a', LAWN, '#ffffff', 0], scrubgreen: ['#6a6b46', LAWN, '#ffffff', 0], // beside the railway in Mölndal: river-scrub.js
  museumgravel: ['#a09084', GRAVEL, '#ffffff', 0], museumwalk: ['#b2ad9f', GRAVEL, '#ffffff', 0], museumslab: ['#a08d84', ASPHALT, '#ffffff', 0], museumlawn: ['#6c7a3f', LAWN, '#ffffff', 0], // yards/museum-forecourt.js: every path ends at them too
  yardgrey: ['#84888c', ASPHALT, '#ffffff', 0], yardstone: ['#8c877e', ASPHALT, '#ffffff', 0], // yards/allotment-square.js, masthugg-terrace-yard.js: every path ends at them, see yards/laid-ground.js
  yardgravel: ['#7e7e79', GRAVEL, '#ffffff', 0], yardgrit: ['#686a6a', GRAVEL, '#ffffff', 0], ironyard: ['#686560', GRAVEL, '#ffffff', 0], // yards/steel-yards.js
  craneyard: ['#777574', ASPHALT, '#ffffff', 0], containeryard: ['#8b847d', GRAVEL, '#ffffff', 0], containersand: ['#9a836c', GRAVEL, '#ffffff', 0], // yards/crane-yard.js
  storegravel: ['#757574', GRAVEL, '#ffffff', 0], // yards/rail-store.js
  dogwood: ['#4f342f', LAWN, '#ffffff', 0], // yards/lundby-wild.js
  roughgrass: ['#8b8650', LAWN, '#ffffff', 0], // as the meadows beyond the edge of the map: riding-ground.js
  oldgrass: ['#5f7a3c', LAWN, '#ffffff', 0.06], // football fields whose lines have all but grown out
  putting: ['#7d8f50', LAWN, '#ffffff', 0], teeing: ['#6c8043', LAWN, '#ffffff', 0], fairway: ['#647a3e', LAWN, '#ffffff', 0], // the golf course: pipeline/golf_grounds.py
  brightturf: ['#4f8a52', LAWN, '#e4e6de', 0.6], courtsage: ['#5d6e5f', ASPHALT, '#d3dbd0', 0.8], // in northern Önnered: pipeline/far_pitches.py
  deepturf: ['#4b6b49', LAWN, '#e4e6de', 0.9], // its shades are read off a photo: pipeline/pitch_looks.py, pitches.py
  nightturf: ['#2f4433', LAWN, '#c9d0c8', 0.9], // new turf, nearly black from the air: there too
  worngrass: ['#7d7b61', LAWN, '#ffffff', 0], // by Karl Johansskolan, there too
  darkturf: ['#505f4c', LAWN, '#e4e6de', 0.9], // yards/care-home-court.js
  blueturf: ['#3b679d', LAWN, '#e4e6de', 0.9], // padel at (-4421,210)
  trodden: ['#5b564a', SOIL, '#ffffff', 0], slate: ['#51575a', ASPHALT, '#ffffff', 0], paleturf: ['#6c8563', LAWN, '#e4e6de', 0.9], // yards/slottsskogen-ground.js; paleturf: pitch_looks.py too
  plikta: ['#877b73', GRAVEL, '#ffffff', 0], playsand: ['#a08a70', SOIL, '#ffffff', 0], pathstone: ['#9c9480', ASPHALT, '#ffffff', 0], lilac: ['#868793', ASPHALT, '#ffffff', 0], lagoon: ['#5f8d95', ASPHALT, '#ffffff', 0], // Plikta: yards/slottsskogen-ground.js
  darkbark: ['#66493c', SOIL, '#ffffff', 0], // yards/lindholmstorget.js
  yellow: ['#c9a035', ASPHALT, '#ffffff', 0], // soft ground under swings: yards/hogsbo-grounds.js
  bluecourt: ['#24709f', ASPHALT, '#e8ecec', 0.9], courtgreen: ['#647261', ASPHALT, '#ffffff', 0], // tennis at (-4153,479), and round it
  aqua: ['#9db6b5', ASPHALT, '#ffffff', 0], // soft ground: yards/majorna-nurseries.js
  depotbrown: ['#83756a', ASPHALT, '#ffffff', 0], // there too
  mint: ['#577a56', ASPHALT, '#ffffff', 0],
  turquoise: ['#699f8a', ASPHALT, '#ffffff', 0], rose: ['#c0737a', ASPHALT, '#ffffff', 0], // rubber: yards/west-play.js
  green: ['#3f7252', ASPHALT, '#ffffff', 0], white: ['#d2d1ca', ASPHALT, '#ffffff', 0], // rubber and paint: yards/brunnsbo-play.js
  paved: ['#b5a78f', ASPHALT, '#e0dfd8', 0.7], // school yards: pipeline/guldheden_yards.py
  johannebergSetts: ['#988b86', ASPHALT, '#ffffff', 0], johannebergRed: ['#987a70', ASPHALT, '#ffffff', 0], johannebergPlanks: ['#776d64', ASPHALT, '#ffffff', 0], // by the schools of architecture and electronics: yards/johannebergsskolan-yard.js
  cobbles: ['#77706a', ASPHALT, '#ffffff', 0], // round the masts on Masthuggstorget: yards/masthuggstorget.js
  paddock: ['#a99e8e', SOIL, '#ffffff', 0], // a riding ground: yards/karralund-grounds.js
  painted: ['#cfcec6', ASPHALT, '#ffffff', 0], // the lines of a game, there too
  playstone: ['#9e9690', ASPHALT, '#ffffff', 0], // smooth floor of play places in Vasaparken: yards/park-ground.js
  playcoral: ['#bd5a5b', ASPHALT, '#ffffff', 0], playsage: ['#73886f', ASPHALT, '#ffffff', 0], // rubber: yards/garden-play.js
  playrim: ['#a6857c', ASPHALT, '#ffffff', 0], avenyn: ['#968b86', ASPHALT, '#ffffff', 0], // there too: round those floors, and the paving by Avenyn
  parkgravel: ['#5d4e4a', GRAVEL, '#ffffff', 0], // porphyry: yards/keillers-pond-ground.js
  schoolslab: ['#968a86', ASPHALT, '#ffffff', 0], schoolline: ['#b0b1ab', ASPHALT, '#ffffff', 0], // yards/slab-floors.js
  schoolasphalt: ['#3b3b40', ASPHALT, '#ffffff', 0], // the yard of Rambergsskolan: yards/ramberg-yard-ground.js
  coral: ['#c0614f', ASPHALT, '#ffffff', 0], seafoam: ['#58b0ac', ASPHALT, '#ffffff', 0], leafrubber: ['#5a8250', ASPHALT, '#ffffff', 0], // rubber: yards/kvillebacken-play.js, fjardings-play.js
  dancepurple: ['#8a4a8c', ASPHALT, '#ffffff', 0], // yards/kvillebacken-dance.js
  grating: ['#2d2f30', ASPHALT, '#ffffff', 0], // yards/frihamnen-paint.js
  gridstone: ['#6f6860', ASPHALT, '#ffffff', 0], playred: ['#b0354c', ASPHALT, '#ffffff', 0], // painted games: yards/ramberg-yard-ground.js
  tartan: ['#8a4a3b', ASPHALT, '#e6e2da', 0.9], clay: ['#94674f', SOIL, '#ece6dc', 0.9], sand: ['#c0aa82', SOIL, '#3f62a0', 0.95], beachsand: ['#b3a48d', SOIL, '#ffffff', 0], gravel: ['#a8998d', GRAVEL, '#d6d2c8', 0.35], greygravel: ['#8a857e', GRAVEL, '#ffffff', 0], redgravel: ['#958177', GRAVEL, '#ffffff', 0],
  ballcourt: ['#5088a6', ASPHALT, '#ffffff', 0], pink: ['#ae7b71', ASPHALT, '#ffffff', 0], teal: ['#3f9a82', ASPHALT, '#ffffff', 0], blue: ['#2b78ab', ASPHALT, '#ffffff', 0], sea: ['#4f8a80', ASPHALT, '#ffffff', 0], sky: ['#86a9b5', ASPHALT, '#ffffff', 0], lime: ['#95ad4d', ASPHALT, '#ffffff', 0], orange: ['#c98b50', ASPHALT, '#ffffff', 0], rubber: ['#50664f', ASPHALT, '#ffffff', 0], court: ['#968a79', ASPHALT, '#ffffff', 0], slab: ['#77766f', ASPHALT, '#ffffff', 0], rubble: ['#6e6b62', GRAVEL, '#ffffff', 0], mud: ['#6b6153', GRAVEL, '#ffffff', 0], grit: ['#5f6061', GRAVEL, '#ffffff', 0], straw: ['#85754c', LAWN, '#ffffff', 0],
  pale: ['#b5a98f', GRAVEL, '#ffffff', 0], stone: ['#98958a', ASPHALT, '#ffffff', 0], bark: ['#8a6a45', SOIL, '#ffffff', 0], red: ['#8e4735', ASPHALT, '#ecdfd4', 0.8], faded: ['#785652', ASPHALT, '#d9cfca', 0.6],
};
const PHOTO = { lawn: LAWN, gravel: GRAVEL, asphalt: ASPHALT, soil: SOIL };
for (const [name, [colour, photo]] of near('COLOURS').flatMap(Object.entries)) {
  if (SURFACES[name] || !(photo in PHOTO)) throw new Error(`yards/near/: ${SURFACES[name] ? `there is a surface ${name} already` : `${name} has no photo ${photo}`}`);
  SURFACES[name] = [colour, PHOTO[photo], '#ffffff', 0];
}
// What the map does not say.
const USUAL = { football: 'grass', basketball: 'asphalt', tennis: 'clay', beach: 'sand', hockey: 'turf', multi: 'asphalt', boules: 'gravel', skate: 'concrete', athletics: 'gravel', padel: 'turf' };
const TORPA_COURT = [[4435.3, -1750.6], [4442.8, -1746.9], [4433.4, -1732.8], [4427.4, -1736.9]]; // the ball court between the long houses of Östra Torpa (pipeline/torpa_play.py)
// Ground that the map does not have as what it is, seen on photos. World metres. A new place is a file in yards/near/, not a line here: yards/near.js.
export const BESIDE = [...HOGSBO_GROUND, ...SPORTS_GROUND,
  ['stone', [[-3648.8, 2045.0], [-3679.0, 2002.3], [-3677.0, 2000.8], [-3646.7, 2043.5]]], // from the brick flats at Klippan to the pavement: no lawn there on the aerial photos
  // The yard of the manor Stora Katrinelund, between the main house and its wings (docs/reference/stora-katrinelund.md).
  ['gravel', [[1250.8, 345], [1281.2, 341.3], [1284, 341], [1284, 352], [1279, 354], [1276.6, 356], [1273, 357], [1272.6, 360], [1271, 359.6], [1266, 359.6], [1262.8, 361], [1260.6, 357.5], [1259.8, 361.8], [1252.5, 362.6], [1251.6, 352]]],
  ...KARRALUND_GROUND,
  ...BRUNNSBO_GROUND,
  ...CREEK_PLAY_GROUND, ...FJARDINGS_GROUND,
  ...DELSJON_GROUND, ...ZOO_CAFE_GROUND,
  // The painted ball court south of Björkekärr's slabs, after the aerial photo of 2025 (pipeline/painted_court.py), without its butterflies.
  ['teal', [[2636.9, 2545.3], [2638.2, 2544.9], [2636.6, 2554.7], [2634.3, 2554.8]]],
  ['lime', [[2634.3, 2554.8], [2636.6, 2554.7], [2635.9, 2559.1], [2633.7, 2559.1]]],
  ['blue', [[2633.7, 2559.1], [2635.9, 2559.1], [2633.0, 2576.9], [2630.7, 2576.7], [2632.2, 2564.4]]],
  ['teal', [[2638.6, 2544.9], [2644.9, 2546.0], [2643.6, 2551.1], [2646.2, 2555.1], [2637.0, 2554.7]]],
  ['blue', [[2644.9, 2546.0], [2647.1, 2547.1], [2649.8, 2556.0], [2646.2, 2555.1], [2643.6, 2551.1]]],
  // Parks: the entrance park and Slottsskogen, a small yellow place north of Götaplatsen, a pitch without lines in the woods beyond the eastern edge.
  ...ENTRANCE_GROUND, ...SLOTTSSKOGEN_GROUND, ...PARK_GROUND, ...SCHOOL_YARDS, ...RIDING_GROUND, ...SCRUB_GROUND, ...LINDHOLMSTORGET_GROUND,
  // Skeppsbron beside the ship Eira: bare gravel up to the path (aerial photo of 2025).
  ['redgravel', [[-586.4, 180.4], [-588.3, 190], [-590.7, 198.5], [-593.2, 206], [-595.2, 211.8], [-600, 218], [-606.5, 216.5], [-611, 212.2], [-602.2, 198.4], [-591.7, 186.6]]],
  ['mustard', [[725.7, 957.1], [731.9, 955.8], [735.3, 959.4], [731.7, 963.6], [726.6, 961.9]]],
  ['redgravel', [[4273.5, -309], [4302, -323], [4307, -320], [4316, -308], [4323, -287], [4329, -273], [4333.5, -261], [4327, -257], [4315, -257], [4301, -244], [4296, -251], [4293, -268], [4287, -288], [4280, -303]]],
  ['lime', [[2637.0, 2554.7], [2646.2, 2555.1], [2647.1, 2558.2], [2646.2, 2566.2], [2641.8, 2564.4], [2636.3, 2559.1]]],
  ['teal', [[2646.2, 2555.1], [2649.8, 2556.0], [2648.7, 2569.8], [2646.2, 2566.2], [2647.1, 2558.2]]],
  ['blue', [[2636.3, 2559.1], [2641.8, 2564.4], [2646.2, 2566.2], [2644.0, 2573.3], [2642.5, 2581.8], [2633.3, 2577.3]]],
  ['teal', [[2646.2, 2566.2], [2648.7, 2569.8], [2646.6, 2582.4], [2642.5, 2581.8], [2644.0, 2573.3]]],
  ['orange', [[2638.2, 2544.9], [2638.6, 2544.9], [2637.0, 2554.7], [2636.3, 2559.1], [2633.3, 2577.3], [2633.0, 2576.9], [2635.9, 2559.1], [2636.6, 2554.7]]],
  ...LUNDEN_GROUND,
  ...JOHANNEBERG_GROUND, ...RINGON_GROUND, ...RINGON_YARD_GROUND, ...OLD_IRON_GROUND, ...QUAY_GROUND, ...GULLBERG_YARD_GROUND,
  ...RAMBERG_GROUND, ...KEILLERS_GROUND, ...DANCE_FLOOR, ...QUAY_PAINT, ...LUNDBY_GROUND, ...WILD_GROUND,
  ...OVERAS_GROUND, ...DELSJO_GROUND, ...WEST_GROUND,
  ...KAGGELED_GROUND, ...MUSEUM_GROUND, ...MASTHUGG_GROUND, ...MASTHUGGET_PLAY_GROUND,
  ...CARE_GROUND, ...LUNDBY_SCHOOL_GROUND,
  ['mint', TORPA_COURT],
  ...GRIMMERED_PRESCHOOL_GROUND,
  ...MOSSE_SCHOOL_GROUND, ...KARL_GUSTAV_GROUND, ...KARL_GUSTAV_COURT, ...NORDOST_GROUND, ...SEEN_GROUND, ...HAGA_PLAY_GROUND, ...NURSERY_GROUND,
  ...TOLTORP_WEST_GROUND, ...OLOFSHOJD_GROUND,
  ...PARKS_GROUND,
  ...GARDEN_GROUND,
  ...GRIMMERED_GROUND,
  ...BLACK_ROW_GROUND,
  ...ROW_GROUND, ...PLACE_GROUND, ...FLATS_GROUND, ...PAVILION_GROUND, ...YARD_GROUND,
  ...TRACKS, ...SKAR_GROUND, ...SLATTA_GROUND, ...SKALLTORP_GROUND, ...COURT_GROUND, ...SITE_GROUND, ...RING_GROUND, ...STEP_GROUND, ...TERRACE_GROUND, ...PLATFORM_GROUND, ...HEDEN_GROUND, ...NACKROS_GROUND, ...STAGE_GROUND, ...SLAB_FLOORS, ...PRISON_GROUND, ...CHURCH_GROUND, ...TOLTORP_GROUND, ...KALLTORP_GROUND, ...KVILLERED_GROUND, ...KILSGATAN_GROUND,
];
const TURF = ['turf', 'deepturf', 'nightturf', 'paleturf', 'darkturf', 'brightturf'];
const UNDER = [...TURF, 'grass', 'oldgrass', 'gravel']; // full size on one of these: the ground goes on for some metres outside the lines, but not over a running track

/** Courts of a pitch: { x, z, hl, hw, sport } around its middle, x along its long side. */
function courtsOf(sport, hl, hw, surface) {
  const one = (kind, l = hl, w = hw) => [{ x: 0, z: 0, hl: l, hw: w, sport: kind }];
  const across = (n, l, w, kind) => Array.from({ length: n }, (_, i) => ({ x: 0, z: (2 * i + 1 - n) * (hw / n), hl: l, hw: w, sport: kind }));
  switch (sport) {
    case 'football':
      if (hl >= 45 && hw >= 25) return one(FOOTBALL);
      return one([...TURF, 'asphalt', 'tartan'].includes(surface) ? SMALL_FOOTBALL : PLAIN_FOOTBALL, hl - 0.6, hw - 0.6); // on small lawns nobody paints lines
    case 'hockey': return hl >= 40 ? one(HOCKEY) : one(MULTI, hl - 0.5, hw - 0.5);
    case 'basketball': return one(BASKETBALL, Math.min(14, hl - 0.4), Math.min(7.5, hw - 0.4));
    case 'tennis': return hl < 11.5 ? one(MULTI, hl - 0.3, hw - 0.3) : across(Math.max(1, Math.floor((2 * hw) / 14.5)), 11.885, Math.min(5.485, hw - 0.1), TENNIS);
    case 'beach': { // side by side along a wide field, or a single one
      const n = Math.floor((2 * hl) / 10);
      if (hw < 9 || n < 2) return one(BEACH, Math.min(8, hl - 0.4), Math.min(4, hw - 0.4));
      return Array.from({ length: n }, (_, i) => ({ x: (2 * i + 1 - n) * (hl / n), z: 0, hl: 8, hw: 4, sport: BEACH, turned: true }));
    }
    case 'padel': return one(PADEL, Math.min(10, hl), Math.min(5, hw));
    case 'multi': return one(surface === 'gravel' || surface === 'sand' ? NONE : MULTI, hl - 0.5, hw - 0.5);
    default: return one(NONE);
  }
}

export default {
  name: 'pitches',
  order: 46,
  async init(ctx) {
    const { THREE, scene } = ctx;
    const waiting = fetch(`${import.meta.env.BASE_URL}data/pitches.json`).then((r) => (r.ok ? r.json() : Promise.reject(new Error(`${r.status}`))));
    let pitches = null;
    ctx.pitchesKnown = waiting.then((d) => { pitches = d.pitches; ctx.pitchAt = finder(pitches); }, (e) => console.warn(`[pitches] ${e.message}`)); // without it the pitches stay lawns
    const material = groundMaterial(ctx), ground = new THREE.Group();
    ground.name = 'pitches';
    ground.renderOrder = 2.5; // after the parks, before the blades of grass: terrain-drape.js
    // Pitches are mown short or not grown at all. terrain-grass.js looks at the ground from above, and sees this grey sheet that the player never does.
    const bare = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3)), new THREE.MeshBasicMaterial({ color: '#808080', depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }));
    bare.name = 'landmark-steps'; bare.layers.set(2); bare.frustumCulled = false; bare.userData.noTile = true;
    ground.add(bare);
    scene.add(ground);
    let work = null;
    ctx.onUpdate(() => {
      if (!pitches || !ctx.terrain) return;
      work ??= lay(ctx, pitches, material, ground, bare);
      ctx.spare(() => { const step = work.next(); if (step.done) pitches = null; return step.done || step.value; });
    });
  },
};

const KEPT = [...SEEN_KEPT, SITE, HOGSBO_YARD, TORPA_COURT, KAGGELED_SQUARE, MUSEUM_GARDEN, MASTHUGG_GARDEN, ...MASTHUGGET_PLAY_KEPT, ...[...GARDEN_GROUND, ...PATIO_GROUND, ...BLACK_ROW_GROUND, ...ROW_GROUND, ...FLATS_GROUND, ...PAVILION_GROUND, ...YARD_GROUND, ...KVILLERED_GROUND, ...KILSGATAN_GROUND, ...PLATFORM_GROUND, ...DELSJO_GROUND].map(([, ring]) => ring), ...PLACES].map((ring) => ring.flat());
/** (x, z) => whether that is on a pitch, on Kallebäck's building site, in Högsbo's play yard, in the yards by Delsjön, on Torpa's ball court, on a patio in Kålltorp or in a bed or on the paving of the new gardens of Kärralund and Kvillebäcken or of Härlanda's long rows, on its two small places, or in the gardens and yards of Änggården, on the cleared plot on Kilsgatan or on the platform of yards/hill-platform.js: for what is planted or set out by chance. */
function finder(pitches) {
  const grid = new Grid(40);
  for (const [x10, y10, hl10, hw10, deg, , , outline] of pitches) {
    if (outline) continue; // round a shape of its own the field is not known, only its ground
    const x = x10 / 10, z = -y10 / 10, hl = hl10 / 10 + 1, hw = hw10 / 10 + 1, a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a), r = Math.hypot(hl, hw);
    grid.insert({ x, z, hl, hw, c, s }, x - r, z - r, x + r, z + r);
  }
  for (const ring of SLOTTSSKOGEN_GROUND.map(([, outline]) => outline.flat())) { // kept free like KEPT
    const xs = ring.filter((_, i) => i % 2 === 0), zs = ring.filter((_, i) => i % 2);
    grid.insert({ ring }, Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs));
  }
  for (const { x, z, turn, straight, radius, lanes } of OVALS) {
    const a = (-turn * Math.PI) / 180, wide = radius + (lanes ? lanes * LANE : GRAVEL_TRACK), r = straight + wide;
    grid.insert({ x, z, hl: straight, hw: 0, wide, c: Math.cos(a), s: Math.sin(a) }, x - r, z - r, x + r, z + r);
  }
  for (const ring of [...KEPT, ...HOGSBO_PLACES.map((place) => place.flat()), ...KARRALUND_GROUND.map(([, ring]) => ring.flat())]) { const xs = ring.filter((_, i) => i % 2 === 0), zs = ring.filter((_, i) => i % 2); grid.insert({ ring }, Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)); }
  return (px, pz) => grid.at(px, pz).some(({ ring, x, z, hl, hw, wide, c, s }) => {
    if (ring) return pointInRing(px, pz, ring);
    const dx = px - x, dz = pz - z, u = Math.abs(dx * c - dz * s) - hl, v = Math.abs(dx * s + dz * c) - hw;
    return wide ? Math.hypot(Math.max(u, 0), v) < wide : u < 0 && v < 0;
  });
}

/** The city's own first, which do not wait for the land around. Then those beyond its height grid, once the ground there stands (outskirts.js). */
function* lay(ctx, pitches, material, group, bare) {
  const beside = BESIDE.map(([surface, ring, oval, above = LIFT * 10, near]) => [(oval?.x ?? ring[0][0]) * 10, -(oval?.z ?? ring[0][1]) * 10, 1, 1, -(oval?.turn ?? 0), '', surface, ring.flatMap(([x, z]) => [x * 10, -z * 10]), above, oval, near]);
  const beyond = (p) => { const r = Math.hypot(p[2], p[3]) / 10 + 3; return ![-r, r].every((d) => onGrid(ctx.terrain, p[0] / 10 + d, -p[1] / 10 + d)); };
  yield* layAll(ctx, [...beside, ...pitches.filter((p) => !beyond(p))], ctx.terrain, material, group, bare);
  while (ctx.outskirtsBuilding) yield true;
  if (ctx.terrain.surfaceAt) yield* layAll(ctx, pitches.filter(beyond), groundBeyond(ctx.terrain), material, group, bare);
}

/** What drape() asks of the ground, for the land around: flat triangles, with corners 48 m apart. */
function groundBeyond({ surfaceAt, x0, z0 }) {
  const normalAt = (x, z, out, k = 0) => {
    const a = surfaceAt(x - 8, z) - surfaceAt(x + 8, z), b = surfaceAt(x, z - 8) - surfaceAt(x, z + 8), l = Math.hypot(a, 16, b);
    out[k] = a / l; out[k + 1] = 16 / l; out[k + 2] = b / l;
  };
  return { cols: 1, rows: 1, cell: 8, x0, z0, h: [], heightAt: surfaceAt, normalAt };
}

function* layAll(ctx, pitches, land, material, group, bare) {
  const { THREE } = ctx, tiles = new Map(), things = { goal: [], goal5: [], goal3: [], basket: [], tennis: [], padel: [], beach: [], flag: [] }, c = new THREE.Color(), l = new THREE.Color();
  const kinds = {};
  for (const [x10, y10, hl10, hw10, deg, sport, given, outline, above = LIFT * 10, oval, near] of pitches) {
    const surface = given || USUAL[sport] || 'grass', [hex, photo, line, left] = SURFACES[surface];
    const x = x10 / 10, z = -y10 / 10, hl = hl10 / 10, hw = hw10 / 10, a = (deg * Math.PI) / 180, ux = Math.cos(a), uz = -Math.sin(a); // u along, v = (-uz, ux) across
    const courts = oval ? [{ x: 0, z: 0, hl: oval.straight, hw: oval.radius, sport: TRACK + oval.lanes }] : outline ? [{ x: 0, z: 0, hl, hw, sport: NONE }] : courtsOf(sport, hl, hw, surface);
    const more = !outline && courts[0].sport === FOOTBALL && UNDER.includes(surface) && !OVALS.some((o) => Math.hypot(o.x - x, o.z - z) < o.radius) ? 2.5 : 0;
    const flat = [];
    if (outline) triangulateRings([outline], 0, flat);
    else {
      const p = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => { const s = i * (hl + more), t = j * (hw + more); return [x + ux * s - uz * t, z + uz * s + ux * t]; });
      for (const i of [0, 2, 1, 0, 3, 2]) flat.push(p[i][0], 0, p[i][1]);
    }
    const made = drape({ position: flat, color: null, lift: above / 10, tol: TOL }, land), n = made.position.length / 3;
    const spot = new Float32Array(2 * n), court = new Float32Array(4 * n), color = new Float32Array(3 * n), paint = new Float32Array(4 * n);
    c.set(hex); l.set(line);
    // Only one court per triangle: the nearest to its middle.
    for (let i = 0; i < n; i += 3) {
      const at = [0, 1, 2].map((k) => { const dx = made.position[3 * (i + k)] - x, dz = made.position[3 * (i + k) + 2] - z; return [dx * ux + dz * uz, -dx * uz + dz * ux]; });
      const mx = (at[0][0] + at[1][0] + at[2][0]) / 3, mz = (at[0][1] + at[1][1] + at[2][1]) / 3;
      let k = courts[0];
      for (const o of courts) if (Math.hypot(o.x - mx, o.z - mz) < Math.hypot(k.x - mx, k.z - mz)) k = o;
      at.forEach(([s, t], j) => {
        const v = i + j, along = s - k.x, side = t - k.z;
        spot.set(k.turned ? [side, -along] : [along, side], 2 * v);
        court.set([k.hl, k.hw, k.sport, photo], 4 * v);
        color.set([c.r, c.g, c.b], 3 * v);
        paint.set([l.r, l.g, l.b, left], 4 * v);
      });
    }
    const g = new THREE.BufferGeometry();
    for (const [name, array, size] of [['position', made.position, 3], ['normal', made.normal, 3], ['color', color, 3], ['spot', spot, 2], ['court', court, 4], ['paint', paint, 4]]) g.setAttribute(name, new THREE.BufferAttribute(array, size));
    const [kx, kz] = near ?? [x, z], key = `${Math.floor(kx / TILE)},${Math.floor(kz / TILE)}`; // what comes later lies on top only within one mesh: ground across the edge of a tile gives all its pieces the same point `near`
    (tiles.get(key) ?? tiles.set(key, []).get(key)).push(g);
    if (sport) kinds[sport] = (kinds[sport] || 0) + 1;

    // rot: which way the front of a thing (+z) looks.
    const put = (kind, s, t, dx, dz) => {
      const px = x + ux * s - uz * t, pz = z + uz * s + ux * t, rot = Math.atan2(ux * dx - uz * dz, uz * dx + ux * dz);
      if (!ctx.blockedAt(px, pz)) things[kind].push({ x: px, z: pz, y: (land === ctx.terrain ? ctx.heightAt : land.heightAt)(px, pz) + above / 10 - LIFT, rot });
    };
    if (sport === 'golf') put('flag', 0, 0, 1, 0);
    for (const k of courts) {
      if (k.sport === TENNIS || k.sport === PADEL) put(k.sport === PADEL ? 'padel' : 'tennis', k.x, k.z, 1, 0);
      else if (k.sport === BEACH) put('beach', k.x, k.z, k.turned ? 0 : 1, k.turned ? 1 : 0);
      else if (k.sport === BASKETBALL) for (const s of k.hl > 9 ? [-1, 1] : [1]) put('basket', s * k.hl, 0, -s, 0);
      else if (k.sport === FOOTBALL || k.sport === HOCKEY) for (const s of [-1, 1]) put(k.sport === HOCKEY ? 'goal3' : 'goal', s * k.hl, 0, -s, 0);
      else if (k.sport === SMALL_FOOTBALL || k.sport === PLAIN_FOOTBALL || (k.sport === MULTI && sport !== 'tennis')) for (const s of [-1, 1]) put(k.hl > 20 ? 'goal5' : 'goal3', s * k.hl, 0, -s, 0);
    }
    yield;
  }
  const all = [bare.geometry];
  for (const list of tiles.values()) {
    const g = mergeGeometries(list);
    g.computeBoundingSphere();
    const m = new THREE.Mesh(g, material);
    m.name = 'pitches'; m.receiveShadow = true;
    m.userData.noTile = true; // what lies on what goes by the order in the list: perf.js would cut it into squares, drawn nearest first, and a track came out on top of its own grass
    group.add(m);
    all.push(new THREE.BufferGeometry().setAttribute('position', g.attributes.position));
    yield;
  }
  const merged = mergeGeometries(all);
  bare.geometry.dispose();
  bare.geometry = merged;
  ctx.groundLaid = (ctx.groundLaid ?? 0) + 1; // terrain-grass.js looks again
  yield;
  while (ctx.treesComing) yield true;
  yield* clear(ctx, things);
  yield* furnish(ctx, things);
  const total = (ctx.stats.pitches ??= { things: {} }); // laid in two parts
  for (const [k, n] of Object.entries(kinds)) total[k] = (total[k] ?? 0) + n;
  for (const [k, list] of Object.entries(things)) total.things[k] = (total.things[k] ?? 0) + list.length;
}

/** Drops the goals, baskets and nets that would stand round a tree or partly in a house: the map draws some pitches a little too large. */
function* clear(ctx, things) {
  const trunks = new Grid(20);
  let count = 0;
  for (const t of ctx.trees?.list || []) { trunks.insert(t, t.x, t.z, t.x, t.z); if (++count % 4000 === 0) yield; }
  for (const [kind, items] of Object.entries(things)) {
    if (!items.length) continue;
    const { solid } = MODELS[kind](ctx.THREE), xs = solid.flatMap((p) => [p[0], p[2]]), zs = solid.flatMap((p) => [p[1], p[3]]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs), reach = Math.hypot(Math.max(-x0, x1), Math.max(-z0, z1)) + ROOM;
    things[kind] = items.filter((it) => {
      const cos = Math.cos(it.rot), sin = Math.sin(it.rot);
      for (const t of trunks.near(it.x, it.z, reach)) {
        const dx = t.x - it.x, dz = t.z - it.z, u = dx * cos - dz * sin, v = dx * sin + dz * cos;
        if (u > x0 - ROOM && u < x1 + ROOM && v > z0 - ROOM && v < z1 + ROOM) return false;
      }
      return ![[x0, z0], [x1, z0], [x0, z1], [x1, z1]].some(([u, v]) => ctx.blockedAt(it.x + u * cos + v * sin, it.z - u * sin + v * cos));
    });
    yield;
  }
}

/** In squares, each drawn only from near: beyond NEAR the posts of a goal are thinner than a pixel. */
function* furnish(ctx, things) {
  const { THREE, scene, camera } = ctx, frame = new THREE.MeshLambertMaterial({ vertexColors: true });
  const net = new THREE.MeshLambertMaterial({ map: netTexture(THREE), transparent: true, side: THREE.DoubleSide, depthWrite: false });
  const o = new THREE.Object3D(), all = [];
  for (const [kind, items] of Object.entries(things)) {
    if (!items.length) continue;
    const made = MODELS[kind](THREE), squares = new Map();
    for (const it of items) {
      const key = `${Math.floor(it.x / SQUARE)},${Math.floor(it.z / SQUARE)}`;
      if (squares.has(key)) squares.get(key).push(it); else squares.set(key, [it]);
    }
    for (const near of squares.values()) for (const [geo, material, name] of [[made.frame, frame, 'pitch-things'], [made.net, net, 'pitch-nets']]) {
      if (!geo) continue;
      const m = new THREE.InstancedMesh(geo, material, near.length);
      near.forEach((it, i) => { o.position.set(it.x, it.y, it.z); o.rotation.y = it.rot; o.updateMatrix(); m.setMatrixAt(i, o.matrix); });
      m.name = name; m.castShadow = material === frame; m.receiveShadow = true;
      m.computeBoundingSphere();
      m.visible = false;
      scene.add(m); all.push(m);
    }
    ctx.posts.push({ kind: 'pitch', items, parts: made.solid });
    yield;
  }
  ctx.onUpdate(() => { for (const m of all) m.visible = m.boundingSphere.distanceToPoint(camera.position) < NEAR; });
}

// ---------------------------------------------------------------- things

const WHITE = '#dcdedb', GALVANISED = '#9ba1a2', ORANGE = '#c4501f', GREEN = '#2f4a38';
const MESH = 0.8; // m that one copy of the net's picture covers

/** Flat pieces of net, four corners each; the picture is laid along the first side and up the last. */
function nets(T, quads) {
  const pos = [], uv = [], v = quads.flatMap((q) => [0, 1, 2, 0, 2, 3].map((i) => [q, i])), dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  for (const [q, i] of v) {
    pos.push(...q[i]);
    uv.push(i === 1 || i === 2 ? dist(q[0], q[1]) / MESH : 0, i > 1 ? dist(q[0], q[3]) / MESH : 0);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
  return g;
}

/** A bar from a to b. */
function bar(T, a, b, r, n = 6) {
  const A = new T.Vector3(...a), d = new T.Vector3(...b).sub(A), len = d.length();
  return new T.CylinderGeometry(r, r, len, n).translate(0, len / 2, 0).applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize())).translate(...a);
}

/** w: half the opening, h: its height; the net goes back `top` m above and `foot` m on the ground. The goal line is z = 0, the field in front of it. */
function goal(T, w, h, top, foot) {
  const parts = [], quads = [], r = 0.055, W = w + r, H = h + r;
  parts.push([bar(T, [-W, 0, 0], [-W, H + r, 0], r, 10), WHITE], [bar(T, [W, 0, 0], [W, H + r, 0], r, 10), WHITE], [bar(T, [-W, H, 0], [W, H, 0], r, 10), WHITE], [bar(T, [-W, 0.03, -foot], [W, 0.03, -foot], 0.028), GALVANISED]);
  for (const s of [-W, W]) {
    parts.push([bar(T, [s, 0.03, 0], [s, 0.03, -foot], 0.028), GALVANISED], [bar(T, [s, H, 0], [s, H, -top], 0.024), GALVANISED], [bar(T, [s, H, -top], [s, 0.03, -foot], 0.024), GALVANISED]);
    quads.push([[s, 0, 0], [s, 0, -foot], [s, H, -top], [s, H, 0]]);
  }
  quads.push([[-W, 0, -foot], [W, 0, -foot], [W, H, -top], [-W, H, -top]], [[-W, H, -top], [W, H, -top], [W, H, 0], [-W, H, 0]]);
  return { frame: model(T, parts), net: nets(T, quads), solid: [[-W, 0, -W, 0, 0.08], [W, 0, W, 0, 0.08], [-W, -foot, W, -foot, 0.05], [-W, 0, -W, -foot, 0.04], [W, 0, W, -foot, 0.04]] };
}

/** A net between two posts, w: half its width, from y0 up to y1. */
function across(T, w, y0, y1, tape, hex) {
  const parts = [[bar(T, [-w, 0, 0], [-w, y1 + 0.03, 0], 0.045, 8), hex], [bar(T, [w, 0, 0], [w, y1 + 0.03, 0], 0.045, 8), hex], [box(T, 2 * w, 0.07, 0.02, 0, y1 - 0.035, 0), tape]];
  return { frame: model(T, parts), net: nets(T, [[[-w, y0, 0], [w, y0, 0], [w, y1, 0], [-w, y1, 0]]]), solid: y0 > 1.2 ? [[-w, 0, -w, 0, 0.07], [w, 0, w, 0, 0.07]] : [[-w, 0, w, 0, 0.07]] };
}

/** The post stands outside the end line (z = 0), the ring hangs 1.575 m inside it. */
function basket(T) {
  const parts = [
    [cyl(T, 0.075, 0.085, 3.1, 10, 0, 1.55, -0.7), GALVANISED],
    [bar(T, [0, 3.05, -0.7], [0, 3.35, 1.1], 0.055, 8), GALVANISED], [bar(T, [0, 2.3, -0.7], [0, 3.1, 1.1], 0.035), GALVANISED],
    [box(T, 1.8, 1.05, 0.04, 0, 3.425, 1.18), '#d9dbd8'], [new T.TorusGeometry(0.235, 0.013, 5, 18).rotateX(Math.PI / 2).translate(0, 3.05, 1.575), ORANGE], [box(T, 0.18, 0.1, 0.16, 0, 3.04, 1.27), ORANGE],
  ];
  for (const [w, h, x, y] of [[0.62, 0.05, 0, 3.55], [0.62, 0.05, 0, 3.1], [0.05, 0.45, -0.285, 3.325], [0.05, 0.45, 0.285, 3.325]]) parts.push([box(T, w, h, 0.01, x, y, 1.205), '#33373a']);
  const ring = (y, r) => Array.from({ length: 9 }, (_, i) => [Math.sin((i * Math.PI) / 4) * r, y, 1.575 + Math.cos((i * Math.PI) / 4) * r]), a = ring(2.62, 0.14), b = ring(3.05, 0.225);
  return { frame: model(T, parts), net: nets(T, a.slice(1).map((p, i) => [a[i], p, b[i + 1], b[i]])), solid: [[0, -0.7, 0, -0.7, 0.11]] };
}

/** The flag in the hole of a golf green. */
function flag(T) {
  return { frame: model(T, [[bar(T, [0, 0, 0], [0, 2.15, 0], 0.015), '#e2e0d6'], [box(T, 0.5, 0.35, 0.012, 0.26, 1.95, 0), '#c8a52a'], [cyl(T, 0.054, 0.054, 0.004, 12, 0, 0.034, 0), '#1d1f1a']]), solid: [[0, 0, 0, 0, 0.02]] };
}

const MODELS = {
  goal: (T) => goal(T, 3.66, 2.44, 0.9, 1.9),
  goal5: (T) => goal(T, 2.5, 2, 0.7, 1.4),
  goal3: (T) => goal(T, 1.5, 2, 0.6, 1.1),
  basket,
  flag,
  tennis: (T) => across(T, 6.4, 0.03, 0.95, '#dfe0da', GREEN),
  padel: (T) => across(T, 4.95, 0.03, 0.9, '#dfe0da', '#33373a'), // from wall to wall of its cage
  beach: (T) => across(T, 4.6, 1.43, 2.43, '#c9a227', GALVANISED),
};

/** Eight by eight meshes of 10 cm. The finer copies for far away keep the share of string, so a net thins out to a veil. */
function netTexture(THREE) {
  const N = 256, c = document.createElement('canvas'), g = c.getContext('2d');
  c.width = c.height = N;
  g.clearRect(0, 0, N, N);
  g.strokeStyle = '#e6e8e4'; g.lineWidth = 2.6;
  for (let i = 0; i <= 8; i++) { const p = (i * N) / 8; g.beginPath(); g.moveTo(p, 0); g.lineTo(p, N); g.moveTo(0, p); g.lineTo(N, p); g.stroke(); }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}

// ---------------------------------------------------------------- ground

function groundMaterial(ctx) {
  const { THREE } = ctx, photo = ctx.materials.use(PHOTOS, { pick: 'pitch' });
  const m = new THREE.MeshLambertMaterial({ name: 'pitches', vertexColors: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, photo.uniforms);
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec2 spot; attribute vec4 court, paint;\nvarying vec2 vSpot, vPlace; varying vec4 vPaint; flat varying vec4 vCourt;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvSpot = spot; vPlace = position.xz; vCourt = court; vPaint = paint;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec2 vSpot, vPlace; varying vec4 vPaint; flat varying vec4 vCourt;\n${photo.glsl}${LINES}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      Photo skin = PHOTO_NONE;
      float soaks = 0.0;
      {
        vec2 px = dFdx(vPlace), py = dFdy(vPlace), sx = dFdx(vSpot), sy = dFdy(vSpot);
        vec2 pixel = max(abs(sx) + abs(sy), 1e-4);
        int kind = int(vCourt.w + 0.5), sport = int(vCourt.z + 0.5);
        // Slow changes of tone, which no field is without: tyre marks, damp, thin places.
        float wide = sin(vPlace.x * 0.13 + 2.0 * sin(vPlace.y * 0.071)) * sin(vPlace.y * 0.11 + 2.0 * sin(vPlace.x * 0.053));
        diffuseColor.rgb *= 1.0 + 0.06 * wide;
        if (kind == ${LAWN}) {
          soaks = 1.0;
          if (sport == ${FOOTBALL} || sport == ${HOCKEY}) {
            // Mown or brushed in strips of 5.25 m; and in front of the goals, along the middle, it is worn.
            float strip = sin(vSpot.x * 3.14159265 / 5.25), soft = clamp(pixel.x * 0.6, 0.05, 1.0);
            diffuseColor.rgb *= 1.0 + (0.055 * smoothstep(-soft, soft, strip) - 0.0275) * step(0.075, vColor.r); // but not the darkest turf
          }
          if (sport == ${FOOTBALL} || sport == ${PLAIN_FOOTBALL}) {
            float mouth = length(vec2((vCourt.x - abs(vSpot.x)) / 1.6, vSpot.y / 2.6) * (vCourt.x > 30.0 ? 0.6 : 1.0)), grass = step(0.125, vColor.r) * step(vColor.b, 0.6 * vColor.r); // artificial turf is darker or bluer, and does not wear bare
            diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.19, 0.155, 0.09), grass * 0.6 * (1.0 - smoothstep(0.4, 1.5, mouth + 0.3 * wide)));
          }
        }
        if (photoOn > 0.0 && max(dot(px, px), dot(py, py)) < 0.12) {
          skin = pitchPick(kind, vPlace, px, py);
          diffuseColor.rgb *= mix(vec3(1.0), skin.tint, photoOn);
          skin.tilt *= photoOn; skin.occlusion = mix(1.0, skin.occlusion, photoOn);
        }
        float line = courtLines(vSpot, vCourt.xy, sport, pixel, sx, sy);
        // Paint wears: less where the ground under it is rough.
        diffuseColor.rgb = mix(diffuseColor.rgb, vPaint.rgb * (0.7 + 0.3 * skin.occlusion), line * vPaint.a * clamp(0.92 + 0.12 * wide, 0.0, 1.0));
        soaks *= 1.0 - line;
      }`)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = photoBend(normal, mat3(viewMatrix) * vec3(1.0, 0.0, 0.0), mat3(viewMatrix) * vec3(0.0, 0.0, 1.0), skin.tilt);')
      .replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.indirectDiffuse *= skin.occlusion;')
      .replace('#include <opaque_fragment>', 'diffuseColor.g += 0.1 * soaks; // green soaks up the rain: terrain.js, sky-wet.js\n#include <opaque_fragment>');
  };
  return m;
}

// p: metres from the middle of the court, x along it. half: half its length and width, to the outside of the lines.
const LINES = /* glsl */`
float stroke(float d, float w, float px) { // a line w wide at d = 0; narrower than a pixel it grows paler, not thinner
  float wide = max(w, px);
  return (1.0 - smoothstep(wide * 0.5 - px * 0.5, wide * 0.5 + px * 0.5, abs(d))) * min(1.0, w / px);
}
/** A circle of radius r round q = 0. sx, sy: how q changes from pixel to pixel. */
float round_(vec2 q, float r, float w, vec2 sx, vec2 sy) {
  float l = max(length(q), 1e-3);
  return stroke(l - r, w, max(abs(dot(q / l, sx)) + abs(dot(q / l, sy)), 1e-4));
}
float upTo(float d, float px) { return 1.0 - smoothstep(-0.5 * px, 0.5 * px, d); } // 1 where d < 0
/** The outline of a box from x = 0 to deep, across to both sides as far as side. */
float boxed(vec2 q, float deep, float side, float w, vec2 px) {
  return max(stroke(q.x - deep, w, px.x) * upTo(q.y - side - w * 0.5, px.y), stroke(q.y - side, w, px.y) * upTo(q.x - deep - w * 0.5, px.x) * upTo(-q.x, px.x));
}
float courtLines(vec2 p, vec2 half_, int sport, vec2 px, vec2 sx, vec2 sy) {
  if (sport == ${NONE} || sport == ${PLAIN_FOOTBALL}) return 0.0;
  if (sport >= ${TRACK}) { // half_: half the straight, radius of the inner edge
    vec2 q = vec2(sign(p.x) * max(abs(p.x) - half_.x, 0.0), p.y);
    float lane = clamp(floor((length(q) - half_.y) / ${LANE} + 0.5), 0.0, float(sport - ${TRACK}));
    return round_(q, half_.y + lane * ${LANE}, 0.05, sx, sy);
  }
  float w = sport == ${FOOTBALL} ? 0.12 : sport == ${HOCKEY} ? 0.075 : 0.05, both = max(px.x, px.y);
  if (sport == ${SMALL_FOOTBALL}) w = 0.08;
  vec2 a = abs(p), edge = half_ - w * 0.5, in_ = vec2(half_.x - a.x, a.y); // in_: from the end line inwards, and from the long axis
  vec2 fold = vec2(p.x < 0.0 ? 1.0 : -1.0, p.y < 0.0 ? -1.0 : 1.0), fx = sx * fold, fy = sy * fold; // the same for in_
  if (max(a.x - half_.x, a.y - half_.y) > both) return 0.0;
  float inX = upTo(a.x - half_.x, px.x), inY = upTo(a.y - half_.y, px.y);
  float on = max(stroke(a.x - edge.x, w, px.x) * inY, stroke(a.y - edge.y, w, px.y) * inX);
  if (sport == ${BEACH}) return on;
  if (sport == ${TENNIS}) {
    float single = 4.115 - 0.025;
    on = max(on, stroke(a.y - single, w, px.y) * inX);
    on = max(on, stroke(a.x - 6.4, w, px.x) * upTo(a.y - single, px.y));
    return max(on, max(stroke(p.y, w, px.y) * upTo(a.x - 6.4, px.x), stroke(p.y, w, px.y) * upTo(in_.x - 0.15, px.x)));
  }
  if (sport == ${PADEL}) return max(stroke(a.x - 6.95, w, px.x) * inY, stroke(p.y, w, px.y) * upTo(a.x - 6.95, px.x));
  on = max(on, stroke(p.x, w, px.x) * inY); // the halfway line
  float r = length(p);
  if (sport == ${FOOTBALL}) {
    on = max(on, max(round_(p, 9.15, w, sx, sy), upTo(r - 0.15, both)));
    on = max(on, max(boxed(in_, 16.5, 20.16, w, px), boxed(in_, 5.5, 9.16, w, px)));
    float spot_ = length(in_ - vec2(11.0, 0.0));
    on = max(on, max(upTo(spot_ - 0.14, both), round_(in_ - vec2(11.0, 0.0), 9.15, w, fx, fy) * upTo(16.5 - in_.x, px.x)));
    return max(on, round_(vec2(in_.x, a.y - half_.y), 1.0, w, fx, fy));
  }
  if (sport == ${HOCKEY}) {
    on = max(on, stroke(in_.x - 22.9, w, px.x) * inY);
    return max(on, max(round_(vec2(in_.x, max(in_.y - 1.83, 0.0)), 14.63, w, fx, fy), upTo(length(in_ - vec2(6.4, 0.0)) - 0.12, both)));
  }
  if (sport == ${BASKETBALL}) {
    on = max(on, round_(p, 1.8, w, sx, sy));
    on = max(on, boxed(in_, 5.8, 2.45, w, px));
    on = max(on, round_(in_ - vec2(5.8, 0.0), 1.8, w, fx, fy) * upTo(5.8 - in_.x, px.x));
    float reach = min(6.75, half_.y - 0.9);
    return max(on, max(round_(in_ - vec2(1.575, 0.0), reach, w, fx, fy) * upTo(1.575 - in_.x, px.x), stroke(in_.y - reach, w, px.y) * upTo(in_.x - 1.575, px.x)));
  }
  float size = min(half_.y * 0.32, 6.0);
  on = max(on, round_(p, size, w, sx, sy));
  return max(on, boxed(in_, min(half_.x * 0.26, 9.0), half_.y * 0.6, w, px));
}
`;
