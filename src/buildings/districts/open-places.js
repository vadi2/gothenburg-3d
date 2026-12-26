// Houses beyond the city's survey, in Mölndal, that pipeline/open_places.py takes from open maps: each brings the name of its look with it, in pipeline/far/<place>-houses.json. Villas, garages and plain blocks use those of stensjon-far.js.
// What is known of each place and what is a guess: docs/reference/molndal-centre.md.
import { LAMELLA } from '../styles.js';

export const LOOKS = {
  openHall: { style: LAMELLA, walls: ['#cfc6b0', '#b9a27c', '#dcd8cc', '#8a5b4b'], plain: 1, roof: 'flat', cap: '#6b6b69', stack: 0 },
  openWorks: { style: LAMELLA, walls: ['#8a5b4b', '#cfc6b0'], roof: 'flat', cap: '#6b6b69', stack: 0 },
};

export const settle = () => 0;
