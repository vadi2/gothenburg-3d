// Vertex arrays for the parks, lawns, pitches and plazas. Runs in worker-landuse.js, or on the
// main thread if that is not possible.
import { Color } from 'three';
import { flatToXZArray, triangulateRings, flatNormals, squareBlue, hash01 } from './geo.js';
import { squareRed } from './street-stone.js';

export const COLORS = {
  grass: '#7f9a5c', park: '#76935a', garden: '#7c9860', recreation_ground: '#7c9860', village_green: '#7f9a5c',
  meadow: '#8aa264', cemetery: '#71895a', allotments: '#86995f', playground: '#a39a72', pitch: '#6e8f55',
  golf_course: '#7fa35e', fairway: '#86ab63', green: '#8db968', tee: '#8db968', flowerbed: '#8e7f5a',
  plaza: '#b3aa98', pedestrian: '#b3aa98', bunker: '#d8cba0',
  gravel: '#e8c9ac', // yards; street-surfaces.js and roads.js know them by a red over 0.75
  court: '#f8c9ac', // the ground of courtyards, pipeline/inner_yards.py: red 0.92 for gravel, 1 for setts, blue for how these run
};

/** landuse layer items -> { position, color, normal } Float32Arrays, three vertices per triangle. */
export function landuseMesh(landuse) {
  const pos = [], col = [];
  const c = new Color();
  for (const l of landuse) {
    const hex = COLORS[l.c];
    if (!hex) continue;
    c.set(hex);
    const before = pos.length, square = l.c === 'plaza' || l.c === 'pedestrian';
    if (square) { const ring = flatToXZArray(l.r[0]); c.b = squareBlue(ring); c.r = squareRed(ring, c.r); }
    if (l.c === 'court') { const ring = flatToXZArray(l.r[0]); c.b = squareBlue(ring); c.r = hash01(`${l.r[0][0]} ${l.r[0][1]}`) < 0.35 ? 1 : 0.92; }
    triangulateRings(l.r, square || l.c === 'gravel' || l.c === 'court' ? 0.035 : 0.025, pos);
    for (let i = before; i < pos.length; i += 3) col.push(c.r, c.g, c.b);
  }
  const position = new Float32Array(pos);
  return { position, color: new Float32Array(col), normal: flatNormals(position) };
}
