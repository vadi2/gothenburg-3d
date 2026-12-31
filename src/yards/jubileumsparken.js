// Jubileumsparken in Frihamnen (T46), off the city's aerial photo of 2025 (CC0), to about half a metre: the asphalt of the old quay road and round the thickets, the three playgrounds, and the ground
// by the bath. The thickets themselves and the boat-shaped beds are in the data (THICKETS and GROUND in pipeline/small_parks.py). The large swings, the towers and the sand are seen from above; which sort
// each of the smaller things is was guessed from its shadow.
import { playPlaces } from './kalltorp-play.js';
import { oval } from './oval.js';
import { OVER_PATH, standOn, withHoles } from './over-path.js';

/** The boat-shaped beds, which the asphalt leaves open: the same outlines as in GROUND of pipeline/small_parks.py, but south positive as here. */
const BEDS = [
  [[-664.2, -1108.4], [-662.6, -1108.9], [-659, -1105.8], [-657.4, -1101.6], [-660, -1101.6], [-663.2, -1104.7]], [[-660.5, -1112.1], [-655.8, -1114.2], [-650, -1114.2], [-650, -1111.6], [-655.8, -1110.5]],
  [[-624.3, -1129.9], [-621.3, -1132.2], [-618, -1131.6], [-618.7, -1128.7], [-623.7, -1128]], [[-611.2, -1143.5], [-608.3, -1151.8], [-605.9, -1151.8], [-606.5, -1145.3], [-608.9, -1142.5]],
];
const BIG = [[-601.7, -1160], [-583, -1159.4], [-581, -1166], [-577, -1170.6], [-565, -1165.8], [-554.6, -1157.3], [-555, -1147], [-557.5, -1138.2], [-569, -1136.2], [-577.5, -1135], [-583.4, -1136.4], [-592.9, -1139.8], [-598.2, -1141.6], [-602.4, -1146.6], [-598, -1144.4], [-595.6, -1147.6], [-596, -1159.4]];

/** For BESIDE in features/pitches.js: surface and outline in metres, east and south. What comes later lies on top. The map's paths run through under it. */
export const JUBILEE_GROUND = [
  // Asphalt: from the western corner between the thickets and the large lawn to the quay road, along that to the south, and the lane south of the large playground.
  ['asphalt', withHoles([[-607.2, -1186], [-602, -1183], [-602, -1160], [-602.8, -1147], [-598.4, -1137], [-591.7, -1131], [-578.7, -1128], [-570, -1127], [-556, -1129.2], [-556, -1118.8], [-578.7, -1125], [-598.3, -1130.5], [-605.5, -1125],
    [-611, -1114], [-637.6, -1037.4], [-642.4, -1037.4], [-616.5, -1121.4], [-620.5, -1122.6], [-627.8, -1124.3], [-633, -1120.5], [-640, -1116.7], [-649.5, -1110.8], [-653, -1105], [-658.4, -1092], [-662, -1073], [-665.4, -1067],
    [-662.4, -1090.6], [-664.4, -1101], [-673, -1107.8], [-675.5, -1113.6], [-662.5, -1113.1], [-648, -1117.5], [-633.2, -1123.6], [-619.2, -1139.2], [-609.6, -1154], [-608.4, -1160.7], [-607, -1163]], BEDS)],
  // The large playground: brown paving with a lawn, sand in ovals, a round of green rubber and one of pale gravel.
  ['playstone', BIG],
  ['grass', [[-575.7, -1160.7], [-571.6, -1163.6], [-562, -1161.2], [-556, -1156], [-555.6, -1152.4], [-558.5, -1147.6], [-569, -1148.8], [-574, -1153.5]]],
  ['beachsand', [[-587, -1171.6], [-582.8, -1168.4], [-582.4, -1164.2], [-584, -1160.7], [-583.4, -1150], [-585.2, -1147], [-591.7, -1144.1], [-594.6, -1144.6], [-595.4, -1156], [-594.1, -1165.4]]],
  ['beachsand', oval(-563.9, -1155.3, 4.7, 5.3)], ['beachsand', oval(-570.4, -1148.6, 6.5, 2.3)],
  ['courtgreen', oval(-584.6, -1141.8, 7.6, 4.8)], ['pale', oval(-573.4, -1139.6, 3.3, 3.3)],
  // The middle one, between the two thickets: a round of green rubber under the climbing tower.
  ['playstone', [[-626, -1160.4], [-613.7, -1162.8], [-614, -1152.4], [-622.4, -1141.6], [-633.6, -1131], [-638, -1136], [-641, -1143], [-635, -1148], [-630, -1154]]],
  ['courtgreen', oval(-630, -1144.7, 6, 7.2)], ['pale', oval(-621.3, -1157.6, 4.6, 3.4)],
  // The western one: sand under the large swings, green rubber behind it.
  ['courtgreen', oval(-643.6, -1135.8, 5, 4)], ['pale', oval(-638.2, -1131.4, 3.4, 3.6)],
  ['beachsand', [[-655.3, -1129.5], [-649, -1137.9], [-645.8, -1135.3], [-642.1, -1130], [-651, -1123.7]]],
  // By the bath: sand, and pale paving round it and before the huts.
  ['palestone', [[-629, -1060], [-622, -1064], [-617, -1058], [-616.6, -1052.5], [-617.3, -1039.7], [-620.5, -1035.2], [-627, -1039.4], [-630, -1047]]],
  ['beachsand', [[-623.4, -1052.8], [-617.5, -1051], [-617.8, -1039.9], [-620.6, -1036.4], [-625.8, -1040], [-628, -1044.5], [-627, -1049.8]]],
  ['palestone', [[-603.5, -1103], [-600.5, -1089.5], [-604, -1076.4], [-609.5, -1069], [-612, -1072], [-610, -1082], [-611.5, -1089], [-606, -1093]]],
].map(([surface, ring]) => [surface, ring, null, OVER_PATH]);

/** Things as [sort, x, z, rot, luck, paint], see play-models.js. */
const PLACES = [
  { things: [
    ['swings', -588.4, -1166.6, 1.2, 0.3, 1], ['nest', -586.8, -1163, 0.2, 0.4, 1], ['nest', -591, -1156.4, 0.3, 0.6, 1], ['nest', -588, -1154.6, 1.8, 0.4, 1], ['pyramid', -592.6, -1151.6, 0.4, 0.5, 1], ['tower', -582.4, -1143, 0.3, 0.6, 0],
    ['rocker', -588.4, -1141.4, 0.7, 0.3, 0], ['boulders', -574.6, -1140, 0.8, 0.4, 0], ['rocker', -564.2, -1157, 0.5, 0.6, 1], ['sandpit', -563.4, -1153.6, 0.2, 0.4, 1], ['logs', -571.4, -1148.8, 0.2, 0.5, 1],
  ], edge: [] },
  { things: [['tower', -631, -1143, 0.7, 0.4, 1], ['boulders', -622.6, -1158, 0.4, 0.6, 0], ['boulders', -619.4, -1157, 1.4, 0.2, 0]], edge: [] },
  { things: [['swings', -650, -1130.4, 0.9, 0.4, 1], ['swings', -646.4, -1133, 0.9, 0.7, 1], ['rocker', -642.2, -1136.6, 0.3, 0.5, 0], ['boulders', -638.4, -1131.6, 1, 0.5, 0]], edge: [] },
];
/** What stands on the ground laid above stands as high as that. */
export const jubileePlay = (ctx) => standOn(JUBILEE_GROUND, playPlaces(ctx, PLACES));
