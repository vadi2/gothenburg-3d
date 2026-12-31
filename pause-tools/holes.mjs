// open edges: every edge in one piece must be shared by two triangles, or lie along a longer straight one
import fs from 'fs';
let src=fs.readFileSync(process.argv[2],'utf8').replace(/import .*landmark-kit.*\n/,'const paint=(h)=>h;\n').replace(/import .*falling-water.*\n/,"const hash=(a,b)=>Math.abs(Math.sin(a*12.9898+b*78.233)*43758.5453)%1;const pick0=0;\n");
if(!/const pick =/.test(src)) src=src.replace('const pick0=0;','const pick=(l,a,b)=>l[Math.floor(hash(a,b)*l.length)];');
const pre='/tmp/claude-0/s/344815309097/scratchpad/_sg.mjs';fs.writeFileSync(pre,src+'\nexport{block,buildSplitGranite}');
const m=await import(pre+'?'+Math.random());
const T=[];const p={tris(v){for(let i=0;i<v.length;i+=9)T.push(v.slice(i,i+9))},block(){}};
const count=()=>{const K=(a)=>a.map(v=>Math.round(v*1e5)).join();const E=new Map();let bad=0;
 for(const t of T){if(t.some(v=>!Number.isFinite(v)))bad++;const q=[t.slice(0,3),t.slice(3,6),t.slice(6)].map(K);for(let i=0;i<3;i++){const a=q[i],b=q[(i+1)%3];if(a===b)continue;const f=a+'>'+b;E.set(f,(E.get(f)||0)+1)}}
 let open=0,len=0,ex=[];for(const[f,n]of E){const[a,b]=f.split('>');const r=E.get(b+'>'+a)||0;if(r<n){open++;const A=a.split(',').map(Number),B=b.split(',').map(Number);len+=Math.hypot(...A.map((v,i)=>v-B[i]))/1e5;if(ex.length<6)ex.push(f)}}
 console.log('triangles',T.length,'NaN',bad,'open edges',open,'length',len.toFixed(2),ex);};
m.buildSplitGranite(p);count();
let vol=0;for(const t of T){const[a,b,c,d,e,f,g,h,i]=t;vol+=(a*(e*i-f*h)-b*(d*i-f*g)+c*(d*h-e*g))/6}console.log('volume',vol.toFixed(3));
