import { readFileSync } from 'node:fs';
globalThis.location ??= { search: '', href: 'http://localhost/' };
import { gunzipSync } from 'node:zlib';
const {settleHeights}=await import('./src/buildings/classify.js');const {colourRoofs}=await import('./src/buildings/roof-colours.js');const {inside}=await import('./src/buildings/shapes.js');const {heightField}=await import('./src/core/height-field.js');const {terrainField}=await import('./src/core/terrain-mesh.js');const {SEEN}=await import('./src/buildings/colours.js');
const J=n=>JSON.parse(readFileSync(`public/data/${n}.json`,'utf8'));const {buildings:B}=J('buildings');colourRoofs(B,J('roofs'));const h0=B.map(b=>b.h);settleHeights({stats:{}},B);
const un=n=>{const b=gunzipSync(readFileSync(`public/data/${n}.bin`));return b.buffer.slice(b.byteOffset,b.byteOffset+b.length)};
const F=heightField(terrainField(J('terrain'),un('terrain'),un('terrain-fine')));
for(const a of process.argv.slice(2)){const [x,z]=a.split(',').map(Number);
 let k=B.findIndex(b=>inside(b.r[0],x*10,-z*10));if(k<0){let best=1e9;B.forEach((b,i)=>{const o=b.r[0];for(let q=0;q<o.length;q+=2){const d=Math.hypot(o[q]/10-x,o[q+1]/10+z);if(d<best){best=d;k=i}}});}
 const b=B[k],o=b.r[0],N=o.length;let A=0;for(let i=0;i<N;i+=2){const j=(i+2)%N;A+=o[i]*o[j+1]-o[j]*o[i+1]}
 const gs=[];for(let i=0;i<N;i+=2)gs.push(F.heightAt(o[i]/10,-o[i+1]/10));const lo=Math.min(...gs),hi=Math.max(...gs),d=hi-lo,base=lo+(d<2?d:Math.min(Math.max(2,d*.6),5));
 console.log(`\n## ${a} look ${b.look} h ${h0[k]/10}->${b.h/10} base ${base.toFixed(2)} lo ${lo.toFixed(2)} s ${b.s} rs ${b.rs} rc ${b.rc} courts ${b.r.length-1} area ${Math.abs(A/200).toFixed(0)} ${SEEN.find(({at:[p,q]})=>inside(o,p*10,q*10))?'SEEN':''}`);
 const r=A>0?o:Array.from({length:N/2},(_,i)=>o.slice(N-2-2*i,N-2*i)).flat();
 for(let i=0;i<N;i+=2){const j=(i+2)%N,dx=(r[j]-r[i])/10,dy=(r[j+1]-r[i+1])/10,L=Math.hypot(dx,dy);if(L<2.5)continue;const nx=dy/L,ny=-dx/L;let p=0;for(let q=0;q<20;q++){const s=(q+.5)/20,px=r[i]+dx*10*s+nx*10,py=r[i+1]+dy*10*s+ny*10;if(B.some(c=>c!==b&&inside(c.r[0],px,py)&&!c.r.slice(1).some(h=>inside(h,px,py))))p++}
  console.log(`  L ${L.toFixed(1)} n ${nx.toFixed(2)},${ny.toFixed(2)} mid (${((r[i]+r[j])/20).toFixed(0)},${(-(r[i+1]+r[j+1])/20).toFixed(0)}) party ${p/20}`)}}
