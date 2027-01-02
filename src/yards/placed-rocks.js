// Humps of bare rock that are seen on the city's aerial photo of 2025 (CC0), by hand (T59): the others are invented, see rocks.js. How high each is, and which of the shapes, is a guess.
import { CUT_ROCKS } from './sandarna-yards.js';

// x east, z south, half its length in m, turn in rad, shape (SORTS in rock-models.js)
export const PLACED = [
  ...CUT_ROCKS,
  // the garden of Nilssonsberg (T42)
  [-393.2, 1351.6, 2.6, 1.9, 0], [-392, 1355, 2.4, 1.2, 1], [-398.4, 1361.8, 2.4, 0.1, 1], [-395, 1362.8, 2.2, 0.4, 0],
  // ledges on the knoll in the court at (-4275, -1630) in Norra Biskopsgården; its slabs are in pipeline/bare_rock.py
  [-4264.1, -1642.3, 5.6, 1.11, 2], [-4275.6, -1643, 4.2, 0.7, 2], [-4255.5, -1638.6, 3.6, 0.99, 0], [-4268.4, -1629.6, 3.6, 0.53, 1], [-4277.3, -1615.9, 4.6, 0.83, 2], [-4265.6, -1616.9, 3.8, 0.6, 1],
  [-4270.9, -1605, 4, 0.56, 0], [-4272.7, -1599.5, 3.6, 0.55, 2], [-4292.9, -1641.6, 3, 0.6, 0], [-4254.1, -1618.2, 2.9, 1.06, 1], [-4257.7, -1616.8, 1.9, 0.67, 0],
  // and on the wooded one in the court at (-4285, -2240)
  [-4287, -2262.6, 4.2, 0.89, 0], [-4294, -2247, 4, 0.59, 1], [-4287, -2251.2, 4.2, 0.66, 1], [-4275, -2256.4, 3, 0.63, 1], [-4295, -2218, 3.8, 0.66, 2], [-4269, -2207, 2.8, 0.92, 1],
];
