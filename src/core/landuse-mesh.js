// Vertex arrays for the parks, lawns, pitches and plazas. Runs in worker-landuse.js, or on the
// main thread if that is not possible.
import { Color } from 'three';
import { flatToXZArray, triangulateRings, flatNormals, squareBlue } from './geo.js';
import { squareRed } from './street-stone.js';
import { inGarden } from './garden.js';

export const COLORS = {
  grass: '#7f9a5c', park: '#76935a', garden: '#7c9860', recreation_ground: '#7c9860', village_green: '#7f9a5c',
  meadow: '#8aa264', cemetery: '#71895a', allotments: '#86995f', playground: '#a39a72', pitch: '#6e8f55',
  golf_course: '#7fa35e', fairway: '#86ab63', green: '#8db968', tee: '#8db968', flowerbed: '#54452f',
  plaza: '#b3aa98', pedestrian: '#b3aa98', bunker: '#d8cba0',
  gravel: '#e8c9ac', // yards; street-surfaces.js and roads.js know them by a red over 0.75; over 0.88 is GARDEN_RED
};

/** Red of the gravel in Trädgårdsföreningen, which is pink-grey: crushedYard() in street-surfaces.js. */
const GARDEN_RED = 0.95;

/** landuse layer items -> { position, color, normal } Float32Arrays, three vertices per triangle. */
export function landuseMesh(landuse) {
  const pos = [], col = [];
  const c = new Color();
  const bed = (l) => l.c === 'flowerbed'; // last, or the lawn or the park round them lies on top
  for (const l of [...landuse.filter((l) => !bed(l)), ...landuse.filter(bed)]) {
    const hex = COLORS[l.c];
    if (!hex) continue;
    c.set(hex);
    const before = pos.length, square = l.c === 'plaza' || l.c === 'pedestrian';
    if (square) { const ring = flatToXZArray(l.r[0]); c.b = squareBlue(ring); c.r = squareRed(ring, c.r); }
    if (l.c === 'gravel' && inGarden(l.r[0][0] / 10, -l.r[0][1] / 10)) c.r = GARDEN_RED;
    triangulateRings(l.r, square || l.c === 'gravel' ? 0.035 : 0.025, pos);
    for (let i = before; i < pos.length; i += 3) col.push(c.r, c.g, c.b);
  }
  const position = new Float32Array(pos);
  return { position, color: new Float32Array(col), normal: flatNormals(position) };
}
