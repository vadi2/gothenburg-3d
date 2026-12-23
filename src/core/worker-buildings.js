// Web Worker: makes the geometry of all buildings (features/buildings.js), so ~500 ms of it stays off the main thread.
// Straight from the source files: all of three.js would more than double the size of this worker.
import { Color } from 'three/src/math/Color.js';
import { Vector2 } from 'three/src/math/Vector2.js';
import { SRGBColorSpace } from 'three/src/constants.js';
import { ShapeUtils } from 'three/src/extras/ShapeUtils.js';
import { extruder } from '../features/buildings.js';
import { heightField } from './height-field.js';

self.onmessage = ({ data: { buildings, grid, runs } }) => {
  const made = extruder.build({ THREE: { Color, SRGBColorSpace, ShapeUtils, Vector2 }, heightAt: grid ? heightField(grid).heightAt : () => 0 }, buildings, runs);
  const { tiles, stacks, doorsteps, canopies } = made;
  self.postMessage(made, [...tiles.flatMap(Object.values), stacks, doorsteps, canopies].map((a) => a.buffer));
};
