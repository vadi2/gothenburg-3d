import {readFileSync} from 'fs';const {bikeCrossings}=await import('./_bc.mjs');
const S=JSON.parse(readFileSync('public/data/roads.json')).segments,f=bikeCrossings(S);let n=0,m=0;const L=[];
const t=performance.now();
for(const s of S)if((s.c==='footway'||s.c==='path')&&!s.br&&!s.w){const xz=Float64Array.from(s.p.map((v,i)=>i%2?-v/10:v/10)),R=f(xz);R.forEach((r,i)=>{let l=0;for(let k=0;k+3<r.xz.length;k+=2)l+=Math.hypot(r.xz[k+2]-r.xz[k],r.xz[k+3]-r.xz[k+1]);if(r.on){n++;m+=l}else if(i&&i<R.length-1&&R[i-1].on&&R[i+1].on)L.push([Math.round(l),Math.round(r.xz[0]),Math.round(r.xz[1])])})}
console.log(n,Math.round(m),Math.round(performance.now()-t)+' ms');console.log(L.sort((a,b)=>a[0]-b[0]).slice(0,30).join(' | '));
