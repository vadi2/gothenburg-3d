// The yacht harbour in Lindholmen's basin: see lib/marina.mjs. No browser or build needed: node tests/lindholmen-yachts.mjs
import { LINDHOLMEN_YACHTS, YACHT_BOOMS, inYachtHarbour } from '../src/landmarks/lindholmen-yachts.js';
import { checkMarina } from './lib/marina.mjs';

process.exit(checkMarina({ model: LINDHOLMEN_YACHTS, table: YACHT_BOOMS, within: inYachtHarbour, names: ['LINDHOLMEN_YACHTS', 'inYachtHarbour'], least: 30, count: 7, quay: true }) ? 1 : 0);
