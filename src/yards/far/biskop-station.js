// What stands at the petrol station at (-4461, 148) in Biskopsgården (T66), read off the city's aerial photo of 2025 (CC0): flagpoles, a tall sign and a pillar with prices by the street, low boards. The pumps under the roof cannot be
// seen: two rows of two are a guess, and so is every height. No name and no brand. The ground: ../biskopsgarden-station.js. Format: ../far.js
const WHITE = '#e6e7e4', YELLOW = '#d9a83a', GREY = '#8f9498', POLE = '#dfe1df', DARK = '#3a3d40';
const TURN = 33; // degrees: how the roof lies
const pump = (x, z) => [[x, z, 3.2, 1.2, 0.18, TURN, '#a9a69d'], [x, z, 1, 0.55, 1.75, TURN, WHITE], [x, z, 1.02, 0.57, 0.5, TURN, DARK, 0.95]];

export const BLOCKS = [
  ...[[-4463.5, 149.4], [-4457.6, 145.6], [-4461.6, 154.4], [-4454.4, 149.8]].flatMap(([x, z]) => pump(x, z)),
  ...[[-4490.6, 150.6], [-4488.8, 145.6], [-4485.8, 142.4], [-4468.6, 176.4], [-4463.6, 175], [-4458.8, 171.8]].map(([x, z]) => [x, z, 0.12, 0.12, 9, 0, POLE]), // flagpoles
  [-4476.8, 122.6, 0.5, 0.5, 6, -55, GREY], [-4476.8, 122.6, 3.6, 0.6, 3, -65, YELLOW, 6], // the tall sign
  [-4482.4, 136.4, 2, 1, 2.6, 40, WHITE], // the pillar
  [-4478.6, 132.2, 3, 0.15, 0.9, 50, WHITE], [-4449.4, 140.6, 3, 0.15, 0.9, -52, WHITE], [-4448, 166.8, 3, 0.15, 0.9, 38, WHITE], // boards
  [-4475.6, 163.6, 2.6, 2, 0.9, -35, GREY], [-4480.6, 158.8, 1.2, 0.8, 1.3, -50, GREY], // air and water
];
