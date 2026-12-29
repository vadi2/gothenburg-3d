// Eklanda in Mölndal (T63): streets, paths, drives, hedges, school yards and car parks. Lines and outlines from OpenStreetMap and off the photo of 2021 that the City of Gothenburg gives away (CC0), see pipeline/eklanda.py and docs/reference/eklanda.md.
// Format: ../far.js. How full the car parks are is off the same photo; which sort of play thing stands where is mostly a guess.
import { EKLANDA_ASPHALT, EKLANDA_HEDGES, EKLANDA_SLABS } from '../eklanda-ground.js';

export const BUILT = [[0, 5740, 560, 6480]], HEDGED = BUILT, HEDGES = EKLANDA_HEDGES, FELLED = [[178.5, 6280.5]]; // a crown of the height map right in a hedge

export const YARDS = EKLANDA_ASPHALT, PAVED = EKLANDA_SLABS.map(([outline]) => ['#9b968c', outline]);

const PALE = '#85847f', SAND = '#a3977f';
export const COURTS = [
  [PALE, [[203, 6117], [275, 6112], [276, 6219.5], [239.3, 6219.5], [239.3, 6247], [214.2, 6247], [214.2, 6225.4], [203, 6225.4]]], // the yard of Eklandaskolan ...
  [PALE, [[285.5, 6188], [312, 6188], [345, 6203.5], [371, 6217], [363, 6236], [350, 6252], [338, 6264], [317.9, 6255], [306, 6249.2], [305.2, 6244.6], [298.4, 6241.4], [287.5, 6238]]], // ... and of the school east of the walk
  [SAND, [[287.5, 6135], [311, 6136], [311, 6176.5], [287.5, 6176.5]]], // the pitch between them
  [PALE, [[303, 6257.5], [311.5, 6261], [315, 6269.5], [311.5, 6278], [303, 6281.5], [294.5, 6278], [291, 6269.5], [294.5, 6261]]],
  [SAND, [[330.5, 6128], [343, 6129], [344, 6146], [346.5, 6151], [346.5, 6165], [331, 6166], [329, 6185], [324, 6179.6], [317.5, 6176.5], [318, 6170], [325, 6150]]], // the garden of the nursery
  [SAND, [[184.5, 5918.5], [198.5, 5918], [198.5, 5921], [193, 5924], [185.5, 5922.5]]], // play grounds
  [SAND, [[154, 6352], [161.8, 6352], [161.8, 6360], [155, 6360.5]]], [SAND, [[158, 6367], [163.5, 6366], [163.5, 6377], [161, 6381], [157, 6376]]],
  [SAND, [[319, 6072], [328, 6072], [328.5, 6080], [319.5, 6080.5]]], [SAND, [[438, 6081], [444, 6081], [444.5, 6087], [438, 6087]]],
];

export const ROWS = [
  [211, 6263.6, 231.5, 6263.6, 9, 90, 80], [211, 6270, 231.5, 6270, 9, 90, 45], [209, 6282, 236, 6282, 12, 90, 35], // the school
  [250, 6248, 250, 6271, 10, 0, 90], [266.5, 6247.5, 266.5, 6279, 13, 0, 75],
  [354.5, 6138.4, 367.4, 6138.4, 6, 90, 100], // the nursery
  [21, 6250.5, 38, 6247.5, 7, 80, 25], [31.8, 6262.2, 40, 6260.7, 4, 80, 60], [109.8, 6275, 122.3, 6275.5, 6, 88, 45], [145.3, 6275.2, 160, 6275.6, 7, 88, 55],
  [111.3, 6329.6, 120.3, 6330, 4, 90, 40], [177.8, 6333.8, 186.8, 6334.2, 4, 90, 40], [156.5, 6430.6, 166, 6431, 4, 90, 50],
  [543.4, 6028, 547.8, 6052, 9, -10, 45],
];

export const PLAY = [
  ['tower', 254, 6122, 0.3, 0.5, 2], ['swings', 268, 6121, 1.5, 0.4, 3], ['pyramid', 254, 6181, 0.2, 0.5, 1],
  ['tower', 315, 6227, 0.9, 0.6, 1], ['rocker', 311, 6249, 0.4, 0.4, 2],
  ['sandpit', 335, 6136, 0.2, 0.4, 3], ['tower', 338, 6143, 1.2, 0.5, 0], ['swings', 325, 6173, 0.6, 0.5, 2],
  ['swings', 189, 5921, 0.1, 0.5, 3], ['rocker', 195, 5920.5, 0.8, 0.6, 2], ['sandpit', 158.5, 6356, 0, 0.5, 3], ['tower', 160.5, 6372, 0.4, 0.4, 1],
  ['sandpit', 323.8, 6076.2, 0.2, 0.5, 3], ['swings', 441, 6084, 1.2, 0.5, 2],
];
