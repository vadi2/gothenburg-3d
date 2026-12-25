import { openSky } from './open-sky.js';

self.onmessage = ({ data: { grid, houses, ground } }) => {
  const map = openSky(grid, houses, ground);
  self.postMessage(map, [map.buffer]);
};
