// Kaggeledstorget, Torpa's square (T67): where things stand on it, after the city's aerial photo of 2025, to about half a metre, and what they look like after
// photos from the street. What was guessed: docs/reference/vastra-torpa.md. The ground is drawn by pitches.js, the rest by features/kaggeledstorget.js.
const X = 4036.8, Z = -1769.5, AX = 0.825, AZ = -0.566; // the corner of the northern house by the street, and the way along its front
/** From metres along the front of the northern house (u) and away from it (v) to x, z. */
export const at = (u, v) => [X + u * AX - v * AZ, Z + u * AZ + v * AX];
/** The turn that takes +z to +v. */
export const TURN = Math.atan2(-AZ, AX);

const box = (u0, v0, u1, v1) => [at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)];
export const BED = [11.2, 2.4, 19.4, 7.8], PLANTER = [6.7, 24.6, 9.5, 26.4];

/** What grows, for pitches.js; the setts and their bands are those of every square on the map. */
export const KAGGELED_GROUND = [BED, PLANTER].map((b) => ['grass', box(...b), undefined, 0.9]);

/** The whole square: nobody hangs up carpets here (KEPT in pitches.js). */
export const KAGGELED_SQUARE = box(0, 0, 21.6, 39.5);

/** Bollards of iron along the street. */
export const BOLLARDS = Array.from({ length: 22 }, (_, i) => at(0.7, 1.6 + i * 1.7));
/** The weeping birch: its stem, how far its crown reaches and how high it is, in metres. */
export const BIRCH = { at: at(15.9, 4.4), reach: 3.7, high: 6.9 };
/** "Våren": the front of the plinth looks away from the northern house. */
export const SPRING = { at: at(12.1, 6.9), turn: TURN };
/** White benches: the middle, and the way they look. */
export const BENCHES = [[at(18, 8.6), TURN], [at(15.4, 8.6), TURN], [at(10.4, 4.6), TURN - Math.PI / 2]];
export const BIN = at(11.3, 8.6);
/** White rails round the bed: from, to. */
export const RAILS = [[at(BED[0], BED[3]), at(BED[2], BED[3])], [at(BED[0], BED[1]), at(BED[0], BED[3])], [at(BED[2], BED[1]), at(BED[2], BED[3])]];
/** Kerbs round what is planted: outline, how high. */
export const KERBS = [[box(...BED), 0.12], [box(...PLANTER), 0.42]];
/** Low bushes: from, to, how wide and high. */
export const BUSHES = [[at(11.9, 3.1), at(18.6, 3.1), 1.1, 0.6], [at(13.2, 7.1), at(18.8, 7.1), 0.9, 0.45], [at(18.6, 4.2), at(18.6, 6.4), 1.1, 0.7], [at(11.9, 4), at(11.9, 5.8), 0.9, 0.45], [at(13.4, 5.9), at(17.4, 5.9), 1.2, 0.35], [at(7.4, 25.5), at(8.8, 25.5), 1.2, 1.1]];
