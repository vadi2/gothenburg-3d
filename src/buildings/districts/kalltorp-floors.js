// Where the ground floor of the houses in Kålltorp stands that would sink into the slope else: from the survey, by pipeline/house_floors.py.
import KALLTORP from './floors-kalltorp.js';
import EAST from './floors-kalltorp-east.js';

export const FLOORS = [...KALLTORP, ...EAST, [3847, -1548, 33.2]]; // the last: the eastern half of the copper house, too little too low for the tool; the other half stands at 33.5 by itself
