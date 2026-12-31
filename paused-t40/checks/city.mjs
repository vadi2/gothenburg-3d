// loads a city with wallArt instrumented. usage: import {city} ; root in process.env.ROOT
import { registerHooks } from 'node:module';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
export const ROOT = process.env.ROOT ?? '/tmp/claude-0/s/266149841203/scratchpad/w53';
globalThis.location ??= { search: '', href: 'http://localhost/' };
globalThis.CALLS = []; globalThis.WALLS = [];
registerHooks({ load(url, c, next) {
  const r = next(url, c);
  if (url.endsWith('/districts/wall-art.js')) {
    let s = String(r.source);
    const a = 'export function wallArt(t, list, w) {';
    if (!s.includes(a)) throw 1;
    s = s.replace(a, a + ' globalThis.WALLS.push({ list, w });');
    const k = 'KINDS[a.kind](tools(t, one),';
    if (!s.includes(k)) throw 2;
    s = s.replace(k, 'globalThis.CALLS.push({ a, w, one, list, n0: t.nv }); globalThis.NOW = globalThis.CALLS.at(-1); KINDS[a.kind](tools(globalThis.SPY ? globalThis.SPY(t) : t, one),');
    return { ...r, source: s };
  }
  return r;
} });
const imp = (p) => import(pathToFileURL(ROOT + '/' + p).href);
const THREE = await imp('node_modules/three/build/three.module.js');
const { settleHeights } = await imp('src/buildings/classify.js');
const { colourRoofs } = await imp('src/buildings/roof-colours.js');
const { extruder } = await imp('src/buildings/extrude.js');
const { LOOKS } = await imp('src/buildings/suburbs.js');
const { findPassages } = await imp('src/core/passage-search.js');
const J = (f) => JSON.parse(readFileSync(`${ROOT}/public/data/${f}.json`, 'utf8'));
export { THREE, extruder, LOOKS, findPassages, imp, J };
export const raw = J('buildings').buildings;
export const buildings = structuredClone(raw);
colourRoofs(buildings, J('roofs'));
export const ctx = { stats: {} };
settleHeights(ctx, buildings);
export const roads = J('roads').segments;
