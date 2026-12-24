// Places with floors of their own instead of the map's footways as bridges: the harbour pool and the ship museum's decks.
import * as pool from './harbour-pool.js';
import { inMuseum, museumFloor } from './museum-decks.js';

export { poolStreet } from './harbour-pool.js';
export const inPool = (x, z) => pool.inPool(x, z) || inMuseum(x, z);
export const floorAt = (x, z, y) => pool.floorAt(x, z, y) ?? museumFloor(x, z);
export const shutAt = (x, z, y) => pool.inPool(x, z) && pool.shutAt(x, z, y);
