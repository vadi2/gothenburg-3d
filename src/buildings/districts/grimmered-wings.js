// Wings of the houses of Grimmered south of z 3650 and west of it whose roof is not flat or has no ridge straight out from the house. grimmered-annexes.js builds them.
// x and z of the middle in metres, east and south, as they lie in pipeline/grimmered-west-sheds.json.

// One slope, and the point it falls towards: as the city's survey measured the edges of the roof, for three (-3582,3894, -4295,3601, -4314,3671) only seen in the photo.
export const SLOPING = [
  [-4334, 3506, -4338, 3498], [-4321, 4409, -4328, 4406], [-4320, 3400, -4313, 3396], [-4314, 3671, -4311, 3679], [-4295, 3601, -4293, 3609],
  [-4286, 4273, -4283, 4266], [-4280, 3653, -4278, 3660], [-4272, 3853, -4270, 3846], [-4180, 4099, -4172, 4099], [-4146, 3766, -4138, 3764],
  [-4114, 4171, -4106, 4171], [-4098, 4624, -4099, 4632], [-4095, 3927, -4103, 3926], [-4079, 3964, -4079, 3972], [-4040, 4516, -4041, 4508],
  [-3807, 4292, -3805, 4300], [-3794, 3809, -3786, 3810], [-3607, 3921, -3615, 3920], [-3597, 4124, -3598, 4116], [-3582, 3894, -3583, 3902],
  [-3484, 3973, -3491, 3975],
];

// A ridge along the house, and its way, east and north: seen in the photo.
export const ALONG = [[-4330, 3934, [-0.98, -0.22]], [-4303, 3909, [-0.7, -0.72]]];
