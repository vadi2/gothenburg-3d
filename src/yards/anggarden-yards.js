// Yards of Änggården (T61), read off the city's aerial photo of 2025. World metres. docs/reference/anggarden.md
// The lawn between two slabs of 1945 by Lillängsgatan (-1369,3268) has a mat of green turf in a frame of pale slabs, with tables of timber on it, and two more on the grass south of it.
// The courts of the old shooting range (-1412,3955) are grey gravel; the ground of the map (pipeline/asphalt_yards.py) would be the colour of sand.
// The three houses at the foot of the southern slope (-1183, -1160 and -1132, about 3260) each have a paved terrace along the garden side.
// Before the pale garage on Håbergsstigen (-1005,3028) asphalt reaches the street, which has no pavement on that side; car-parks.json would stop 3 m short of it.

const TURN = 0.21; // of the mat, in radians
const spot = (u, v) => [-1368.5 + u * Math.cos(TURN) - v * Math.sin(TURN), 3268.4 + u * Math.sin(TURN) + v * Math.cos(TURN)];
const box = (w, d) => [spot(-w, -d), spot(w, -d), spot(w, d), spot(-w, d)];

/** For BESIDE in features/pitches.js. */
export const YARD_GROUND = [
  ['stone', box(3.25, 4.4)], ['turf', box(2.4, 3.55)],
  ['greygravel', [[-1436.3, 3935], [-1424.4, 3935], [-1405.6, 3996.5], [-1417, 3998], [-1427.5, 3993], [-1437.5, 3962.5], [-1442.5, 3942.5]]],
  ['greygravel', [[-1417, 3931], [-1393.8, 3925.6], [-1384, 3954], [-1383, 3956], [-1407.5, 3961.5]]],
  ['slab', [[-1188, 3266.6], [-1174.5, 3262.8], [-1173.3, 3266.7], [-1186.8, 3270.7]]],
  ['slab', [[-1166, 3263.5], [-1157.3, 3261], [-1156.3, 3264.3], [-1164.9, 3266.8]]],
  ['asphalt', [[-1018.5, 3033.5], [-1018.8, 3030], [-1015, 3029], [-1009.7, 3029.8], [-1001.2, 3032.2], [-998.7, 3031.8], [-998.8, 3039], [-1007.2, 3036.6]]],
  ['slab', [[-1139, 3264.8], [-1122.1, 3260], [-1121.4, 3265.6], [-1135.9, 3270.8]]],
  ['sand', [[-1049, 2898.3], [-1044.5, 2902.5], [-1046, 2908], [-1049, 2913], [-1050, 2920], [-1050, 2934.2], [-1060, 2930.5], [-1057, 2924], [-1057.5, 2917], [-1060.5, 2914.5], [-1064, 2915.5], [-1060, 2911], [-1056, 2906]]], // the playground
  // The old range: the dry grass of its second field, and sand before the southern screen
  ['roughgrass', [[-1385, 3924], [-1370, 3919.5], [-1361.8, 3949], [-1380, 3953]]],
  ['sand', [[-1379.5, 3960], [-1376, 3959.5], [-1371, 3970], [-1367.6, 3983], [-1370.5, 3985], [-1374.5, 3975]]],
  ['mud', [[-1201.5, 3380.5], [-1190, 3379.6], [-1178.6, 3378], [-1177.8, 3384.5], [-1178.2, 3390], [-1184, 3391.4], [-1194, 3392], [-1200.8, 3392.3]]], // the kitchen garden, see far/anggarden-things.js
];
/** x, z, rot of a table with chairs, as ROW_TABLES. */
export const YARD_TABLES = [[...spot(0, -1.4), -TURN], [...spot(0, 1.4), -TURN], [-1372.3, 3282.4, 0.3], [-1369.4, 3283.5, 0.3]];
