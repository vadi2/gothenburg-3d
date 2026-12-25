// Which car has which name.
import { CARS } from '../features/cars/specs.js';
import { EVERYDAY } from './everyday.js';

export const specOf = (name) => EVERYDAY[name] ?? CARS[name];
