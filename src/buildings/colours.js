// What houses and roofs are painted, and the few set by hand after a photo.
import { LANDSHOVDING, STONE, LAMELLA, WOOD, MODERN, INDUSTRY, CHURCH, PLAIN } from './styles.js';

export const PALETTE = {
  [LANDSHOVDING]: ['#e6e2d6', '#d6d5cc', '#e4d8b8', '#dac591', '#c8ccbe', '#bcc2c0', '#dfd3bf', '#e9e6de', '#cdb99c', '#9c5b4c'],
  [STONE]: ['#e6e2d7', '#dbd8ce', '#cdcfcb', '#e6dcc4', '#d6cab0', '#c6bca7', '#dbc391', '#d0ab92', '#c1c5b6', '#e2dccd'],
  [LAMELLA]: ['#e2d8bd', '#d9c79c', '#d0cbbf', '#c9bba4', '#dedad0', '#e6e4dd', '#c8cbc7'],
  [WOOD]: ['#8a4437', '#7f3f34', '#e8e4da', '#dcc68f', '#e8dcbd', '#b2babb', '#bfc5b3', '#ece9e1', '#d8d8d2'],
  [MODERN]: ['#b8bdbf', '#d3d0c8', '#9aa1a5', '#bfae98', '#8e6b5c', '#dcd9d2'],
  [INDUSTRY]: ['#a3a7a6', '#b9b3a4', '#8c989c', '#9c6a55', '#c4c0b4'],
  [CHURCH]: ['#d9cdb2', '#9a5642', '#cbbfa6'],
  [PLAIN]: ['#8f3a2d', '#8d8375', '#a49a88', '#6f7468', '#b5ab97'],
};
export const BRICK = ['#9c6a57', '#8c5b4b', '#ab7a60', '#b59c74', '#bea986', '#a98f6c']; // red and Gothenburg-yellow brick
// What the photos in docs/reference show: Haga's wooden houses are white to pale grey, Avenyn is white and cream.
export const HAGA_WALLS = ['#e9e7df', '#dcdad2', '#cfd0cb', '#c3c8bd', '#e5dfce', '#e6e4dc', '#d6ccb6'];
export const HAGA_NYGATA = [-812, -920, -340, -995];
export const AVENYN = [191, -385, 751, -1093], AVENYN_WIDTH = 110; // its middle line, metres east/north
export const AVENYN_WALLS = ['#dad8d0', '#d1cdbf', '#c3c7c8', '#d9d1bb', '#cdc2a9', '#cfcfc9', '#cdb78e'];
// Houses set by hand after a photo: a point inside, then what stands there.
export const SEEN = [
  { at: [405, -563], style: 2, wall: '#c9cccc', roof: '#8d9496' },   // Parkgatan's east corner: grey-white palace, pale sheet roof
  { at: [333, -621], style: 2, wall: '#dbd4c2', roof: '#6a3a38' },   // its west corner: cream, wine-red mansard
  { at: [450, -600], style: 3, wall: '#d6d7d3', roof: '#8fa38c' },
  { at: [460, -642], style: 3, wall: '#d2d4d1' },
  { at: [353, -663], style: 2, wall: '#d9ceb3', roof: '#a1553f' },
];
export const BALCONY = ['#d8d4c8', '#c9b98e', '#8fa3a0', '#b7a48c', '#7f8f9c', '#a8553f'];
export const TILE_ROOF = ['#97523c', '#84452f', '#7c4534', '#6b3828', '#5a352c', '#403c3a'];
export const METAL_ROOF = ['#4a4d50', '#45443f', '#8b9294', '#7a463c', '#8b9e86', '#824e44', '#a0a7a8'];
export const SOFFIT = '#d9d4c6', STEP = { r: 0.3, g: 0.29, b: 0.27 }; // granite, linear
export const FELT = ['#5e6266', '#575a5c', '#6d6c68', '#7c7d7a', '#8f918e', '#666f6c']; // old felt, gravel, pale membrane
export const PLANT = ['#a9adad', '#8f9596', '#bcbab2', '#7d8486'];
export const GLASS = '#9fb4ba';
export const SEAT = ['#667f94', '#7c8894', '#8f6054'];
export const SHED_WALLS = ['#7f3f34', '#8a4437', '#8d8375', '#6f7468', '#d9d5c8'];
// Small unclassified buildings with no house nearby (b.hut): substations, bin sheds, bike sheds, technical huts and kiosks.
export const HUT_WALLS = ['#565b56', '#6d716c', '#8b8a83', '#5c574f', '#6b5747', '#a7a59c', '#55625b', '#7a6a58']; // sheet metal, concrete, stained boards
