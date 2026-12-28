// The tennis court behind the atrium houses of southern Tynnered (T70): red on a green field with a grey rim, its net, fence and lamp and the asphalt path to it.
// Traced off the city's aerial photo of 2025 (CC0) to about half a metre.
// Guesses: how high the fence and the lamp are, off their shadows.
import { tennis, WHITE } from '../court-lines.js';
import { way } from '../far-yards-plan.js';
import { fence } from '../kviberg-grounds.js';

const RED = '#855a57', GREEN = '#5f8a74', RIM = '#8b8a8c', STEEL = '#8d9290', STRAND = '#4a504d';
const NET = [-4958.6, 6614.8], ALONG = [0.114, -0.9935];
/** `s` m along the court and `t` across it, from the middle of the net. */
const at = (s, t) => [NET[0] + ALONG[0] * s - ALONG[1] * t, NET[1] + ALONG[1] * s + ALONG[0] * t];
const COURT = [at(-11.9, -5.5), at(11.9, -5.5), at(11.9, 5.5), at(-11.9, 5.5)];
const FIELD = [[-4965.9, 6594.6], [-4947.5, 6596.3], [-4951.2, 6634.8], [-4969.6, 6633.6]], EDGE = [[-4966.5, 6593.2], [-4946.9, 6595.6], [-4951, 6636.1], [-4971.1, 6633.8]]; // on the line of the survey's fence, whose railing stands between these posts

export const COURTS = [[RIM, EDGE, FIELD], [GREEN, FIELD, COURT], [RED, COURT]];
export const LINES = tennis([COURT[0], COURT[1], COURT[3]]);
export const YARDS = [[way(2.3, [[-4946.4, 6577], [-4947.4, 6586], [-4948.3, 6594.9]])]];

/** The net between its posts: a white tape over strands along and across. */
const net = [
  ...[-6.4, 6.4].map((t) => [...at(0, t), 0.1, 0.1, 1.07, -6.5, STEEL]), [...NET, 12.8, 0.04, 0.06, -6.5, WHITE, 0.9],
  ...Array.from({ length: 8 }, (_, i) => [...NET, 12.8, 0.015, 0.015, -6.5, STRAND, 0.06 + i * 0.11]), ...Array.from({ length: 31 }, (_, i) => [...at(0, (i - 15) * 0.4), 0.015, 0.015, 0.9, -6.5, STRAND]),
];
export const BLOCKS = [
  ...fence(EDGE, 3), ...net,
  [-4957.5, 6595.2, 0.12, 0.12, 4, 0, STEEL], [-4957.5, 6595.5, 0.35, 0.7, 0.16, 0, STEEL, 3.95],
];
