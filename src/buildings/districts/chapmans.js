// Chapmans torg in Majorna, 1961 to 1964 (Lund and Valentin), from the city museum's Moderna Göteborg (page 276, with a photo): two slabs and
// three point houses of eight floors, joined by low rows of shops, and a church of two floors on the square. Warm red brick, copper on the
// roofs with a green edge, white balconies in stacks. The outlines are cut in pipeline/split_blocks.py, along the roofs of the city's base map.
// Not known: how the balconies of the point houses look, and which walls of the church have windows.
import { LAMELLA } from '../styles.js';
import { settleHouses } from './settle.js';

const COPPER = ['#8fa99c', '#88a296'];
const brick = { style: LAMELLA, walls: ['#8c685c'], brick: 1, roof: 'flat', cap: '#aec3bf', deck: COPPER };
export const LOOKS = {
  chapmanSlab: { ...brick, hall: 8, board: 0.8, balcony: { cols: ['#e6e6e1'], min: 9, every: 3, from: 1 } },
  chapmanPoint: { ...brick, hall: 8, board: 0.8, balcony: { cols: ['#e6e6e1'], min: 9, every: 4, from: 1 } },
  chapmanChurch: { ...brick, plain: 1, board: 0.6 },
  chapmanShops: { ...brick, plain: 1, hall: 1, board: 0.6 },
};

// Middle of each house on the map (x east, z south, metres). Their heights are measured.
const HOUSES = [
  [-2780, 1526, 'chapmanSlab'], [-2827, 1573, 'chapmanSlab'],
  [-2880, 1566, 'chapmanPoint'], [-2831, 1492, 'chapmanPoint'], [-2851, 1523, 'chapmanPoint'],
  [-2869, 1558, 'chapmanShops'], [-2838, 1514, 'chapmanShops'], [-2864, 1593, 'chapmanShops'],
  [-2822, 1542, 'chapmanChurch'],
];

export function settle(buildings) {
  const found = settleHouses(buildings, HOUSES, LOOKS);
  for (const b of buildings) if (b.look === 'chapmanChurch') b.c = 'church'; // it was one outline with the flats: no shops in it
  return found;
}
