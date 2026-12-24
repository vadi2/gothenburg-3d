// Öster om Heden, 1989 to 1991, by Bo Cederlöf: yellow-grey brick, the top floors and all roofs in light grey sheet. Its parts and their heights are in
// pipeline/blocks/oster_om_heden.py. Which parts have balconies, and how large the windows are, is a guess: no photo of the fronts was at hand.
import { LAMELLA } from '../styles.js';

const SHEET = '#cfd3d2', DECK = ['#dcdfdd', '#d3d7d6'], BRICK = { style: LAMELLA, walls: ['#aca593'], brick: 1, roof: 'flat', cap: SHEET, board: 0.3, deck: DECK, rail: '#c9cdcc' };

export const LOOKS = {
  hedenHigh: { ...BRICK, set: [2.8, 0.02, SHEET] }, // hardly set back: every part would leave a slot to the next one,
  hedenBody: BRICK,
  hedenLow: { ...BRICK, plain: 1 }, // bays, strips along the pavement, steps towards Sten Sturegatan
};

const size = (r) => Math.abs(r.reduce((s, v, i) => s + (i % 2 ? 0 : v * r[(i + 3) % r.length] - r[(i + 2) % r.length] * r[i + 1]), 0)) / 200; // m²

/** Every part of the block goes by its name. Returns how many were found. */
export function settle(buildings) {
  let found = 0;
  for (const b of buildings) if (b.n === 'Öster om Heden') {
    b.look = size(b.r[0]) < 60 || b.h < 125 ? 'hedenLow' : b.h > 185 ? 'hedenHigh' : 'hedenBody';
    b.rs = 'flat'; found++;
  }
  return found;
}
