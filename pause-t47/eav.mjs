// eaves over the sea and base of houses: x,z ... (box middles), cwd = worktree
import {readFileSync} from 'node:fs';globalThis.location={search:'',href:'http://localhost/'};
const root=process.cwd();const {T}=await import('./r28/libE.mjs');
const THREE=await import(root+'/node_modules/three/build/three.module.js');
const {extruder}=await import(root+'/src/buildings/extrude.js');await import(root+'/src/buildings/suburbs.js');
const {settleDistricts}=await import(root+'/src/buildings/districts/index.js');const {boxMiddle}=await import(root+'/src/buildings/districts/settle.js');
const {buildings:B}=JSON.parse(readFileSync('public/data/buildings.json'));for(const b of B)if(b.e)b.e=b.h;settleDistricts(B,()=>.5);
for(const a of process.argv.slice(2)){const [X,Z]=a.split(',').map(Number);const b=B.find(b=>{const [x,z]=boxMiddle(b.r[0]);return Math.abs(x-X)<2&&Math.abs(z-Z)<2});
if(!b){console.log(a,'none');continue}
const r=b.r[0],g=[];for(let i=0;i<r.length;i+=2)g.push(T.heightAt(r[i]/10,-r[i+1]/10));
const t=extruder.build({THREE,heightAt:(x,z)=>T.heightAt(x,z),stats:{}},[b],new Map(),[]).tiles;let hi=-1e9;for(const q of t)for(let i=1;i<q.position.length;i+=3)hi=Math.max(hi,q.position[i]);
console.log(a,b.look,'h',b.h/10,'e',b.e,'ground',Math.min(...g).toFixed(1),Math.max(...g).toFixed(1),'floor',b.floor,'eaves over sea',(b.top+2).toFixed(1),'base',(b.top-b.h/10+2).toFixed(1),'top',(hi+2).toFixed(1))}
