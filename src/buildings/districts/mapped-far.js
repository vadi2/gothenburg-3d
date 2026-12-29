// Looks for the houses beyond every survey and photo, in Mölndal south of z 5400. Which house wears which is in its list, pipeline/far/<place>-houses.json, by pipeline/mapped_places.py; villas and flats there wear the looks of stensjon-far.js.
// None of these colours is known: docs/reference/molndal-mapped.md.
import { LAMELLA, MODERN, PLAIN, WOOD } from '../styles.js';

const garages = (wall) => ({ style: PLAIN, walls: [wall], roof: 'flat', cap: '#4b4a48', noPlant: 1 });
const hall = (wall, more) => ({ style: MODERN, seed: 40, hall: 1, walls: [wall], roof: 'flat', felt: '#565c60', cap: '#5b5e60', board: 0.4, ...more });

export const LOOKS = {
  // One colour for all pieces of a row that goes down a slope
  mapGaragesRed: garages('#8c5a48'), mapGaragesGrey: garages('#a9a69d'), mapGaragesPale: garages('#cbc5b6'),
  mapHallBrick: hall('#8a5443', { brick: 1 }), mapHallYellow: hall('#b59a68', { brick: 1 }), mapHallSheet: hall('#a3a9aa'),
  mapSchool: { style: LAMELLA, walls: ['#96604a'], brick: 1, plain: 1, roof: 'flat', cap: '#4a4d50' },
  mapNursery: { style: LAMELLA, walls: ['#a5523f', '#c9b48a', '#d9d3c2'], plain: 1, roof: 'gabled', pitch: 0.36, eaves: 0.5, stack: 0, grounded: 1 },
  // Round Gunnebo: the wings before the manor and the other old houses are white boards under tiles (Wikimedia Commons, docs/reference/gunnebo.md); the barns are a guess
  mapEstate: { style: WOOD, walls: ['#e6ded6'], roof: 'gabled', pitch: 0.6 }, mapEstateHut: { style: PLAIN, walls: ['#e6ded6', '#8c4a3a'] },
  mapBarn: { style: PLAIN, walls: ['#8c4235'], roof: 'gabled', pitch: 0.55 },
  // Slottsviken's Blockhuset by Rådasjön, 1930s: notched logs (Wikipedia, sv:Slottsviken); their colour is a guess
  mapLogs: { style: WOOD, walls: ['#5d4433'], roof: 'gabled', pitch: 0.5 },
};

export const settle = () => 0; // nothing to look for
