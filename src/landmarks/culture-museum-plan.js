// Världskulturmuseet at Korsvägen: where it stands and where its see-through glass hall is. Read by the model (landmarks/culture-museum.js, in
// the worker) and by the clear panes (see-through-glass.js). Local metres: x from the street towards the hill, z south, y = 0 at the entrance.
export const CULTURE_MUSEUM = { x: 1354.3, z: 1395.2, heading: 29.4, door: [-6.7, -22] };

// Plan after the architects' drawings, laid on the map's outline; heights read off photographs by the plan.
export const BODY = { x0: -29.9, x1: 13.9, z0: -19.7, z1: 23.1, y: 24.1 }, CORE = -2.2, FLOOR = 3.5;
/** The low wing against the hill: its roof edge, and how far it reaches over the entrance. */
export const LOW = { x0: -10.9, x1: 32.7, z0: -23.7, z1: 21.5, y: 7.9 };

const { x1, z0, z1, y } = BODY;
/** Glazed walls of the hall: [ax, az, bx, bz, y0, y1], seen from outside from left to right. */
export const HALL_PANES = [[CORE, z1, x1, z1, -0.4, y], [x1, z1, x1, z0, LOW.y, y], [x1, z0, CORE, z0, LOW.y, y]];
/** Its glass roof, level at y: [x0, x1, z0, z1, y]. */
export const HALL_ROOF = [CORE, x1, z0, z1, y];
