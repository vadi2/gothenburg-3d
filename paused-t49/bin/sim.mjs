import fs from 'node:fs';
const { cycleNetwork } = await import(process.cwd()+'/src/cyclists/network.js');
const { newRider, think, move } = await import(process.cwd()+'/src/cyclists/riders.js');
let a=7; const rnd=()=>{a=(a*1664525+1013904223)>>>0;return a/4294967296};
const g = cycleNetwork(JSON.parse(fs.readFileSync('public/data/roads.json')).segments); let q; while(!(q=g.next()).done); const {edges}=q.value;
let n=0,off=0,slow=0,left=0,vs=0,maxs=0; const at=new Map();
for (let k=0;k<1500;k++){ const e=edges[(rnd()*edges.length)|0], r=newRider(e,rnd()*e.len,rnd); let orb=0;
 for(let i=0;i<2400;i++){ if(i%6===0)think(r,[],[],()=>false); move(r,.05,5,rnd); if(i%5)continue; n++; vs+=r.v; let b=1e9,sd=0;
  for(const f of r.route.slice(0,2))for(let j=0;j+3<f.xz.length;j+=2){const[ax,az,bx,bz]=f.xz.subarray(j,j+4),l=Math.hypot(bx-ax,bz-az)||1,ux=(bx-ax)/l,uz=(bz-az)/l,t=Math.max(0,Math.min(l,(r.x-ax)*ux+(r.z-az)*uz)),d=Math.hypot(r.x-ax-ux*t,r.z-az-uz*t);if(d<b){b=d;sd=(r.z-az)*ux-(r.x-ax)*uz}}
  if(b>Math.abs(r.route[0].mid)+r.route[0].half+.5){off++;const w=`${Math.round(r.x/5)*5} ${Math.round(r.z/5)*5}`;at.set(w,(at.get(w)||0)+1)} else if (sd<r.route[0].mid-.2&&r.route[0].base>r.route[0].mid) left++; }}
console.log('off',(100*off/n).toFixed(2),'left',(100*left/n).toFixed(2),'v',(vs/n*3.6).toFixed(1),[...at].sort((x,y)=>y[1]-x[1]).slice(0,15).map(x=>x.join(':')).join(', '));
if(process.argv[2]){const [x,z]=process.argv.slice(2).map(Number);for(const e of edges)if(Math.hypot(e.xz[0]-x,e.xz[1]-z)<9)console.log(e.len.toFixed(1),e.mid.toFixed(1),e.half.toFixed(1),[...e.xz].slice(0,10).map(v=>v.toFixed(1)).join(' '),'->',e.to.length)}
