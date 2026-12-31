import { readFileSync } from 'node:fs';
const root=process.argv[2]; process.chdir(root); const look=process.argv[3];
const imp=(p)=>import(root+'/'+p); globalThis.location ??= { search: '', href: 'http://localhost/' };
const {settleHeights}=await imp('src/buildings/classify.js'),{terrainField}=await imp('src/core/terrain-mesh.js'),{inflate}=await imp('src/core/unpack.js'),{readLayer}=await imp('tests/lib/sense.mjs');
const THREE=await imp('node_modules/three/build/three.module.js'),{extruder}=await imp('src/buildings/extrude.js');
const packed=(n)=>{const b=readFileSync(`public/data/${n}`);return inflate(b.buffer.slice(b.byteOffset,b.byteOffset+b.length));};
const {heightAt}=terrainField(JSON.parse(readFileSync('public/data/terrain.json')),await packed('terrain.bin'),await packed('terrain-fine.bin'));
const {buildings}=readLayer('buildings'); settleHeights({stats:{}},buildings);
const b=buildings.filter(b=>b.look&&b.look.startsWith?.(look)); for(const x of b)console.log(JSON.stringify(x));
const res=extruder.build({THREE,heightAt,stats:{}},b,new Map(),[]);
let nan=0,n=0,lo=1e9,hi=-1e9; for(const T of res.tiles){for(let i=0;i<T.index.length;i++){n++;for(const k of [0,1,2]){const v=T.position[3*T.index[i]+k]; if(!Number.isFinite(v))nan++; else if(k==1){lo=Math.min(lo,v);hi=Math.max(hi,v)}}}}
console.log({nan,tris:n/3,lo,hi},JSON.stringify(res.stats));
