// The yard north of the refinery of Rya, beyond the western edge of the map, x -5398 to -5000, z 345 to 448: an office, a hall under green sheet, stores and sheds, a sports hall. Outlines are traced on the city's
// aerial photo of 2025, roofs read off it; heights by their shadows, the walls are a guess, docs/reference/rya.md. The houses are in public/data/far-houses.json; the car parks: src/yards/far/rya-north.js.
import { INDUSTRY, MODERN } from '../styles.js';
import { all, nameLooks, settleHouses } from './settle.js';

const NORTH = [0, 1];
const hall = (wall, felt, more) => ({ style: INDUSTRY, walls: [wall], roof: 'flat', felt, cap: '#c3c8c9', noPlant: 1, ...more });
const blind = (wall, felt) => hall(wall, felt, { blind: 1, gable: wall, cap: undefined }); // sheds and containers, no edge seen
const gabled = (wall, sheet, pitch, ridge = NORTH) => ({ style: INDUSTRY, walls: [wall], roof: 'gabled', pitch, ridge, sheet, noPlant: 1 });
const office = (wall, felt) => hall(wall, felt, { style: MODERN });
const PALE = '#d3d5cf', GREY = '#9aa3a6', WHITE = '#e4e6e3';

/** x east and z south of the middle in metres, and the look. */
const { LOOKS, named } = nameLooks('ryaNorth', [
  [-5377.9, 422.8, blind(GREY, '#48535c')],
  [-5377.1, 433.4, blind(GREY, '#76838c')],
  [-5349.8, 394.9, blind(GREY, '#7d8a92')],
  ...all(blind(GREY, '#6f7d86'), [[-5349.7, 401.4], [-5349.4, 411]]),
  [-5349.2, 422.8, blind(PALE, '#8b9391')],
  [-5354.3, 430.6, blind(GREY, '#66747e')],
  [-5340.9, 378.9, gabled(GREY, '#5b5860', 0.2)],
  [-5338.4, 393.7, blind('#2b86ad', '#2596be')],
  [-5338.8, 411.8, blind(GREY, '#7893a3')],
  [-5339.4, 425.6, blind(GREY, '#71848f')],
  ...all(blind(GREY, '#67757f'), [[-5330.5, 412], [-5331.4, 427.8], [-5315.9, 419.4]]),
  [-5307.3, 407.5, blind(GREY, '#7d8890')],
  ...all(gabled(PALE, '#8795a0', 0.2), [[-5273.9, 411.6], [-5263.8, 411.6], [-5253.6, 411.6], [-5243.5, 411.6], [-5233.3, 411.6]]),
  [-5254.4, 428.9, gabled(PALE, '#4e5a63', 0.12, [1, 0])],
  [-5222.2, 422.5, blind('#2f7fb8', '#eef1ef')],
  [-5227.1, 435.9, blind(GREY, '#737e86')],
  [-5216.6, 434.1, blind(WHITE, '#e6e6de')],
  [-5204.6, 417.6, gabled(PALE, '#96d3b3', 0.6)],
  [-5191.2, 434.9, blind(GREY, '#8c8f8e')],
  [-5194.8, 382.5, blind(GREY, '#6a727a')],
  [-5167.1, 418.8, office(PALE, '#6e7a81')],
  [-5133.2, 419.7, office('#8f8a84', '#45535d')],
  [-5152.4, 431.7, office('#8f8a84', '#dfe5e2')],
  [-5088.3, 422.3, blind(PALE, '#6b8290')],
  [-5088.7, 430.5, blind(GREY, '#728089')],
  [-5022.5, 422.4, gabled(WHITE, '#e6edeb', 0.15)],
  [-5021, 393.4, gabled('#8c5a48', '#4d4c4e', 0.2, [1, 0])],
  [-5009.2, 398.8, blind('#8c5a48', '#5a5a5b')],
]);
export { LOOKS };

export const settle = (buildings) => settleHouses(buildings, named, LOOKS);
