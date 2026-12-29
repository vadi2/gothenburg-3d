// Mölndal's west round Eklanda (T63): the streets at Strågatan, Fässbergs by with its farms, the car dealers on Jolengatan and the works on Alfagatan. Lines from OpenStreetMap; yards and rows of cars west of x 620, and south of z 6362 west of x 850, off the photo of 2021
// that the City of Gothenburg gives away (CC0). See pipeline/fassberg.py and docs/reference/fassberg.md. Format: ../far.js.
import { FASSBERG_ASPHALT, FASSBERG_ROWS, FASSBERG_SLABS } from '../fassberg-ground.js';

export const BUILT = [[0, 4980, 1000, 5740], [560, 5740, 1000, 6480], [0, 6480, 1000, 6760]]; // round Eklanda: eklanda.js
export const GARDENS = [[640, 5380, 900, 5665], [560, 6040, 900, 6370]]; // the villas, and the village

export const YARDS = FASSBERG_ASPHALT, PAVED = FASSBERG_SLABS.map(([outline]) => ['#9b968c', outline]), ROWS = FASSBERG_ROWS;
