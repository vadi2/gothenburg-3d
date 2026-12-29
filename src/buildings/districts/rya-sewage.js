// The sewage works of Rya beyond the western edge, x -4745 to -4225, z 985 to 1270: halls, offices, workshops. Outlines and heights are surveyed, roofs read off the city's aerial photo of 2025; the walls are a guess,
// docs/reference/rya.md. The open basins, digesters and tanks: src/features/rya-sewage.js.
import { INDUSTRY, LAMELLA } from '../styles.js';
import { all, houseAt, nameLooks, settleHouses } from './settle.js';

const hall = (wall, felt, more) => ({ style: INDUSTRY, walls: [wall], roof: 'flat', felt, cap: '#c3c8c9', noPlant: 1, ...more });
const blind = (wall, felt, more) => hall(wall, felt, { blind: 1, gable: wall, ...more });
const PALE = '#d3d5cf', GREY = '#9aa3a6', SAND = '#b3a797';

/** x east and z south of the middle in metres, and the look. */
const { LOOKS, named } = nameLooks('ryas', [
  // The long pale hall on the western side; the pump houses among the basins
  [-4720.1, 1064, blind(PALE, '#d8dedc')], [-4587.9, 1076.4, blind(GREY, '#d1d0ba')], [-4421.6, 1053.5, blind(PALE, '#d5dad4')], ...all(blind('#a8a59c', '#808481'), [[-4412.6, 1026.5], [-4407.4, 1088]]),
  // In the middle: the works' own house with its tall western part, offices under a green roof, the high bridge of sheet over the street to the halls
  [-4537.2, 1117.9, hall(PALE, '#919aa2')], [-4503, 1120.7, hall(SAND, '#b2b6b6')], [-4554.2, 1116.6, { style: LAMELLA, walls: [SAND], roof: 'flat', felt: '#66693f', cap: '#c3c8c9', plain: 1, stack: 0 }], [-4510.2, 1153.1, blind('#97a7af', '#97a7af')],
  // The large halls south of the street
  [-4600.9, 1164.3, hall(GREY, '#8898a4')], [-4593.9, 1190.8, blind(PALE, '#e0e5e3')], [-4542.4, 1183.7, hall(GREY, '#8c9ca7')], [-4499, 1178.5, blind(GREY, '#9eacb3')], [-4519.3, 1196.4, blind('#7f8b93', '#1f3a50')], [-4539.9, 1214.8, blind(GREY, '#5f7280')],
  // The workshops in the east, where the hot water pipes end: a long hall, its lean-tos, a barrack, plant for cooling
  [-4272.1, 1052.3, hall(GREY, '#5d656c')], [-4283, 1042.4, blind(GREY, '#5d656c')], [-4304.6, 1086.3, blind(GREY, '#5d656c')], [-4318.8, 1052.6, hall(PALE, '#565d62')], [-4305.7, 1103.2, hall(GREY, '#5b6771')], [-4315.4, 1109.4, blind(PALE, '#cfcfc6')],
  ...all(blind('#a9aeb0', '#8b9092'), [[-4317.7, 1093.2], [-4321.8, 1090.1]]),
  // By the eastern basins, and up on the hill
  [-4402, 1126.4, hall(PALE, '#697a85')], [-4444.3, 1193.3, blind(GREY, '#606d75')], ...all(blind(PALE, '#d4d9d5'), [[-4348.2, 1114.2], [-4337.7, 1122.7]]), [-4337.2, 1073.8, hall(PALE, '#ccd0cf')],
]);
export { LOOKS };

export function settle(buildings) {
  for (const b of buildings) { // settleHouses leaves out what stands over a street
    const line = b.mh && !b.look && houseAt(named, b.r[0]);
    if (line) { b.look = line[2]; b.rs = 'flat'; b.rc = LOOKS[b.look].felt; }
  }
  return settleHouses(buildings, named, LOOKS);
}
