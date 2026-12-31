import fs from 'fs';const {buildings:B}=JSON.parse(fs.readFileSync('public/data/buildings.json'));
await import(process.cwd()+'/src/buildings/suburbs.js');
const {settleDistricts}=await import(process.cwd()+'/src/buildings/districts/index.js');settleDistricts(B,()=>0.5);
const [x0,z0,x1,z1]=process.argv.slice(2).map(Number);
B.forEach((b,i)=>{const r=b.r[0],X=r.filter((_,k)=>k%2==0),Y=r.filter((_,k)=>k%2);const x=(Math.min(...X)+Math.max(...X))/20,z=-(Math.min(...Y)+Math.max(...Y))/20;if(x>x0&&x<x1&&z>z0&&z<z1){const {r:_,...o}=b;console.log(x.toFixed(1),z.toFixed(1),(Math.max(...X)-Math.min(...X))/10+'x'+(Math.max(...Y)-Math.min(...Y))/10,JSON.stringify(o))}})
