// The marina at Lilla Bommen, its yachts and five floating houses (loose: these stand still without ropes): see lib/marina.mjs. No browser or build needed: node tests/bommen-marina.mjs
import { BOMMEN_MARINA, BOOMS, inMarina } from '../src/landmarks/bommen-marina.js';
import { passengerOutlines } from '../src/landmarks/passenger-boats.js';
import { checkMarina } from './lib/marina.mjs';

process.exit(checkMarina({ model: BOMMEN_MARINA, table: BOOMS, within: inMarina, names: ['BOMMEN_MARINA', 'inMarina'], least: 40, count: 16, others: passengerOutlines(), loose: 5 }) ? 1 : 0);
