// Tables, seats and frames for plants in the parks, read off the city's aerial photo of 2025 from straight above, to about half a metre. features/doorsteps.js draws them
// with what stands outside the blocks of flats. What each looks like from the side is a guess: only its outline and its colour are in the photo.
const RED = '#a8402f', GREEN = '#6c7752'; // times the colour of the timber: painted, and grown over

/** Slottsskogen's orchard: long tables in the grass and at the second round of gravel. */
export const PARK_PICNICS = [
  { x: -1870.7, z: 2765.2, rot: -0.75, paint: RED }, { x: -1850.6, z: 2755, rot: 0.15, paint: RED }, { x: -1859.2, z: 2763, rot: -0.6, paint: RED }, { x: -1881.6, z: 2754.7, rot: -0.15, paint: '#c9d0d4' },
];
/** On its first round: small tables, each with three seats. */
export const PARK_SETTINGS = [{ x: -1858, z: 2740.6, rot: 0.3 }, { x: -1854.2, z: 2739.4, rot: 1.2 }, { x: -1856.2, z: 2744.2, rot: 2.1 }];

/** Sannegården, along the red paving north of the ball court: three frames, each as long as two pergolas. */
const ALONG = 0.37, HALF = 1.75; // how they are turned, and m from the middle of a pair to each
export const PARK_PERGOLAS = [[-3674.5, 866], [-3662, 861.3], [-3652, 857.2]].flatMap(([x, z]) => [-HALF, HALF].map((u) => ({ x: x + u * Math.cos(ALONG), z: z - u * Math.sin(ALONG), rot: ALONG, paint: GREEN })));
