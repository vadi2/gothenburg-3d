// Solängen in Mölndal, x 1480 to 2000 and z 5525 to 6080: villas from the thirties to the fifties and later ones between them, the terraces along Lammevallsgatan and the school at the north edge.
// Which house has which look stands with the houses, in pipeline/far/solangen-houses.json. The kinds are from photos, which house is of which kind is a guess: docs/reference/solangen.md.
import { LAMELLA, WOOD } from '../styles.js';

const WHITE = '#e4e2da', CREAM = '#dcd3b8', EDGE = '#3f4143';
const boards = (walls, more) => ({ style: WOOD, walls, roof: 'gabled', pitch: 0.85, eaves: 0.45, ...more });
const solid = (walls, more) => ({ style: LAMELLA, villa: 1, plain: 1, walls, roof: 'gabled', pitch: 0.8, eaves: 0.45, ...more });
const flat = (walls, more) => ({ style: LAMELLA, walls, brick: 1, roof: 'flat', cap: EDGE, plain: 1, noPlant: 1, stack: 0, ...more });

export const LOOKS = {
  // One floor and a half under a steep roof of brown or red tiles, the most common kind
  solBoards: boards(['#d6b765', '#dcc27c', '#e0d6b4', WHITE, WHITE, '#a9b3ae', '#8c4a3a']),
  solRender: solid([WHITE, '#e0dccf', CREAM, '#d9cba6']),
  solBrick: solid(['#b59a6c', '#c0a679', '#8a5b4b'], { brick: 1, pitch: 0.7 }),
  // Two whole floors, some with flats, the oldest among them
  solTall: solid([WHITE, CREAM, '#d6b765'], { pitch: 0.55 }),
  // Yellow brick under a broken roof
  solMansard: solid(['#b59a6c', WHITE], { brick: 1 }),
  // One low floor, of the sixties and seventies
  solLow: solid(['#8a5b4b', '#b9a27c', WHITE], { brick: 1, pitch: 0.34, eaves: 0.6, stack: 0 }),
  // Put up in the place of an older house
  solNew: boards([WHITE, '#b4b9b6', '#5f6467'], { fresh: 1, pitch: 0.4 }),
  solRow: flat(['#c0a679', '#8a5b4b'], { board: 0.5 }),
  solBlueRow: flat(['#6f8a9c'], { brick: 0 }), // the map calls two of them blue
  solSchool: flat(['#8a5b4b'], { board: 0.6 }),
};

/** The houses name their looks themselves. */
export const settle = () => 0;
