import { readFileSync } from 'node:fs';
const R=(process.env.ROOT||'/home/user/gothenburg-3d')+'/';
const { cycleNetwork, along } = await import(R+'src/cyclists/network.js'); const { newRider, think, move } = await import(R+'src/cyclists/riders.js');
const it=cycleNetwork(JSON.parse(readFileSync(R+'public/data/roads.json')).segments); let d; do d=it.next(); while(!d.done);
const {edges}=d.value; let seed=11; const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/2**32};
const st={n:0,step:0,a3:0,a6:0,back:0,yaw:0,v:0};let n=0,h=[0,0,0,0,0],slow=0,stuck=0; const w=[];
for(let k=0;k<4000;k++){const e=edges[Math.floor(random()*edges.length)],r=newRider(e,random()*e.len,random);let m=0,mx,mz,s0=0,dist=0;
 for(let i=0;i<2400;i++){if(i%6===0)think(r,[],[],()=>false);const ox=r.x,oz=r.z,oh=r.h;move(r,.05,5,random);dist+=Math.hypot(r.x-ox,r.z-oz);{const q=Math.hypot(r.x-ox,r.z-oz);if(i>40&&q>.02){st.n++;st.step=Math.max(st.step,q/(.05*Math.max(r.v,.5)));let a=Math.atan2(r.x-ox,r.z-oz)-r.h;a=Math.abs(Math.atan2(Math.sin(a),Math.cos(a)));if(a>.3)st.a3++;if(a>.6)st.a6++;if(a>1.57){st.back++;if(process.env.BACK&&st.back<6)console.log('back',r.x.toFixed(0),r.z.toFixed(0),r.v.toFixed(1),q.toFixed(3))}st.yaw=Math.max(st.yaw,Math.abs(r.h-oh)/.05);st.v+=r.v}}if(i%5)continue;n++;
  let b=1e9;for(const o of r.route.slice(0,2)){const p=o.xz;for(let j=0;j+3<p.length;j+=2){const ux=p[j+2]-p[j],uz=p[j+3]-p[j+1],l=ux*ux+uz*uz||1,t=Math.max(0,Math.min(1,((r.x-p[j])*ux+(r.z-p[j+1])*uz)/l));b=Math.min(b,Math.hypot(r.x-p[j]-ux*t,r.z-p[j+1]-uz*t)-Math.abs(o.mid)-o.half);}}
  if(b>m){m=b;mx=r.x;mz=r.z}}
 for(const [q,t] of [0.5,1,2,3,10].entries())if(m>t)h[q]++; if(m>1)w.push([+m.toFixed(1),Math.round(mx),Math.round(mz)]); if(dist<250)stuck++;
}
w.sort((a,b)=>b[0]-a[0]);console.log('riders beyond the edge by more than .5 1 2 3 10 m:',h.join(' '),'of 4000; slow (<250 m in 2 min):',stuck);console.log(w.slice(0,12).join(' | '));
console.log('speed ratio max',st.step.toFixed(2),'sideways >17deg',(100*st.a3/st.n).toFixed(3)+'%','>34',(100*st.a6/st.n).toFixed(3)+'%','backwards',(100*st.back/st.n).toFixed(4)+'%','yaw',st.yaw.toFixed(2),'mean v',(st.v/st.n).toFixed(2));
