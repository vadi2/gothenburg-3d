import {readFileSync} from 'fs';import {findPassages} from './wt3/src/core/passage-search.js';import {gateBlocks,gatesOf} from './wt3/src/landmarks/gateways.js';import {flatToXZArray} from './wt3/src/core/geo.js';
const B=JSON.parse(readFileSync('public/data/buildings.json','utf8')).buildings,S=JSON.parse(readFileSync('public/data/roads.json','utf8')).segments;
const near=B.filter(b=>Math.abs(b.r[0][0]/10+835)<45&&Math.abs(b.r[0][1]/10+1440)<25);
for(const b of near)console.log(b.h,JSON.stringify({...b,r:undefined}),b.r.map(r=>flatToXZArray(r).map(v=>v.map?v.map(q=>+q.toFixed(1)).join():v)).join(' | '));
const seg=S.filter(s=>s.p.some((v,i)=>i%2===0&&Math.abs(v/10+850)<14&&Math.abs(s.p[i+1]/10+1415)<40));
for(const s of seg)console.log(s.t,s.c,JSON.stringify({...s,p:undefined}).slice(0,120),s.p.map(v=>(v/10).toFixed(1)).join(' '));
const {byBuilding}=findPassages(near,S.filter(s=>s.p.some((v,i)=>i%2===0&&Math.abs(v/10+835)<100&&Math.abs(s.p[i+1]/10+1420)<100)));
for(const [b,g] of byBuilding)console.log('gate',b.r[0].slice(0,2),JSON.stringify(gatesOf(g,b.r.map(flatToXZArray)))?.slice(0,700));
