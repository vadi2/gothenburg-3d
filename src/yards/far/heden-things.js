// Over and beside the restaurant's garden on Heden (672, 372), off the city's aerial photo of 2025 (CC0) to about half a metre: the great white awning along the flat house (2.5 m narrower than real: the game's house stands that much further out), a long narrow one, the small turquoise roof and two containers outside
// the fence. How high they are, and that the roofs stand on posts, are guesses. Its floor, fence and tables: pipeline/seen_ground.py, ../seen-yards.js and ../heden-garden.js.
import { postRoof } from '../post-roof.js';

const WHITE = '#e6e5df';

export const BLOCKS = [
  ...postRoof(660.15, 368.24, 12.6, 4.2, 2.7, 0.1, 35, WHITE, 4, 0.3),
  ...postRoof(677.7, 376.2, 5.4, 2, 2.4, 0.08, -53, WHITE, 3, 0.2),
  ...postRoof(676.6, 371.5, 3, 2.6, 2.6, 0.12, 33, '#6fb9a4', 2, 0.15),
  [691.2, 377.4, 6.06, 2.44, 2.6, -46, '#d9909a'], [689.3, 379.6, 6.06, 2.44, 2.6, -46, '#93bcc2'],
];
