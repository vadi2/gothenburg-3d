// The works on both sides of the street west of Biskopsgården's works, beyond the edge of the height grid, x -5211 to -5000, z -177 to 235: a hall of seven roofs side by side with a brick front, a hall of 85 m,
// workshops, stores. Outlines are traced on the city's aerial photo of 2025, roofs read off it; heights by their shadows, the walls are a guess, docs/reference/biskopsgarden.md. The houses are in public/data/far-houses.json; the car parks: src/yards/far/works-west.js.
import { INDUSTRY, MODERN } from '../styles.js';
import { all, nameLooks, settleHouses } from './settle.js';

const EAST = [1, 0];
const hall = (wall, felt, more) => ({ style: INDUSTRY, walls: [wall], brick: +(wall === BRICK), roof: 'flat', felt, cap: '#c3c8c9', noPlant: 1, ...more });
const blind = (wall, felt) => hall(wall, felt, { blind: 1, gable: wall, cap: undefined }); // low stores, no edge seen
const gabled = (wall, sheet, pitch, ridge, roof = 'gabled') => ({ style: INDUSTRY, walls: [wall], brick: +(wall === BRICK), roof, pitch, ridge, sheet, noPlant: 1 });
const office = (wall, felt) => hall(wall, felt, { style: MODERN });
const PALE = '#cfd2cd', GREY = '#9aa3a6', WHITE = '#e4e6e3', YELLOW = '#c4a96c', BRICK = '#8a5646';
/** Fields as `solar` in suburbs.js has them. */
const CELLS = [
  [-5143, 103.6, -5112.5, 103.6, 4], [-5155, 109.2, -5127, 109.2, 4], [-5125.5, 109.2, -5116, 109.2, 4], [-5150, 114.2, -5141, 114.2, 2.6], [-5138.5, 114.2, -5128.7, 114.2, 2.6], [-5125, 114.2, -5116.5, 114.2, 2.6],
  [-5155, 120, -5127, 120, 5.6], [-5125, 120, -5112.5, 120, 5.6],
];

/** x east and z south of the middle in metres, and the look. */
const { LOOKS, named } = nameLooks('worksWest', [
  [-5121.8, -173.2, blind(GREY, '#6b7880')],
  [-5096.8, -173.2, blind(GREY, '#4c545a')],
  [-5110.8, -122.8, hall(PALE, '#6a777e')],
  [-5110.5, -156, hall(PALE, '#66727a')],
  [-5093, -135.5, office(PALE, '#6f7d86')],
  [-5093.2, -95.8, office(PALE, '#74828a')],
  [-5091.5, -165.8, blind(PALE, '#626f77')],
  [-5085.5, -117.8, office(PALE, '#5c6870')],
  [-5157.5, -56.4, hall(WHITE, '#dfe3df')],
  [-5128.8, -48.3, hall(GREY, '#76838c')],
  [-5146.5, -38.4, hall(GREY, '#3f464c')],
  [-5108.8, -37.7, hall(PALE, '#7c8992')],
  ...all(gabled(YELLOW, '#686e72', 0.1, EAST), [[-5151.5, -21.1], [-5152, 18.5]]),
  [-5198.2, -8.2, gabled(PALE, '#737f87', 0.1, EAST)], // the builders' hall in their yard
  [-5100.2, -1.7, hall(YELLOW, '#6c7981')],
  [-5115, -5.6, hall(YELLOW, '#66737b')],
  [-5112.8, 14.4, hall(YELLOW, '#65727a')],
  [-5141.1, 49.8, office(WHITE, '#63707a')],
  [-5100.1, 91.2, hall(BRICK, '#6c7a7c')],
  [-5134.8, 113.8, hall(PALE, '#5a656b', { solar: { at: CELLS } })],
  [-5111.8, 139.9, hall(PALE, '#3b434b')],
  [-5088.2, 142.5, hall(PALE, '#434c54')],
  [-5127.5, 189.5, hall(PALE, '#7c8891')],
  [-5032.8, -120, hall(GREY, '#6b7a83')],
  [-5032.8, -102.8, hall(GREY, '#7b8891')],
  [-5023, -78, hall(PALE, '#66747c')],
  [-5032.2, -72.5, blind(PALE, '#d9ddd8')],
  [-5023, -68, hall(PALE, '#d5d9d3')],
  [-5048.8, -60.5, hall(GREY, '#3f474e')],
  [-5048.8, -44.4, hall(GREY, '#e2e5e1')],
  [-5071.2, -52.5, office(GREY, '#5e6b73')],
  ...all(hall(PALE, '#64727a'), [[-5023, -53.8], [-5055, 52], [-5032.5, 71]]),
  [-5023, -39.5, hall(PALE, '#cfd6d0')],
  [-5012.1, -42.8, hall(PALE, '#cfd0c6')],
  [-5071.2, -8.2, blind(GREY, '#6b7981')],
  [-5054.5, -5, office(WHITE, '#5f6f7b')],
  [-5068.2, 9, blind(GREY, '#4a5559')],
  [-5040.5, 5.8, hall(PALE, '#c08074', { cap: undefined })],
  [-5029.8, -2.4, blind(GREY, '#6b757c')],
  [-5065.8, 19, hall(PALE, '#bd776f', { cap: undefined })],
  [-5064.2, 25.5, blind(GREY, '#6a747a')],
  [-5017.5, 51.5, hall(BRICK, '#66747e')],
  ...all(gabled(PALE, '#555b60', 0.12, EAST), [[-5037.3, 89], [-5037.5, 107.2], [-5037.5, 125.2], [-5037.5, 143.3], [-5037.5, 161.6], [-5037.5, 179.6], [-5037.5, 197.5]]),
  [-5033, 212.7, gabled(BRICK, '#50585e', 0.35, EAST, 'hipped')],
  [-5070.2, 212.9, blind(PALE, '#66747c')],
]);
export { LOOKS };

export const settle = (buildings) => settleHouses(buildings, named, LOOKS);
