// The play yards of the preschool at (-4331, -1077) in Biskopsgården beyond the edge of the map: pale sand between its two houses round an oval of blue rubber, and a smaller yard west of them.
// Traced on the city's aerial photo of 2025 (CC0), x east and z south in metres (T62). What one plays on stands where the photo shows something of that size; which kind it is, is a guess.
const SAND = '#a89d8a', RUBBER = '#3f86b4';
const OVAL = [[-4332.9, -1084.6], [-4330.2, -1084.2], [-4328.4, -1081.5], [-4328, -1077.5], [-4329.6, -1070.8], [-4333.3, -1065], [-4336.7, -1063.9], [-4340, -1065.8], [-4342, -1070], [-4341.3, -1074.2], [-4339.6, -1080], [-4336.4, -1083.4]];
export const COURTS = [
  [SAND, [[-4350.3, -1087.2], [-4330.2, -1092.6], [-4332.6, -1102.5], [-4328, -1106], [-4321.8, -1105], [-4310.5, -1057], [-4319.3, -1053.5], [-4322, -1061.8], [-4342.6, -1056.7]], OVAL],
  [SAND, [[-4366.9, -1077.5], [-4361.8, -1078.8], [-4355.4, -1053.8], [-4363.1, -1050.5]]],
  [RUBBER, OVAL],
];
export const PLAY = [
  ['tower', -4334.8, -1081, 0.5, 0.3, 1], ['nest', -4331.4, -1074.4, 0.4, 0.5, 2], ['tower', -4337, -1070.4, 2.2, 0.6, 0], ['swings', -4327.6, -1065.4, 0.3, 0.5, 1], ['rocker', -4324.6, -1086, 0.8, 0.5, 3], ['bar', -4345.4, -1080, 1.3, 0.4, 0],
  ['swings', -4360.4, -1056.6, 1.3, 0.5, 2], ['rocker', -4362.6, -1071.6, 0.2, 0.5, 1],
];
