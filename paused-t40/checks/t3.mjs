import { lookOf, made, heightAt, buildings } from './walls.mjs';
import { inside } from "/tmp/claude-0/s/266149841203/scratchpad/w53/src/buildings/shapes.js";
const want=/^if/; const byWall=new Map();
for(const c of globalThis.CALLS){const k=lookOf.get(c.list); if(!want.test(k)||/^drom/.test(k)||!c.v)continue; let l=byWall.get(c.w); if(!l)byWall.set(c.w,l=[]); l.push(c);}
const clip=(P,f)=>{const o=[];for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],x=f(a),y=f(b);if(x>=0)o.push(a);if(x*y<0){const t=x/(x-y);o.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]);}}return o;};
const area=P=>{let s=0;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];s+=a[0]*b[1]-a[1]*b[0];}return s/2;};
const inter=(A,B)=>{let P=A;const s=Math.sign(area(B));for(let i=0;i<B.length&&P.length;i++){const a=B[i],b=B[(i+1)%B.length];if(Math.hypot(b[0]-a[0],b[1]-a[1])<1e-6)continue;P=clip(P,p=>s*((b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0])));}return P.length>2?Math.abs(area(P)):0;};
for(const [w,cs] of byWall){const name=lookOf.get(cs[0].list)+` n(${w.uy.toFixed(2)},${(-w.ux).toFixed(2)}) L${w.L.toFixed(2)}`; const Q=[]; const nx=w.uy,ny=-w.ux;
 for(const c of cs){for(let i=0;i+3<c.v.length;i+=4){const q=c.v.slice(i,i+4);const p=q.map(([x,y,z])=>{const dx=x-w.ax,dy=-z-w.ay;return [dx*w.ux+dy*w.uy,y-w.base,dx*nx+dy*ny];}); const n=q[0][4]; const f=n[0]*nx-n[2]*ny; Q.push({c,p,f,n,col:q[0][3]});
  }}
 let umin=9e9,umax=-9e9,ymax=-9e9,ymin=9e9;const ext={};
 for(const q of Q){const e=ext[q.c.a.kind]??=[9e9,-9e9,9e9,-9e9]; for(const [u,y] of q.p){e[0]=Math.min(e[0],u);e[1]=Math.max(e[1],u);e[2]=Math.min(e[2],y);e[3]=Math.max(e[3],y);}}
 for(const [k,e] of Object.entries(ext)) if(e[0]<-0.02||e[1]>w.L+0.02||(e[3]>w.eaves+0.02&&!/lucarnes|slatetower|sheetattic|raised|turrets|toprail|gable/.test(k))) console.log('EXTENT',name,'eaves',w.eaves,k,e.map(v=>v.toFixed(2)).join(' '));
 for(const g of w.gates){const u0=g[0]*w.L,u1=g[1]*w.L,top=g[3]-w.base,G=[[u0,-0.3],[u1,-0.3],[u1,top],[u0,top]];const hit={};for(const q of Q)if(q.f>0.9){const a=inter(q.p.map(p=>[p[0],p[1]]),G);if(a>0.01)hit[q.c.a.kind+' '+q.col+' out '+q.p[0][2].toFixed(3)]=(hit[q.c.a.kind+' '+q.col+' out '+q.p[0][2].toFixed(3)]??0)+a;} console.log('GATE',name,'u',u0.toFixed(2),u1.toFixed(2),'top',top.toFixed(2),JSON.stringify(hit));}
 const F=Q.filter(q=>q.f>0.95&&Math.max(...q.p.map(p=>p[2]))-Math.min(...q.p.map(p=>p[2]))<0.001),seen=new Map();
 for(let i=0;i<F.length;i++)for(let j=i+1;j<F.length;j++){const a=F[i],b=F[j];if(a.col===b.col)continue;const d=Math.abs(a.p[0][2]-b.p[0][2]);if(d>0.003)continue;const s=inter(a.p.map(p=>[p[0],p[1]]),b.p.map(p=>[p[0],p[1]]));if(s>0.002){const k=[a.c.a.kind,a.col,b.c.a.kind,b.col,a.p[0][2].toFixed(3)].join(' ');const o=seen.get(k)??[0,0,a.p[0].map(v=>v.toFixed(2)).join(','),b.p[0].map(v=>v.toFixed(2)).join(',')];o[0]++;o[1]+=s;seen.set(k,o);}}
 for(const [k,o] of seen)console.log('SAME DEPTH',name,k,'n',o[0],'area',o[1].toFixed(3),o[2],o[3]);
 // neighbours in front
 for(const s of [0.1,0.3,0.5,0.7,0.9]){const x=w.ax+w.ux*w.L*s+nx*0.4,y=w.ay+w.uy*w.L*s+ny*0.4;for(const b of buildings){if(Math.abs(b.r[0][0]/10-x)>150||Math.abs(b.r[0][1]/10-y)>150||b.mh)continue;if(inside(b.r[0],x*10,y*10)&&!b.r.slice(1).some(r=>inside(r,x*10,y*10)))console.log('NEIGHBOUR',name,'at',s,'eaves',w.eaves,'other',b.look,b.h/10,b.c);}}
}
