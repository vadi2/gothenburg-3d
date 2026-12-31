// The old sailing boats at Klippan: see lib/marina.mjs. No browser or build needed: node tests/klippan-marina.mjs
import { KLIPPAN_MARINA, inOldBoats } from '../src/landmarks/klippan-marina.js';
import { checkMarina } from './lib/marina.mjs';

process.exit(checkMarina({ model: KLIPPAN_MARINA, table: [], within: inOldBoats, names: ['KLIPPAN_MARINA', 'inOldBoats'], least: 25, count: 2 }) ? 1 : 0);
