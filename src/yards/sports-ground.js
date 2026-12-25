// The sports ground in the wood south of Grimmered, x -3530 to -3320 and z 4540 to 4905: what lies round its two pitches of artificial turf, which are in ADDED of pipeline/pitches.py.
// Traced on the city's aerial photo of 2025 (CC0). It lies where roads.json has ended, so far-yards.js lays the asphalt under all of it and keeps the trees off (T57).

/** Asphalt from the northern pitch past the halls to the street in the south, for YARDS in far-yards-south.js. */
export const SPORTS_YARD = [
  [-3529, 4556.5], [-3456, 4539.5], [-3447.5, 4577], [-3431, 4575], [-3423, 4611], [-3411, 4609], [-3406, 4632], [-3399, 4655], [-3384.5, 4674.5], [-3372, 4683], [-3362, 4692], [-3351, 4716], [-3348, 4728], [-3346, 4745],
  [-3341, 4768], [-3329, 4776], [-3320, 4828], [-3321, 4870], [-3317, 4902], [-3329, 4905], [-3333, 4870], [-3331, 4845], [-3341, 4803], [-3347, 4792], [-3358, 4781.5], [-3361, 4772],
  [-3465.5, 4795.5], [-3468, 4803], [-3474, 4803], [-3478, 4775], [-3490, 4725], [-3494, 4716], [-3500, 4715], [-3507, 4690], [-3516, 4640], [-3509.5, 4640]];

/** The cars along the workshop by the gate, for ROWS there. */
export const SPORTS_ROW = [-3355.7, 4712.8, -3352.2, 4723.8, 5, -15, 90];

/** What the turf of the pitch east of the school south of Högsbo hospital covers, lines and margin. */
export const SCHOOL_TURF = [[-2254, 4725], [-2207.5, 4729.5], [-2212, 4799], [-2258.5, 4795]];

const ON_YARD = 2; // dm above the ground, on top of the asphalt: as `above` in pitches.js
/** For BESIDE in features/pitches.js: surface and outline in metres, east and south. */
export const SPORTS_GROUND = [
  ['hogsbogravel', [[-3447, 4577.5], [-3431.5, 4575.5], [-3423.5, 4611.5], [-3411.5, 4609.5], [-3406.5, 4632], [-3399.5, 4655], [-3385, 4675], [-3378, 4687], [-3479.5, 4711], [-3484.5, 4725], [-3490, 4725], [-3501, 4675], [-3428.5, 4658]]],
  ['redgravel', [[-3479.5, 4711], [-3378, 4687], [-3376.5, 4698.5], [-3484.5, 4725]]],
  ['redgravel', [[-3515.5, 4640.5], [-3510, 4640.5], [-3502, 4675.5], [-3493.5, 4715], [-3499.5, 4714.5], [-3506.5, 4690]]],
  ['hogsbogravel', [[-3490, 4725], [-3484.5, 4725], [-3466, 4795], [-3468.5, 4802.5], [-3473.5, 4802.5], [-3477.5, 4775]]],
  ['turf', SCHOOL_TURF],
].map(([surface, ring]) => [surface, ring, undefined, ON_YARD]);
