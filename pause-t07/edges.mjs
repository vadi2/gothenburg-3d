import {writeFileSync} from 'node:fs';const [w,x0,x1,z0,z1,min=3]=[process.argv[2],...process.argv.slice(3).map(Number)];process.chdir(w);
globalThis.location??={search:'',href:'http://localhost/'};
const {pathToFileURL}=await import('node:url');const imp=(p)=>import(pathToFileURL(w+'/'+p));
const L=await imp('tests/lib/sense.mjs');const {signedArea}=await imp('src/buildings/shapes.js');
const {buildings}=L.readLayer('buildings');const out=[];
for(const b of buildings){const r=b.r[0];let x=0,y=0;for(let i=0;i<r.length;i+=2){x+=r[i];y+=r[i+1]}x/=r.length*5;y/=r.length*5;const z=-y;if(x<x0||x>x1||z<z0||z>z1)continue;if(Math.abs(signedArea(r))/100<30)continue;
const s=Math.sign(signedArea(r));console.log(`\n# ${x.toFixed(0)},${z.toFixed(0)} h${b.h/10}`);out.push({x,y,r});
for(let i=0;i<r.length;i+=2){const j=(i+2)%r.length,dx=(r[j]-r[i])/10,dy=(r[j+1]-r[i+1])/10,l=Math.hypot(dx,dy);if(l<min)continue;const nx=s*dy/l,ny=-s*dx/l;console.log(`  n[${nx.toFixed(2)},${ny.toFixed(2)}] ${l.toFixed(1)}m mid ${((r[i]+r[j])/20).toFixed(1)},${((r[i+1]+r[j+1])/20).toFixed(1)}`)}}
writeFileSync(process.env.OUT||'/dev/null',JSON.stringify(out));
