// Web Worker: makes the geometry of all buildings (buildings/extrude.js), so ~500 ms of it stays off the main thread.
// Straight from the source files: all of three.js would more than double the size of this worker.
import { Color } from 'three/src/math/Color.js';
import { Vector2 } from 'three/src/math/Vector2.js';
import { SRGBColorSpace } from 'three/src/constants.js';
import { ShapeUtils } from 'three/src/extras/ShapeUtils.js';
import { extruder } from '../buildings/extrude.js';
import { heightField } from './height-field.js';

self.onmessage = ({ data: { buildings, grid, runs, landmarks } }) => {
  const made = extruder.build({ THREE: { Color, SRGBColorSpace, ShapeUtils, Vector2 }, heightAt: grid ? heightField(grid).heightAt : () => 0 }, buildings, runs, landmarks);
  const { tiles, stacks, glazed, doorsteps, canopies, entrances, walls } = made;
  self.postMessage(made, [...tiles.flatMap(Object.values), stacks, glazed, doorsteps, canopies, entrances, walls].map((a) => a.buffer));
};
