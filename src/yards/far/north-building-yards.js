// Two places where something is being built, traced off the city's aerial photo of 2025 (CC0) to about a metre: the yard in Backa full of concrete floor slabs in stacks (365,-3770), and the ground round the shell of bare concrete
// by Tuvevägen (-1425,-3017). How high the stacks are is a guess from their shadows. See docs/reference/brunnsbo.md.
const CONCRETE = ['#8d8a80', '#85827a', '#949187'], THICK = 0.27, PAIR = 2 * THICK + 0.08, TURN = 332, DOWN = [-0.469, 0.883]; // the slabs lie like this, and the rows run across them

/** `n` stacks beside each other, `long` metres each, from the middle of the first; `high` layers in the lowest of them, up to two more in others, and the first layer is two slabs, too high to ride over; `step` m from one to the next. */
const row = (x, z, n, long, high, step = 1.24) => Array.from({ length: n }, (_, i) => Array.from({ length: high + ((i * 5) % 3) }, (_, k) =>
  [x + DOWN[0] * step * i, z + DOWN[1] * step * i, long, 1.16, ...(k ? [THICK, TURN, CONCRETE[(i * 7 + k) % 3], PAIR + 0.08 + (k - 1) * (THICK + 0.08)] : [PAIR, TURN, CONCRETE[(i * 7) % 3]])])).flat(); // sticks of wood lie between them
/** A beam along the rows. */
const beam = (x, z, long) => [x, z, long, 1.1, 0.8, TURN - 270, CONCRETE[0]];

export const BLOCKS = [
  ...row(365, -3791, 20, 8.6, 1), ...row(349.8, -3765.4, 5, 7, 1, 2.1), ...row(367, -3777.4, 11, 6.6, 2), ...row(383, -3780, 26, 8.8, 2),
  ...row(372.4, -3791.4, 3, 9, 3), ...row(382.2, -3786.8, 4, 9, 3), ...row(376.9, -3783.6, 2, 5.6, 1), ...row(358.4, -3749, 3, 5.4, 1, 1.7),
  beam(367.2, -3764.6, 12), beam(361.8, -3753, 8), beam(364, -3751.2, 9),
];
/** The yard under them: concrete dust on old asphalt. */
export const COURTS = [['#7d796f', [[360, -3796], [367.6, -3797.4], [389.4, -3786], [388.8, -3776.6], [376, -3749.4], [371, -3743.6], [361, -3743.6], [352, -3745.6], [341, -3750.6], [337.6, -3754.6]]]];

/** Round the shell of bare concrete. */
export const GRAVEL = [[[[-1459, -3060], [-1440, -3058], [-1400, -3052], [-1393, -3040], [-1395, -3020], [-1402, -3008], [-1420, -2996], [-1428, -2986], [-1445, -2988], [-1455, -3000], [-1460, -3030]]]];
