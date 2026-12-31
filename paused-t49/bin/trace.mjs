import { readFileSync } from 'node:fs';
const R='/home/user/gothenburg-3d/', [X,Z]=process.argv.slice(2).map(Number);
const { cycleNetwork } = await import(R+'src/cyclists/network.js'); const { newRider, think, move } = await import(R+'src/cyclists/riders.js');
const it=cycleNetwork(JSON.parse(readFileSync(R+'public/data/roads.json')).segments); let d; do d=it.next(); while(!d.done);
let seed=11; const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/2**32};
for(const e of d.value.edges){ if(Math.hypot(e.xz[0]-X,e.xz[1]-Z)>60) continue; for(let k=0;k<6;k++){const r=newRider(e,0,random),log=[];let m=0;
 for(let i=0;i<600;i++){if(i%6===0)think(r,[],[],()=>false);move(r,.05,5,random);
  let b=1e9;for(const o of r.route.slice(0,2)){const p=o.xz;for(let j=0;j+3<p.length;j+=2){const ux=p[j+2]-p[j],uz=p[j+3]-p[j+1],l=ux*ux+uz*uz||1,t=Math.max(0,Math.min(1,((r.x-p[j])*ux+(r.z-p[j+1])*uz)/l));b=Math.min(b,Math.hypot(r.x-p[j]-ux*t,r.z-p[j+1]-uz*t)-Math.abs(o.mid)-o.half);}}
  m=Math.max(m,b); log.push(`${r.x.toFixed(1)},${r.z.toFixed(1)} h${r.h.toFixed(2)} v${r.v.toFixed(1)} s${r.s.toFixed(1)}/${r.route[0].len.toFixed(1)} base${r.route[0].base.toFixed(1)} off${b.toFixed(1)}`);}
 if(m>2.5){const i=log.findIndex((l)=>+l.split('off')[1]>0.4);console.log(m);console.log(log.filter((_,j)=>j>i-30&&j<i+70&&j%4===0).join('\n'));process.exit();}}}
