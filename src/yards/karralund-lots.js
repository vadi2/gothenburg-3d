// Yards and car parks of Kärralund seen from straight above on the city's aerial photo of 2025 (T66), to about half a metre. docs/reference/karralund.md
import { OVER_ASPHALT } from './karralund-gardens.js';
import { YARD_RING } from './karralund-paddocks.js';
import { linesAlong, OVER_PATH } from './over-path.js';

// Traces of the four lanes for running, painted across the asphalt between the two pitches of Kärralundsskolan: five lines from one end to the other.
const LANES = linesAlong([3180.5, 459.4], [3209.5, 500.8], [-1.16, -0.58, 0, 0.58, 1.16], 0.09);
const CAR_PARK = [[3096.5, 812], [3102.7, 805.3], [3128.8, 824], [3121, 836.2], [3115.5, 834.3], [3099.5, 822.5]];
export const CAR_PARK_GROUND = [3060, 783, 3133, 783, 3133, 842, 3060, 842]; // that and the preschool's yard: traffic/parked.js lays no bays of its own along the lane here
const PRESCHOOL = [[3063.4, 797.3], [3088.2, 787.4], [3094.4, 794.2], [3097, 808], [3087.7, 810.7], [3075.8, 813.8], [3064.9, 809.7]];

/** For BESIDE in features/pitches.js: surface, outline, null, how high in dm. They lie on one another, and the later is seen. */
export const LOTS_GROUND = [
  ['hogsbogravel', YARD_RING],
  // The car park by the preschool; the map's lane runs through it.
  ['asphalt', CAR_PARK, null, OVER_PATH],
  ['gravel', [[3142.5, 917.5], [3152, 912], [3154, 919], [3170.3, 943.5], [3168, 948], [3162.5, 952], [3154.7, 953.7], [3144.7, 934.7], [3141, 929]], null, OVER_PATH], // that of Stora Torp
  // The preschool's yard: sand, and east of it paving with a sand pit and four play places in green rubber
  ['sand', PRESCHOOL, null, OVER_PATH],
  ...[['paved', [[3098, 782.5], [3127, 773.5], [3128.5, 781], [3124.5, 786.5], [3112, 788], [3100, 793]]],
    ['green', [[3113.6, 777], [3124.4, 775.5], [3126.5, 780.7], [3122.9, 784.3], [3117.7, 785.9]]],
    ['green', [[3098, 785.9], [3105.3, 784.3], [3107.4, 787.4], [3104.2, 790], [3098.6, 790.5]]],
    ['green', [[3111, 788], [3120.8, 788.5], [3116.2, 794.2]]],
    ['green', [[3107.3, 782.3], [3114.6, 779.7], [3116.7, 785.4], [3111.5, 786.4]]],
    ['sand', [[3091.3, 786.9], [3096, 785.9], [3098, 793.6], [3093.4, 795.2]]]].map(([surface, ring]) => [surface, ring, null, OVER_PATH]),
  // Kärralundsskolan: a pitch of sand, one of asphalt, and the lanes for running between them
  ['asphalt', [[3172.8, 453], [3183.6, 448], [3188, 453.5], [3193.7, 461.2], [3192, 463], [3195, 467], [3194.5, 476], [3209, 494.6], [3210.5, 501], [3196, 515.5], [3190, 508], [3175.5, 469]], null, OVER_ASPHALT],
  ['pale', [[3223, 454.2], [3241, 471.8], [3209, 494.6], [3194.5, 476]], null, OVER_ASPHALT],
  ...LANES.map((ring) => ['painted', ring, null, OVER_ASPHALT]),
];

/** Cars where the photo has them, for features/karralund-cars.js: [x, z] of their middles, and which way they stand. */
export const BY_PRESCHOOL = [[3104.6, 809.2], [3107, 811], [3111, 813.3], [3115.1, 816.4], [3117.4, 818], [3119.7, 819.6], [3122, 821.2], [3124.3, 822.8], [3102.7, 821.1], [3104.9, 822.7], [3107.1, 824.2], [3110.5, 826.3], [3112.7, 827.8], [3116.1, 831.4]];
export const VAN_THERE = [[3101.9, 807.6]];
export const TO_PRESCHOOL = [-0.6, 0.8];
export const BY_TORP = [[3155.6, 925.7], [3156.9, 928.1], [3158.2, 930.5], [3159.5, 932.9], [3160.8, 935.3], [3162.1, 937.7], [3163.4, 940.1], [3148.7, 937.1], [3150, 939.5], [3151.3, 941.9], [3152.6, 944.3], [3153.9, 946.7], [3155.2, 949.1]];
export const TO_TORP = [0.87, -0.5];

/** Play things on the preschool's yard, for karralund-play.js; its ground is high throughout. */
export const LOTS_PLACES = [{
  things: [['tower', 3120, 780.5, 0.4, 0.4, 2], ['rocker', 3103, 787.5, 0.4, 0.5, 1], ['logs', 3115.8, 790.3, 0.3, 0.5, 3], ['swings', 3072.1, 804.3, 0.3, 0.3, 3], ['rocker', 3078.1, 801.8, 0.6, 0.6, 2], ['rocker', 3084.5, 803.8, 1.2, 0.4, 1], ['logs', 3111, 783.6, 1.2, 0.5, 3]],
  edge: [[3091.3, 786.9, 3096, 785.9], [3096, 785.9, 3098, 793.6], [3098, 793.6, 3093.4, 795.2], [3093.4, 795.2, 3091.3, 786.9]],
}];
