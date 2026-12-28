// Two places in the south-east, off the city's aerial photo of 2021 (T54): the paved platform on the hill top at (3692, 3956), cut into the rock, and the fences round the pitches at (3593, 3667).
// How high the walls and fences are is a guess. What the platform is for is not known; the two pale fields on it are slabs, and on one of them the map has a small house.
const PLATFORM = [[3671.2, 3949.4], [3678.5, 3947.6], [3686, 3946.5], [3694, 3943.6], [3705.5, 3941], [3710.5, 3935.2], [3721, 3943.4], [3711, 3954.5], [3710, 3962.6], [3705.5, 3966], [3694, 3969], [3676, 3971.4]];
const CUT = [[3664, 3950], [3668.9, 3942], [3680.5, 3939.6], [3692, 3941], [3694, 3943.6], [3694, 3969], [3694.2, 3972.8], [3676, 3977], [3669.5, 3972.5]]; // blasted rock and stones round its western end
const SLABS = [[[3673.8, 3952.6], [3683.6, 3950.8], [3684.6, 3955.6], [3674.9, 3957.2]], [[3676.2, 3963.4], [3686, 3961.8], [3687, 3966.6], [3677.2, 3968.4]]];

/** For BESIDE in features/pitches.js; the later is seen. */
export const PLATFORM_GROUND = [['rubble', CUT], ['stone', PLATFORM], ...SLABS.map((ring) => ['painted', ring])];

const line = (...points) => points.flatMap(([x, z]) => [Math.round(x * 10), Math.round(-z * 10)]); // decimetres, x east and y north
const none = { wall: [], blocks: [], fence: [], steel: [], railing: [], hedge: [] }, mesh = { tall: 0.8, luck: 0.2 }; // 2 m high, galvanised

/** Two more districts for traced-fences.js. */
export const PLATFORM_EDGES = {
  ...none, look: mesh, area: line([3660, 3930], [3726, 3930], [3726, 3980], [3660, 3980]),
  wall: [[6, ...line([3680, 3947], [3671, 3949.2], [3675.8, 3971.6], [3684.5, 3970.3])]],
  steel: [line([3709.3, 3962.3], [3710.2, 3959.6], [3711.3, 3955], [3721.9, 3942.9], [3711.1, 3934.6], [3705.5, 3940.4], [3694.7, 3943], [3681, 3939.3], [3668.9, 3941.6], [3664.4, 3948.8], [3669.8, 3973], [3676, 3977.8], [3695.2, 3972.8], [3694.7, 3969.3], [3703.6, 3966.8])], // the map's own line, open for the road
};
export const PITCH_EDGES = {
  ...none, look: mesh, area: line([3528, 3642], [3635, 3615], [3657, 3690], [3612, 3740], [3558, 3752]),
  steel: [
    line([3536, 3647.4], [3634.9, 3620.1], [3653.4, 3687.1], [3551.2, 3715.6], [3533, 3649.4]), // open in the north-western corner
    line([3551.2, 3715.6], [3560.3, 3747.8], [3609.2, 3734.2], [3608.6, 3722], [3632, 3707.4], [3627.5, 3695]),
  ],
};
