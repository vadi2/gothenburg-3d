import { readFileSync } from 'node:fs';
const root=process.argv[2]; process.chdir(root); const look=process.argv[3];
const imp=(p)=>import(root+'/'+p); globalThis.location ??= { search: '', href: 'http://localhost/' };
const {settleHeights}=await imp('src/buildings/classify.js'),{terrainField}=await imp('src/core/terrain-mesh.js'),{inflate}=await imp('src/core/unpack.js'),{readLayer}=await imp('tests/lib/sense.mjs');
const THREE=await imp('node_modules/three/build/three.module.js'),{extruder}=await imp('src/buildings/extrude.js');
const packed=(n)=>{const b=readFileSync(`public/data/${n}`);return inflate(b.buffer.slice(b.byteOffset,b.byteOffset+b.length));};
const {heightAt}=terrainField(JSON.parse(readFileSync('public/data/terrain.json')),await packed('terrain.bin'),await packed('terrain-fine.bin'));
const {buildings}=readLayer('buildings'); settleHeights({stats:{}},buildings);
const b=buildings.filter(b=>b.look&&b.look.startsWith?.(look)); for(const x of b)console.log(JSON.stringify(x));
const res=extruder.build({THREE,heightAt,stats:{}},b,new Map(),[]);
let nan=0,n=0,lo=1e9,hi=-1e9; for(const T of res.tiles){for(let i=0;i<T.index.length;i++){n++;for(const k of [0,1,2]){const v=T.position[3*T.index[i]+k]; if(!Number.isFinite(v))nan++; else if(k==1){lo=Math.min(lo,v);hi=Math.max(hi,v)}}}}
console.log({nan,tris:n/3,lo,hi},JSON.stringify(res.stats));
let bad={},tot=0; for(const T of res.tiles){const P=T.position,N=T.normal;for(let i=0;i<T.index.length;i+=3){const [a,b,c]=[0,1,2].map(k=>T.index[i+k]);const v=(q)=>[P[3*q],P[3*q+1],P[3*q+2]],A=v(a),B=v(b),C=v(c);const e=[0,1,2].map(k=>B[k]-A[k]),f=[0,1,2].map(k=>C[k]-A[k]);const g=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]];const l=Math.hypot(...g);if(l<1e-6)continue;tot++;const d=(g[0]*N[4*a]+g[1]*N[4*a+1]+g[2]*N[4*a+2])/l;if(d<-0.05*Math.hypot(N[4*a],N[4*a+1],N[4*a+2])){const k=A.map(x=>x.toFixed(1)).join();bad[k]=[N.constructor.name,A,B,C,g.map(x=>x/l),[N[4*a],N[4*a+1],N[4*a+2]]].map(x=>Array.isArray(x)?x.map(y=>+y.toFixed(2)).join(" "):x).join(" | ")}}}
console.log('triangles',tot,'wrong way',Object.keys(bad).length,Object.values(bad).slice(0,900).filter((_,i)=>i%150<2), Object.keys(res.tiles[0]));
