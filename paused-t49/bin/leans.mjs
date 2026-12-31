// node leans.mjs dataDir -> places where a cycle path tilts >12 %
import { readFileSync } from 'node:fs';
const R=process.cwd()+'/src/core/';const { terrainField } = await import(R+'terrain-mesh.js'); const { inflate } = await import(R+'unpack.js');
const D=process.argv[2]+'/',pk=(n)=>{const b=readFileSync(D+n);return inflate(b.buffer.slice(b.byteOffset,b.byteOffset+b.length))};
const land=terrainField(JSON.parse(readFileSync(D+'terrain.json')),await pk('terrain.bin'),await pk('terrain-fine.bin'));const high=(e,n)=>land.heightAt(e,-n);const out=[];
for(const s of JSON.parse(readFileSync(D+'roads.json')).segments){if(s.t!=='road'||!(s.c==='cycleway'||(s.c==='path'&&s.w))||s.br||s.tu)continue;const p=s.p,side=(s.w??30)/20;
for(let i=0,from=2;i+3<p.length;i+=2){const [ax,ay,bx,by]=p.slice(i,i+4).map(v=>v/10),len=Math.hypot(bx-ax,by-ay);if(!len)continue;const ux=(bx-ax)/len,uy=(by-ay)/len;let t=from;for(;t<len;t+=4){const e=ax+ux*t,n=ay+uy*t,l=high(e-uy*side,n+ux*side),r=high(e+uy*side,n-ux*side),d=Math.abs(l-r)/2/side;if(d>.12)out.push([Math.round(e),Math.round(-n),+d.toFixed(2),s.w??0,s.wk??0])}from=t-len}}
console.log(JSON.stringify(out));
