// Footbridges of the map that run inside a house, above its ground floor: nobody rides there, so they get no deck, no gateway below them and no people.
import { isLisebergBridge } from '../landmarks/liseberg-bridge-plan.js';

// Danmarksterminalen: the way of the ferry's passengers, one floor up, from Stenabron to the bridges west and east of the house. x0, z0, x1, z1.
const UPSTAIRS = [[-1300, 630, -1205, 680]];
export const DOOR = 4.7; // m above the ground: the doors to it, as high as the two bridges there that cross a street close by

const inBox = (p, [x0, z0, x1, z1]) => { for (let i = 0; i < p.length; i += 2) if (p[i] < x0 * 10 || p[i] > x1 * 10 || -p[i + 1] < z0 * 10 || -p[i + 1] > z1 * 10) return false; return true; };
/** Is this street the way through a house that has bridges at its doors? */
export const isUpstairs = (s) => s.t === 'road' && s.c === 'footway' && s.lv > 0 && !s.br && UPSTAIRS.some((box) => inBox(s.p, box));
/** Does this street run inside a house, or a glass tube, above the ground? */
export const isIndoors = (s) => isLisebergBridge(s) || isUpstairs(s);
export const LEVEL = 45; // m along the bridge from there that it keeps that height: cars drive in the yard below
