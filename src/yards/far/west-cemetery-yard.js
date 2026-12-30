// The work yard of Västra kyrkogården, x -2700 to -2645, z 2570 to 2645 (T46): long heaps of soil side by side, rubble, two round heaps and one in a bay between walls.
// Where they lie is off the city's aerial photo of 2021 (CC0), to about a metre; how high they are is a guess.
const SOIL = ['#6a5846', '#5d4d3d', '#77654f'], RUBBLE = ['#a8a196', '#8d8375', '#bbb5aa'], WALL = '#a3a19b';

export const HEAPS = [
  [-2657.5, 2609.5, 11.4, 2.9, 1.6, -7, SOIL], [-2656.8, 2618.6, 11.6, 2.9, 1.6, -7, SOIL], [-2657.6, 2629.3, 11.2, 3.7, 1.9, -6, SOIL], [-2658, 2641.2, 11, 4, 2, -5, SOIL],
  [-2648.4, 2598.4, 6.4, 3.3, 1.3, -4, RUBBLE], [-2652.5, 2582.5, 5.5, 3.4, 1.1, -40, RUBBLE],
  [-2665.9, 2598.3, 2.5, 2.4, 1.3, 0, SOIL], [-2665.2, 2588.2, 2.5, 2.4, 1.3, 0, '#8f8d87'], [-2685.4, 2577, 2.6, 4.6, 1.5, 5, '#6b4433'],
];
export const BLOCKS = [[-2688.9, 2577.4, 0.4, 11, 1.8, 5, WALL], [-2681.8, 2577.4, 0.4, 11, 1.8, 5, WALL]];
