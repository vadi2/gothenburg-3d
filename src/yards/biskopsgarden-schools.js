// Yards of the western edge north of the river (T66), after the city's aerial photo of 2025, to about half a metre: the large school at (-4082, -178) with its two courtyards, its forecourt and
// play yard, a ball court between the villas, and the tennis court by the football pitch. docs/reference/biskopsgarden.md
import { OVER_PATH } from './over-path.js';

/** For BESIDE in features/pitches.js: surface, outline, null, how high in dm. They lie on one another, and the later is seen. */
export const SCHOOLS_GROUND = [
  // The courtyards; they are holes in the house (pipeline/blocks/biskopsgarden_school.py).
  ['stone', [[-4076.8, -191], [-4055.5, -194.6], [-4058, -190.5], [-4069, -188.6], [-4066.8, -177.6], [-4055.6, -179.6], [-4058, -190.5], [-4055.5, -194.6], [-4051.8, -173.3], [-4074.2, -169.8]]], // round the lawn in its middle
  ['paved', [[-4048.6, -195], [-4039.6, -196.2], [-4038, -183.1], [-4046.9, -181.7]]],
  // The forecourt: high enough to cover the map's path, but not where parking-bays.js lays its row, in the south. The low part reaches under the high one: nobody sees a lawn below its edge
  ['asphalt', [[-4096, -153.5], [-4095, -145], [-4097.3, -144.2], [-4113.8, -141.4], [-4117.4, -141], [-4133.4, -139.2], [-4134, -141.6], [-4121, -143.4], [-4122, -153.5]]],
  ['asphalt', [[-4112.6, -167], [-4097.6, -169.6], [-4096, -165.1], [-4092, -165.4], [-4090.5, -156.3], [-4088.8, -156.4], [-4088, -153.4], [-4089.5, -150.2], [-4089.5, -146.6], [-4093, -143.4], [-4097.3, -144.2], [-4101.2, -147.4],
    [-4102.8, -148.7], [-4104.5, -150], [-4121.8, -150], [-4122.6, -155.8], [-4123.8, -160.2], [-4123.6, -164.2], [-4117.6, -166.2]], null, OVER_PATH],
  ['mud', [[-4116.6, -159], [-4114.2, -158.6], [-4112.8, -155.4], [-4111.8, -151], [-4112.6, -147.8], [-4115, -147.1], [-4116.8, -147.8], [-4117.2, -151], [-4117.6, -155.4]], null, OVER_PATH],
  // The play yard: reddish gravel, in it a sand pit
  ['gravel', [[-4139, -150.2], [-4135.4, -153], [-4132.2, -153.4], [-4131.6, -157.4], [-4129.8, -159], [-4125.2, -159], [-4124.6, -155], [-4123.4, -145], [-4133.8, -143], [-4135, -145], [-4138.4, -148.2]]],
  ['sand', [[-4131.8, -151.8], [-4124.8, -153.2], [-4123.4, -145.6], [-4130.6, -144.8]]],
  // The bank south of the hedges: pale and dry in April, planted or sown, which of them is not to be seen
  ['paddock', [[-4133, -135.4], [-4117.2, -138.4], [-4114, -139.2], [-4099.8, -141.6], [-4097.8, -140.6], [-4099, -137], [-4114.6, -133.4], [-4129.8, -130.4]]],
  // The ball court of old asphalt between the villas, and the strip of red gravel beside it
  ['asphalt', [[-4034.7, 134], [-4008, 117.4], [-3999, 127.5], [-4026.2, 145.5]]],
  ['redgravel', [[-4028.5, 120.1], [-4024.8, 123.8], [-4036.8, 132.3], [-4040.8, 127.6]]],
  // Green round the blue tennis court, which is in pitches.json; open where that lies, less 30 cm
  ['courtgreen', [[-4157.7, 460.3], [-4140.9, 463.6], [-4147.6, 496], [-4164.5, 492.6], [-4157.7, 460.3], [-4155.8, 466.5], [-4160.5, 489.4], [-4150.2, 491.5], [-4145.5, 468.6], [-4155.8, 466.5]]],
];

/** The four white lines of the forecourt's northern bays: from and to. */
export const BAY_LINES = [[-4108.4, -166.8, -4107.4, -162.2], [-4104.7, -167.7, -4103.8, -163.1], [-4101.2, -168.2, -4100.4, -163.4], [-4097.8, -169, -4096.8, -164.2]];

/** For karralund-play.js: a round house of wood, on the forecourt's high part. */
export const SCHOOLS_HOUSE = [{ things: [['tower', -4120.2, -159.8, 0.2, 0.5, 3]], edge: [] }];
/** Play things on the gravel of the yard. It is a guess what they are. */
export const SCHOOLS_PLACES = [{
  things: [['logs', -4127.8, -149, 1.4, 0.5, 3], ['rocker', -4133.8, -146.4, 0.4, 0.4, 1], ['rocker', -4136.2, -148, 1.2, 0.6, 2], ['logs', -4128.2, -156.2, 1.5, 0.4, 3]],
  edge: [[-4131.8, -151.8, -4124.8, -153.2], [-4124.8, -153.2, -4123.4, -145.6], [-4123.4, -145.6, -4130.6, -144.8], [-4130.6, -144.8, -4131.8, -151.8]],
}];
