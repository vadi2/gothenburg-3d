// The parking deck in Biskopsgården at (-4186, -1384) and the asphalt in its inner corner, traced on the city's aerial photo of 2025 (CC0), x east and z south in metres (T62). The deck itself: src/buildings/districts/biskop-deck.js.
import { FLOOR } from '../../buildings/districts/biskop-deck.js';

export const YARDS = [
  [[[-4230.1, -1390.3], [-4177.8, -1397.7], [-4163.4, -1399.7], [-4156.4, -1350], [-4167.9, -1348.3], [-4172.9, -1380.1], [-4233.4, -1370.6], [-4234.2, -1376.2], [-4228.4, -1377.2]]],
];
export const ROWS = [
  [-4225.4, -1387.2, -4188.3, -1392.9, 15, 99, 45], // along the slab
  [-4225.2, -1375.6, -4176.4, -1383.3, 19, 99, 35], // before the wood
  [-4165.8, -1395.4, -4159.9, -1354, 16, 9, 25],
];
export const DECKS = [
  { ring: [[-4149.4, -1418.9], [-4231.9, -1405.9], [-4230.1, -1390], [-4177.8, -1397.4], [-4163.4, -1399.5], [-4156.4, -1350], [-4139, -1352.9]], floor: FLOOR, high: 4.1,
    rows: [
      [-4228, -1403.4, -4152.5, -1415.2, 29, 99, 38], // along the street
      [-4227.8, -1393.2, -4166.5, -1402.2, 24, 99, 60], // along the edge to the asphalt
      [-4147.6, -1390.8, -4142.6, -1357, 13, 9, 45], // along the path in the east
      [-4159.7, -1394.3, -4154.9, -1360, 13, 9, 12],
    ] },
];
export const BLOCKS = [[-4184.3, -1393.7, 4, 2.2, 2.5, 99, '#dedcd0']]; // the hut over the stairs
