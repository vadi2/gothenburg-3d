// Vertex arrays for the parks, lawns, pitches and plazas. Runs in worker-landuse.js, or on the
// main thread if that is not possible.
import { Color } from 'three';
import { flatToXZArray, triangulateRings, flatNormals, squareBlue } from './geo.js';
import { squareRed } from './street-stone.js';
import { pinkGravel } from './garden.js';

export const COLORS = {
  grass: '#7f9a5c', park: '#76935a', garden: '#7c9860', recreation_ground: '#7c9860', village_green: '#7f9a5c',
  meadow: '#8aa264', cemetery: '#71895a', allotments: '#86995f', playground: '#a39a72', pitch: '#6e8f55',
  golf_course: '#7fa35e', fairway: '#86ab63', green: '#8db968', tee: '#8db968', flowerbed: '#54452f',
  plaza: '#b3aa98', pedestrian: '#b3aa98', bunker: '#d8cba0', sand: '#b5a27c',
  gravel: '#e8c9ac', // yards; street-surfaces.js and roads.js know them by a red over 0.75; 0.95 is GARDEN_RED; blue 0.2 is grey gravel, pipeline/gravel_tone.py
  bare: '#f5c9ac', // crushed stone of building sites and cleared land, pipeline/building_sites.py: red 0.91, blue over 0.3 where it is reddish, 0.1 between railway tracks (pipeline/rail_yards.py)
  court: '#f8c9ac', // the ground of courtyards, pipeline/inner_yards.py: red 0.88 for gravel, 1 for setts, 0.86 for asphalt (pipeline/shaded_yards.py), blue for how these run
};

/** A meadow with "yard": 12 is dry and unmown (pipeline/old_river_banks.py): just green enough (0.021 more green than red) that terrain.js gives it the ground of a lawn, half mixed with this straw. */
export const UNMOWN = 12;
const STRAW = '#8e9373';

/** Red of pink-grey gravel, as in Trädgårdsföreningen: crushedYard() in street-surfaces.js. */
const GARDEN_RED = 0.95;

/** landuse layer items -> { position, color, normal } Float32Arrays, three vertices per triangle. */
export function landuseMesh(landuse) {
  const pos = [], col = [];
  const c = new Color();
  // Beds last, or the lawn or the park round them lies on top.
  for (const l of [...landuse].sort((a, b) => (a.c === 'flowerbed') - (b.c === 'flowerbed'))) {
    const hex = COLORS[l.c];
    if (!hex) continue;
    c.set(l.c === 'meadow' && l.yard === UNMOWN ? STRAW : hex);
    const before = pos.length, court = l.c === 'court', laid = court || l.c === 'plaza' || l.c === 'pedestrian';
    if (laid) {
      const ring = flatToXZArray(l.r[0]);
      c.b = squareBlue(ring);
      c.r = !court ? squareRed(ring, c.r) : l.yard === 2 ? 1 : l.yard === 10 ? 0.86 : 0.88;
    }
    if (l.c === 'bare') c.b = l.yard === 24 ? 0.1 : l.yard === 5 ? 0.2 : 0.41;
    if (l.c === 'gravel' && l.yard === 9) c.b = 0.2;
    if (l.c === 'gravel' && pinkGravel(l.r[0][0] / 10, -l.r[0][1] / 10)) c.r = GARDEN_RED;
    triangulateRings(l.r, laid || l.c === 'gravel' || l.c === 'bare' ? 0.035 : 0.025, pos);
    for (let i = before; i < pos.length; i += 3) col.push(c.r, c.g, c.b);
  }
  const position = new Float32Array(pos);
  return { position, color: new Float32Array(col), normal: flatNormals(position) };
}
