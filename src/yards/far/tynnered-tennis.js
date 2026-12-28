// The tennis court behind the atrium houses of southern Tynnered (T70): red on a green field with a grey rim, its fence and lamp, the asphalt path to it, and two small goals on the lawn beside.
// Traced off the city's aerial photo of 2025 (CC0) to about half a metre. The court lies 1 m further south than there, so that its lines fit the net, which stands where public/data/pitches.json has the court.
// Guesses: how high the fence and the lamp are, off their shadows.
import { tennis } from '../court-lines.js';
import { way } from '../far-yards-plan.js';
import { fence } from '../kviberg-grounds.js';

const RED = '#855a57', GREEN = '#5f8a74', RIM = '#8b8a8c', BAR = '#dfe2da', STEEL = '#8d9290';
const NET = [-4958.7, 6615.8], ALONG = [0.114, -0.9935];
/** `s` m along the court and `t` across it, from the middle of the net. */
const at = (s, t) => [NET[0] + ALONG[0] * s - ALONG[1] * t, NET[1] + ALONG[1] * s + ALONG[0] * t];
const COURT = [at(-11.9, -5.5), at(11.9, -5.5), at(11.9, 5.5), at(-11.9, 5.5)];
const FIELD = [[-4965.9, 6594.6], [-4947.5, 6596.3], [-4951.2, 6634.8], [-4969.6, 6633.6]], EDGE = [[-4966.8, 6592.8], [-4946.5, 6595.2], [-4950.4, 6635.6], [-4970.5, 6634.4]];

export const COURTS = [[RIM, EDGE, FIELD], [GREEN, FIELD, COURT], [RED, COURT]];
export const LINES = tennis([COURT[0], COURT[1], COURT[3]]);
export const YARDS = [way(2.3, [[-4946.4, 6577], [-4947.4, 6586], [-4948.3, 6594.9]])].map((ring) => [ring]);

/** A goal 3.3 m wide and 2 m high on the lawn, open to the south. */
const goal = (x, z) => [[x - 1.6, z, 0.1, 0.1, 2, 0, BAR], [x + 1.6, z, 0.1, 0.1, 2, 0, BAR], [x, z, 3.3, 0.1, 0.1, 0, BAR, 1.9]];
export const BLOCKS = [...fence(EDGE, 3), [-4957.5, 6595.2, 0.12, 0.12, 4, 0, STEEL], [-4957.5, 6595.5, 0.35, 0.7, 0.16, 0, STEEL, 3.95], ...goal(-4979.3, 6601.2), ...goal(-4977, 6582)];
