import fs from 'node:fs';
const { cycleNetwork, CELL } = await import(process.cwd()+'/src/cyclists/network.js');
const seg = JSON.parse(fs.readFileSync('public/data/roads.json')).segments;
const g = cycleNetwork(seg); let r; while(!(r=g.next()).done); const {edges,cells}=r.value;
console.log(seg.filter(s=>s.c==='cycleway').length, edges.length, edges.reduce((a,e)=>a+e.len,0)/2000, edges.filter(e=>e.own).reduce((a,e)=>a+e.len,0)/2000);
for (const [x,z] of [[-130,-790],[0,0],[390,900],[-1000,1200],[-88,-1055]]) { let m=0,n=0; for (const c of cells.values()) for (const p of c) if (Math.hypot(p[2]-x,p[3]-z)<190){m+=p[4];n++} console.log(x,z,n,m); }
console.log('no way on', edges.filter(e=>!e.to.length).length, 'dead to', edges.filter(e=>e.to.some(o=>o.dead)).length, 'nan', edges.filter(e=>!(e.len>0)||!isFinite(e.base)).length);
