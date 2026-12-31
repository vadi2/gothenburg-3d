// usage: node walls.mjs <wt> x z r : walls of buildings near x,z: base, eaves, triangles vertical near
const [,,wt,X,Z,R]=process.argv;const x=+X,z=+Z,rad=+R;process.chdir('/tmp/claude-0/s/227322907702/scratchpad/'+wt);
const p='/tmp/claude-0/s/227322907702/scratchpad/'+wt+'/';globalThis.location={search:'',href:'http://localhost/'};
const {readLayer}=await import(p+'tests/lib/sense.mjs'),{settleHeights}=await import(p+'src/buildings/classify.js'),{extruder}=await import(p+'src/buildings/extrude.js'),{terrainField}=await import(p+'src/core/terrain-mesh.js'),{inflate}=await import(p+'src/core/unpack.js');
const {readFileSync}=await import('node:fs');const THREE=await import(p+'node_modules/three/build/three.module.js');
const pk=n=>{const b=readFileSync('public/data/'+n);return inflate(b.buffer.slice(b.byteOffset,b.byteOffset+b.length))};
const land=terrainField(JSON.parse(readFileSync('public/data/terrain.json')),await pk('terrain.bin'),await pk('terrain-fine.bin'));
const {buildings}=readLayer('buildings');settleHeights({stats:{}},buildings);
const {inside}=await import(p+'src/buildings/shapes.js');
const near=buildings.filter(b=>{for(let i=0;i<b.r[0].length;i+=2)if(Math.hypot(b.r[0][i]/10-x,-b.r[0][i+1]/10-z)<rad)return 1;return inside(b.r[0].map(v=>v/10),x,-z)});
const out=extruder.build({THREE,heightAt:land.heightAt,stats:{}},near,new Map(),[]);
near.forEach((b,i)=>{const {r,...o}=b;console.log(JSON.stringify(o),'r0',r[0].slice(0,2).map(v=>v/10),'walls',[...out.walls.slice(i*5,i*5+5)].map(v=>v.toFixed(2)).join())});
console.log('ground',land.heightAt(x,z).toFixed(2));
