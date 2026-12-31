// node ren.mjs out.png cx cz radius  camx camy camz  tx ty tz fov  files...   (cam heights over ground at that spot)
import {THREE,extruder,settleHeights,readLayer,boxMiddle} from './ex.mjs';
import {readFileSync,writeFileSync} from 'fs';import {deflateSync,crc32} from 'zlib';
const W='/tmp/claude-0/s/356840402887/scratchpad/wt3/';
const {terrainField}=await import(W+'src/core/terrain-mesh.js');const {inflate}=await import(W+'src/core/unpack.js');
const {createKit,modelSite}=await import(W+'src/core/landmark-kit.js');const {facade,ROOM}=await import(W+'src/features/landmarks/facade.js');
const pk=n=>{const b=readFileSync(W+'public/data/'+n);return inflate(b.buffer.slice(b.byteOffset,b.byteOffset+b.length));};
export const {heightAt}=terrainField(JSON.parse(readFileSync(W+'public/data/terrain.json')),await pk('terrain.bin'),await pk('terrain-fine.bin'));
export const {buildings}=readLayer('buildings');settleHeights({stats:{}},buildings);
const inr=(r,x,z)=>{let s=false;for(let i=0,j=r.length-2;i<r.length;j=i,i+=2){const xi=r[i]/10,zi=-r[i+1]/10,xj=r[j]/10,zj=-r[j+1]/10;if((zi>z)!==(zj>z)&&x<(xj-xi)*(z-zi)/(zj-zi)+xi)s=!s;}return s;};
export async function scene(cx,cz,R,files){
 const T=[];const kit=createKit();const gone=new Set();
 for(const file of files){const m=await import(W+'src/features/landmarks/'+file+'.js');
  m.default.forEach((b,i)=>{ if(Math.hypot(b.at[0]-cx,b.at[1]-cz)>R+25)return;
   const hit=buildings.find(q=>q.r&&inr(q.r[0],...b.at));gone.add(hit);for(const a of [...(b.also??[]),...(b.gone??[])]){const o=buildings.find(q=>q.r&&inr(q.r[0],...a));console.log('also',a,o&&[boxMiddle(o.r[0]),o.h,o.look]);gone.add(o);}
   const ring=hit.r[0].map((v,k)=>k%2?-v/10:v/10),[x,z]=b.origin,level=b.sea!=null?b.sea-2:heightAt(x+b.door[0],z+b.door[1]);let det;
   console.log(b.name,'level',level.toFixed(2),'ground at corners',ring.reduce((a,v,k)=>k%2?[...a,(heightAt(ring[k-1],v)-level).toFixed(2)]:a,[]).join(' '),'data h',hit.h/10);
   const run=(p,f,drop)=>b.build(p,f,drop,()=>0,'standard');
   const H=modelSite(kit,heightAt,x,z,0,ring,(p,drop)=>{const f=facade(p,i+1,ROOM);f.gates=[];f.bays=[];f.panes=[];
   if(b.fine)det=modelSite(kit,heightAt,x,z,0,ring,q=>{f.fine=facade(q,i+1);f.fine.gates=[];f.fine.panes=[];run(p,f,drop);f.fine.done();},()=>level);else run(p,f,drop);f.done();},()=>level);
   for(const g of [H.geometry,det?.geometry]){if(!g)continue;const P=g.attributes.position,C=g.attributes.color,I=g.index,n=I?I.count:P.count;
    for(let k=0;k<n;k+=3){const q=[0,1,2].map(j=>I?I.getX(k+j):k+j);T.push({m:b.name,t:q.map(v=>[P.getX(v)+x,P.getY(v)+level,P.getZ(v)+z]),c:C?[C.getX(q[0]),C.getY(q[0]),C.getZ(q[0])]:[.6,.6,.6]});}}
  });}
 const list=buildings.filter(b=>{const [x,z]=boxMiddle(b.r[0]);return !gone.has(b)&&Math.hypot(x-cx,z-cz)<R});
 for(const b of list){const r=extruder.build({THREE,heightAt,stats:{}},[b],new Map(),[]);
  for(const s of [...r.tiles]){for(let k=0;k<s.index.length;k+=3){const q=[0,1,2].map(j=>s.index[k+j]);T.push({m:'data '+b.look,t:q.map(v=>[s.position[3*v],s.position[3*v+1],s.position[3*v+2]]),c:[0,1,2].map(j=>s.color[4*q[0]+j]/255)});}}}
 return T;}
export function render(T,cam,tg,fov,file,w=900,h=650){
 const sub=(a,b)=>a.map((x,j)=>x-b[j]),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nm=a=>{const l=Math.hypot(...a);return a.map(x=>x/l)};
 const f=nm(sub(tg,cam)),r=nm(cr(f,[0,1,0])),u=cr(r,f),s=h/2/Math.tan(fov*Math.PI/360),Z=new Float32Array(w*h).fill(1e9),px=Buffer.alloc(w*h*3,200);
 const cx=tg[0],cz=tg[2],G=[];for(let i=-60;i<60;i+=4)for(let j=-60;j<60;j+=4){const q=(a,b)=>[cx+a,heightAt(cx+a,cz+b),cz+b];G.push({t:[q(i,j),q(i,j+4),q(i+4,j+4)],c:[.45,.45,.42],g:1},{t:[q(i,j),q(i+4,j+4),q(i+4,j)],c:[.45,.45,.42],g:1});}
 const sun=nm([-0.5,0.75,-0.35]);
 for(const {t,c,g} of [...G,...T]){const v=t.map(p=>{const d=sub(p,cam);return [dot(d,r),dot(d,u),dot(d,f)]});
  let n=cr(sub(t[1],t[0]),sub(t[2],t[0]));const L=Math.hypot(...n);if(L<1e-9)continue;n=n.map(x=>x/L);const back=!g&&dot(n,sub(t[0],cam))>0;const l=0.45+0.55*Math.max(0,dot(n,sun));const col=back?[1,0,1]:c.map(x=>Math.min(1,(Math.max(0,x)**(1/1.0))*l*1.3));
  let P=[];for(let i=0;i<3;i++){const a=v[i],b=v[(i+1)%3];if(a[2]>.1)P.push(a);if((a[2]>.1)!==(b[2]>.1)){const k=(.1-a[2])/(b[2]-a[2]);P.push(a.map((x,j)=>x+(b[j]-x)*k));}}
  const S=P.map(a=>[w/2+a[0]/a[2]*s,h/2-a[1]/a[2]*s,1/a[2]]);
  for(let i=1;i+1<S.length;i++){const [A,B,C]=[S[0],S[i],S[i+1]],ar=(B[0]-A[0])*(C[1]-A[1])-(C[0]-A[0])*(B[1]-A[1]);if(Math.abs(ar)<1e-9)continue;
   const x0=Math.max(0,Math.floor(Math.min(A[0],B[0],C[0]))),x1=Math.min(w-1,Math.ceil(Math.max(A[0],B[0],C[0]))),y0=Math.max(0,Math.floor(Math.min(A[1],B[1],C[1]))),y1=Math.min(h-1,Math.ceil(Math.max(A[1],B[1],C[1])));
   for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const X=x+.5,Y=y+.5,b=((X-A[0])*(C[1]-A[1])-(C[0]-A[0])*(Y-A[1]))/ar,q=((B[0]-A[0])*(Y-A[1])-(X-A[0])*(B[1]-A[1]))/ar;if(b<0||q<0||b+q>1)continue;const z=1/(A[2]+(B[2]-A[2])*b+(C[2]-A[2])*q)+(back?2e-3:0);const k=y*w+x;if(z<Z[k]){Z[k]=z;px[3*k]=col[0]*255;px[3*k+1]=col[1]*255;px[3*k+2]=col[2]*255;}}}}
 const raw=Buffer.alloc((w*3+1)*h);for(let y=0;y<h;y++)px.copy(raw,y*(w*3+1)+1,y*w*3,(y+1)*w*3);
 const ch=(t,d)=>{const b=Buffer.alloc(12+d.length);b.writeUInt32BE(d.length,0);b.write(t,4);d.copy(b,8);b.writeUInt32BE(crc32(b.subarray(4,8+d.length)),8+d.length);return b;};const ih=Buffer.alloc(13);ih.writeUInt32BE(w,0);ih.writeUInt32BE(h,4);ih[8]=8;ih[9]=2;
 writeFileSync(file,Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),ch('IHDR',ih),ch('IDAT',deflateSync(raw)),ch('IEND',Buffer.alloc(0))]));}
