// The yard of the preschool in Grimmered (-3572, 3778), after the city's aerial photo of 2025 (CC0), to about half a metre (T70): one floor of pale slabs from the house to the wood, four pits of sand
// behind low fences, a court of asphalt and a strip with small trees. Where each thing stands is seen; which sort it is was guessed from its shadow, and the height of the fences too.
import { placesOf } from './skar-play.js';
import { fencePlace } from './toltorp-school-yard.js';

// dm above the ground. FLOOR: the slabs; any lower, and the ground shows through. HIGHER: what lies on them. OVER_PATH: slabs over the map's footways, which are part of this floor here.
// OVER_BOTH: the end of a pit that such a footway crosses.
const FLOOR = 1, HIGHER = 1.1, OVER_PATH = 1.6, OVER_BOTH = 1.7;
const box = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];

/** For BESIDE in features/pitches.js: surface, outline in metres, east and south, and dm above the ground. They lie on one another, and the later is seen. */
export const GRIMMERED_PRESCHOOL_GROUND = [
  ['paved', [[-3588.5, 3754.2], [-3567.5, 3754.5], [-3566.5, 3756.8], [-3564.5, 3757], [-3563.5, 3759.8], [-3554, 3760.8], [-3553.6, 3769.6], [-3552.5, 3770.5], [-3552.8, 3784.5], [-3554.5, 3785.5], [-3561.5, 3787], [-3560.5, 3795.5],
    [-3564.3, 3796], [-3564.5, 3802], [-3581, 3801], [-3581.5, 3797.5], [-3587, 3796.5], [-3590.5, 3797], [-3590.5, 3789]], null, FLOOR],
  ...[
    [[-3587.1, 3756.2], [-3584.2, 3756.2], [-3585.9, 3782], [-3587.3, 3801], [-3590, 3801], [-3588.5, 3781], [-3587.6, 3769]], box(-3568.3, 3754.6, -3564.9, 3783.5),
    box(-3587, 3756.4, -3551.1, 3760.2), box(-3587.5, 3768.4, -3568.3, 3771.1), box(-3588, 3779.8, -3567, 3783.5),
  ].map((way) => ['paved', way, null, OVER_PATH]),
  ['sand', box(-3582.7, 3759.5, -3569, 3767.6), null, HIGHER], ['sand', box(-3582.7, 3756, -3569, 3760.2), null, OVER_BOTH],
  ['sand', box(-3564, 3760.6, -3554.2, 3769.5), null, HIGHER],
  ['sand', box(-3579.2, 3771.2, -3571.7, 3779.4), null, HIGHER],
  ['sand', box(-3569.3, 3786.8, -3561.4, 3796.2), null, HIGHER],
  ['stone', box(-3582.4, 3772.3, -3579.5, 3779.5), null, HIGHER],
  ['roughgrass', box(-3585, 3783.9, -3571, 3785.8), null, HIGHER],
  ['asphalt', [[-3585.8, 3786.1], [-3571, 3786.5], [-3571, 3796], [-3573, 3796], [-3573, 3797.5], [-3581.5, 3797], [-3585.8, 3796.2]], null, HIGHER],
];

/** Things as [sort, x, z, rot, luck, paint], see play-models.js. */
const PLACES = [[-3572, 3774, 26, [
  ['tower', -3579.6, 3762.2, 0, 0.4, 3], ['rocker', -3574.2, 3764.4, 0.6, 0.5, 3], ['rocker', -3577, 3758, 1.4, 0.3, 1],
  ['swings', -3559, 3764, 0, 0.3, 2], ['tower', -3575.6, 3774.6, 0, 0.7, 2], ['swings', -3565.6, 3791, 0, 0.6, 2],
]]];
/** Round the pits and the court, each side by itself, with ways in between; open where the map's footway crosses the northern pit. */
const FENCES = [0.8, [
  [[-3582.8, 3760.6], [-3582.8, 3767.7]], [[-3582.8, 3767.7], [-3577.2, 3767.7]], [[-3575.8, 3767.7], [-3568.9, 3767.9]], [[-3568.9, 3767.9], [-3568.9, 3760.6]],
  [[-3564.2, 3760.5], [-3554, 3760.8]], [[-3564.2, 3769.7], [-3556, 3769.8]], [[-3564.2, 3760.5], [-3564.2, 3769.7]], [[-3579.2, 3771.1], [-3571.7, 3771.4]], [[-3579.2, 3779.6], [-3572.4, 3779.6]],
  [[-3569.3, 3786.6], [-3561.3, 3787]], [[-3569.3, 3796.4], [-3564, 3796.6]], [[-3586, 3786.4], [-3586, 3796.2]], [[-3586, 3796.2], [-3573.2, 3797.6]], [[-3570.8, 3786.6], [-3570.8, 3796.2]],
]];
/** The yard as places for placePlay(). */
export const grimmeredPreschool = (ctx) => [...placesOf(ctx, PLACES), fencePlace(-3572, 3777, 26, FENCES)];
