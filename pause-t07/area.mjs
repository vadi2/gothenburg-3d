import {readFileSync} from 'node:fs';const [w,x0,x1,z0,z1]=[process.argv[2],...process.argv.slice(3).map(Number)];process.chdir(w);
globalThis.location??={search:'',href:'http://localhost/'};
const {pathToFileURL}=await import('node:url');const imp=(p)=>import(pathToFileURL(w+'/'+p));
const {settleHeights,classify}=await imp('src/buildings/classify.js');const {readLayer}=await imp('tests/lib/sense.mjs');const {signedArea}=await imp('src/buildings/shapes.js');
const {buildings}=readLayer('buildings');settleHeights({stats:{}},buildings);
for(const b of buildings){const r=b.r[0];let x=0,y=0;for(let i=0;i<r.length;i+=2){x+=r[i];y+=r[i+1]}x/=r.length*5;y/=r.length*5;const z=-y;if(x<x0||x>x1||z<z0||z>z1)continue;const a=b.r.reduce((s,q,i)=>s+(i?-1:1)*Math.abs(signedArea(q)),0)/100;if(a<30)continue;
console.log(`${x.toFixed(0)},${z.toFixed(0)}`,`${b.h/10}m f${b.f??''}${b.g?' g':''}${b.e?' e':''}`,a.toFixed(0)+'m2','s'+classify(b,b.h/10,a,Math.hypot(x,y)),b.c??'-',b.n??'',b.fc??'',b.look??'-',b.rc??'',b.ro??'')}
