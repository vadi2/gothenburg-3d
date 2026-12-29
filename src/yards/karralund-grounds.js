import { SCHOOLS_GROUND } from './biskopsgarden-schools.js';
import { STATION_GROUND } from './biskopsgarden-station.js';
import { COURT_GROUND } from './biskopsgarden-west-play.js';
import { CAMP_GROUND } from './karralund-camp.js';
import { COURTS } from './karralund-courts.js';
import { LOTS_GROUND } from './karralund-lots.js';
import { PLAY_GROUND } from './karralund-play.js';
import { SCHOOL_GROUND } from './karralund-school-yard.js';
import { OVER_ASPHALT } from './karralund-gardens.js';

// Ground between the houses of Kärralund that is neither asphalt nor gravel (T66; those are in pipeline/asphalt_yards.py). For BESIDE in features/pitches.js.
// Traced off the city's aerial photo of 2025, docs/reference/karralund.md.
export const KARRALUND_GROUND = [
  ...COURTS,
  ...CAMP_GROUND,
  ...PLAY_GROUND,
  ...SCHOOL_GROUND,
  ...LOTS_GROUND,
  ...COURT_GROUND, // not in Kärralund, but T66's too
  ...SCHOOLS_GROUND, // nor these
  ...STATION_GROUND,
  ['paddock', [[3520.8, 906.7], [3542.3, 906.3], [3544.1, 966.4], [3522.8, 966.4]]], // the riding school's ground
  ['paddock', [[3553, 421], [3573.4, 419.5], [3581, 497.5], [3568, 497.5], [3560, 488], [3556.5, 470], [3557, 448], [3553, 433]]], // the horses' yard west of the large riding hall
  ['gravel', [[3586, 371], [3641, 365.8], [3641.6, 371.3], [3586.6, 377.2]]], // the southern paddock reaches to the wall of the hall
  ['concrete', [[3140.9, 891.5], [3151.4, 893], [3151.8, 900.5], [3153.2, 905], [3153.6, 909.1], [3143.9, 916.6], [3145.4, 905], [3143.9, 899], [3141.2, 899.4]]], // the terrace east of Stora Torp's new wing
  // Bays of asphalt for parked cars on what the map calls lawn, or too small for car-parks.json:
  ['asphalt', [[3235.8, 117.2], [3241.1, 119.6], [3241.5, 131], [3237.4, 129.4]]],
  ['asphalt', [[3309, 26.8], [3313.5, 26.4], [3314.5, 32.5], [3310.1, 32.9]]],
  ['asphalt', [[3485, 376.9], [3491.2, 376.9], [3491.2, 391.2], [3481.9, 391.2]]],
  ['asphalt', [[3486.2, 400], [3491.2, 400], [3491.2, 407.5], [3485, 407.5]]],
  ['asphalt', [[3486.9, 430.6], [3490.9, 430.6], [3490.6, 452.5], [3481.2, 450.6], [3485, 436.2]]],
  ['asphalt', [[3483.8, 458.8], [3488.8, 458.8], [3488.1, 468.8], [3483.1, 468.8]]],
  ['asphalt', [[3488.8, 353.8], [3493.8, 357.5], [3492.5, 365], [3489, 365]]],
  // Round the riding school's house: its court, open to the south, and the yard north and west of it; then the ground round the walker and before the wall of the large hall.
  ['gravel', [[3522, 847.5], [3531.5, 841.5], [3541, 861.7], [3530.5, 863]]],
  ['asphalt', [[3507, 842.5], [3511, 851], [3507.5, 858], [3503, 848], [3499, 832], [3511, 825.5], [3523, 822], [3536, 819], [3548, 822], [3553, 827], [3549, 828], [3548, 838], [3552, 842], [3553, 846.5], [3548, 848], [3540.5, 826], [3536, 827]]],
  ['asphalt', [[3522, 890], [3524.5, 881], [3529, 877], [3535, 876], [3539, 879], [3533.5, 880.9], [3526, 885], [3524, 890]], null, OVER_ASPHALT],
  ['gravel', [[3521, 890], [3524, 890], [3526, 896.5], [3530, 899.3], [3533, 899.8], [3533, 905.5], [3521, 905.5]], null, OVER_ASPHALT],
  ['gravel', [[3590.6, 498], [3640, 493.6], [3649, 493], [3649, 498.3]]],
  // The court behind the red house by Kärralundsgatan
  ['asphalt', [[2913.5, 583], [2932, 583], [2932.3, 585.5], [2935, 585.5], [2932.5, 590], [2928.5, 590], [2928.5, 595.5], [2914.5, 595.5], [2914.5, 593.6], [2913.6, 593.6]]],
  // The drive along the park and its bays are one paved ground, with beds between (karralund-gardens.js).
  ['asphalt', [[2975.5, 801.5], [2979.6, 799], [2983, 807.5], [2988.6, 804.8], [2996.5, 819.2], [2991.8, 822.2], [2996.5, 826.6], [3000.3, 824.4], [3011, 844.6], [3005.6, 846], [3006.4, 848], [3011.8, 847.2], [3012.2, 850],
    [3014.8, 858], [3018.5, 864.5], [3031.5, 887.5], [3037, 888.2], [3037, 889.6], [3029.5, 889.6], [3026, 883], [3006, 853], [2991, 828]], null, OVER_ASPHALT],
  // The yard of the football club's house, and four pens in the wood; both are gravel in landuse.json too (pipeline/asphalt_yards.py), which keeps the wood out. The pens' fences: plot-edges.json.
  ['greygravel', [[3618.5, 1045.6], [3625, 1045], [3632, 1047], [3639, 1051], [3641.5, 1055.6], [3640.5, 1063.6], [3645, 1069], [3654, 1072.5], [3644, 1079], [3638, 1075], [3632, 1073.6], [3626, 1067.6], [3622, 1060.6], [3620, 1052.6]]],
  ['greygravel', [[3440, 1038.5], [3476.5, 1028], [3476, 1039], [3483, 1046], [3491, 1066], [3498.1, 1079.4], [3478.5, 1089.7], [3467.3, 1077.5], [3456.5, 1065], [3448.6, 1053.5], [3440.8, 1042.6]]],
];
