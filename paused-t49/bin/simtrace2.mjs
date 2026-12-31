import { readFileSync } from 'node:fs';
const R=(process.env.ROOT||'/home/user/gothenburg-3d')+'/';
const { cycleNetwork, along } = await import(R+'src/cyclists/network.js'); const { newRider, think, move } = await import(R+'src/cyclists/riders.js');
const at0=(r)=>{const o=[0,0,0,0];along(r.route[0],Math.min(r.s,r.route[0].len),o);return o.map(v=>v.toFixed(1)).join(",")};const it=cycleNetwork(JSON.parse(readFileSync(R+'public/data/roads.json')).segments); let d; do d=it.next(); while(!d.done);
const {edges}=d.value; let seed=11; const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/2**32};
let n=0,h=[0,0,0,0,0],slow=0,stuck=0; const w=[];
globalThis.done=0;for(let k=0;k<4000;k++){const e=edges[Math.floor(random()*edges.length)],r=newRider(e,random()*e.len,random);let m=0,mx,mz,s0=0,dist=0;
 for(let i=0;i<2400;i++){if(i%6===0)think(r,[],[],()=>false);const ox=r.x,oz=r.z;move(r,.05,5,random);dist+=Math.hypot(r.x-ox,r.z-oz);globalThis.L??=[];if(i==0)L.length=0;L.push(`${r.x.toFixed(1)},${r.z.toFixed(1)} h${r.h.toFixed(2)} v${r.v.toFixed(1)} s${r.s.toFixed(1)}/${r.route[0].len.toFixed(1)} next${(r.route[1]?.len??0).toFixed(1)} lim${r.limit.toFixed(1)} sh${r.sharp.toFixed(1)} to${at0(r)} base${r.route[0].base.toFixed(1)}`);if(i%5)continue;n++;
  let b=1e9;for(const o of r.route.slice(0,2)){const p=o.xz;for(let j=0;j+3<p.length;j+=2){const ux=p[j+2]-p[j],uz=p[j+3]-p[j+1],l=ux*ux+uz*uz||1,t=Math.max(0,Math.min(1,((r.x-p[j])*ux+(r.z-p[j+1])*uz)/l));b=Math.min(b,Math.hypot(r.x-p[j]-ux*t,r.z-p[j+1]-uz*t)-Math.abs(o.mid)-o.half);}}
  if(b>+(process.env.OVER??3)&&!done){done=1;console.log(L.slice(-140).filter((_,j)=>j%5==0).join("\n"))}if(b>m){m=b;mx=r.x;mz=r.z}}
 for(const [q,t] of [0.5,1,2,3,10].entries())if(m>t)h[q]++; if(m>1)w.push([+m.toFixed(1),Math.round(mx),Math.round(mz)]); if(dist<250)stuck++;
}
w.sort((a,b)=>b[0]-a[0]);console.log('riders beyond the edge by more than .5 1 2 3 10 m:',h.join(' '),'of 4000; slow (<250 m in 2 min):',stuck);console.log(w.slice(0,12).join(' | '));
