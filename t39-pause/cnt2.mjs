import { readFileSync } from 'node:fs'; const R=process.argv[2]+'/src/';
const {ontoWall,stepsOf}=await import(R+'yards/on-wall.js'),{Grid}=await import(R+'core/spatial.js');
const D=JSON.parse(readFileSync(process.argv[2]+'/public/data/plot-edges.json')); const xz=(r)=>r.map((v,i)=>i%2?-v/10:v/10);
const stone=new Grid(4);
for(const d of Object.values(D)) for(const k of ['wall','blocks']) for(const row of d[k]??[]){const h=row[0]/10,p=xz(row.slice(1));
 for(let i=0;i+3<p.length;i+=2){const L=Math.hypot(p[i+2]-p[i],p[i+3]-p[i+1]);if(!L)continue;const dx=(p[i+2]-p[i])/L,dz=(p[i+3]-p[i+1])/L,n=Math.max(1,Math.round(L/.2));for(let a=0;a<=n;a++){const q=[p[i]+dx*L*a/n,p[i+1]+dz*L*a/n,h,dx,dz,p];stone.insert(q,q[0],q[1],q[0],q[1]);}}}
for(const [name,d] of Object.entries(D)) for(const r of d.railing??[]){const p=xz(r),q=ontoWall(p,stone),a=stepsOf(p,stone);if(q!==p)console.log('moved',name,p.slice(0,2).map(v=>v.toFixed(0)).join(),a,stepsOf(q,stone));else if(a>2)console.log('  left',name,p.map(v=>v.toFixed(0)).slice(0,6).join(),a)}
