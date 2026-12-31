import { buildings, roads, ctx, THREE, extruder, findPassages, imp, ROOT } from './city.mjs';
import { readFileSync } from 'node:fs';
const { terrainField } = await imp('src/core/terrain-mesh.js'), { inflate } = await imp('src/core/unpack.js');
const D='/tmp/claude-0/s/266149841203/scratchpad/w53/public/data/';
const packed=(n)=>{const b=readFileSync(D+n);return inflate(b.buffer.slice(b.byteOffset,b.byteOffset+b.length));};
export const { heightAt } = terrainField(JSON.parse(readFileSync(D+'terrain.json')), await packed('terrain.bin'), await packed('terrain-fine.bin'));
export const pass = findPassages(buildings, roads).byBuilding;
const runs=new Map(); buildings.forEach((b,i)=>{const e=pass.get(b); if(e?.runs.length)runs.set(i,e.runs);});
// record quads
globalThis.QUADS=[];
globalThis.SPY=(t)=>{ const me=globalThis.NOW; me.v??=[]; return new Proxy(t,{get(o,p){ if(p==='vert')return (x,y,z,...r)=>{me.v.push([x,y,z,me.col,me.nrm]);return o.vert(x,y,z,...r);}; if(p==='setColor')return(c)=>{me.col=c.getHexString?.();return o.setColor(c);}; if(p==='setNormal')return(...n)=>{me.nrm=n;return o.setNormal(...n);}; const v=o[p]; return typeof v==='function'?v.bind(o):v;}});};
export const made=extruder.build({THREE,heightAt,stats:{}},buildings,runs,[]);
export const lookOf=new Map(); const {LOOKS}=await import('./city.mjs'); for(const [k,l] of Object.entries(LOOKS)) if(l.art) lookOf.set(l.art,k);
export { buildings };
