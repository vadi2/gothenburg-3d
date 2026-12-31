import {readFileSync} from 'node:fs';import {execSync} from 'node:child_process';
const {dividedPath}=await import(process.cwd()+'/src/core/road-width.js');
const km=(l)=>l.reduce((n,{p})=>{for(let i=2;i<p.length;i+=2)n+=Math.hypot(p[i]-p[i-2],p[i+1]-p[i-1])/1e4;return n},0);
for(const t of [execSync('git show origin/main:public/data/roads.json',{maxBuffer:1e9}),readFileSync('public/data/roads.json')]){const S=JSON.parse(t).segments.filter(s=>s.c==='cycleway'&&!s.br&&!s.tu);for(const w of [1.6,1.85,1.995,2.2])console.log(w,km(S.filter(s=>dividedPath(s)?.ride.w<w)).toFixed(2))}
