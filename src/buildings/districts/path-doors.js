// Doors where footpaths end at the walls of houses, in Majorna, Masthugget and Kungsladugård (T39): from pipeline/path_doors.py.
// A wall with such doors has these and no others; the other walls of the house keep the doors that the game gives them. So does a long wall with too few paths to them (pathEndsAt() in mapped-doors.js). A house with `doors` (entrances.js and others) keeps those.
import { giveDoors } from './entrances.js';
import MAPPED from './path-doors-mapped.js';

export const LOOKS = {};
export const settle = (buildings) => giveDoors(buildings, Object.values(MAPPED).flat().map((v) => v / 10), 'pathDoors');
