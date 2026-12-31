import { readFileSync } from 'node:fs';
import { distSqToSegment, flatToXZArray, pointInRing } from './w43/src/core/geo.js';
import { roadWidth } from './w43/src/core/road-width.js';
import { GARDEN_PLAY_GROUND as G, GARDEN_PLAY_THINGS as T } from './w43/src/yards/garden-play.js';
const src=readFileSync('tests/park-data.mjs','utf8'); console.log(src.match(/const paths = .*/)[0].slice(0,300));
const { readLayer } = await import('./w43/tests/'+(src.match(/readLayer.*from '\.\/(.*)'/)?.[1]??'read-layer.mjs'));
const paths=readLayer('roads').segments.filter(s=>{if(s.t!=='road')return false;const q=flatToXZArray(s.p);for(let i=0;i<q.length;i+=2)if(Math.hypot(q[i]-460,q[i+1]-308)<60)return true;});
const room=(x,z)=>Math.min(...paths.map(s=>{const q=flatToXZArray(s.p);let l=1e9;for(let k=0;k+3<q.length;k+=2)l=Math.min(l,Math.sqrt(distSqToSegment(x,z,q[k],q[k+1],q[k+2],q[k+3])));return l-roadWidth(s)/2;}));
const sand=G.find(g=>g[0]==='sand')[1].flat(), turf=G[1][1].flat();
for(const [n,x,z,r,ring] of [['rocker',468,303.6,.8,turf],['dish',474.6,313.2,.75,sand],['bush',447.5,321.7,.95],['bush',464.8,289.1,.95]]){
 let best=null;
 for(let dx=-5;dx<=5;dx+=.2)for(let dz=-5;dz<=5;dz+=.2){const a=x+dx,b=z+dz,d=Math.hypot(dx,dz);if(room(a,b)<r||ring&&!pointInRing(a,b,ring))continue;
  if(n!=='bush'&&T.some(([s,u,v])=>!(Math.hypot(u-x,v-z)<4.1&&(s===n)&&Math.abs(u-x)<4.1&&s==='dish'&&u===470.6)&&!(u===x&&v===z)&&Math.hypot(u-a,v-b)<(s==='flower'?2.2:1.6)))continue;
  if(!best||d<best[2])best=[a,b,d];}
 console.log(n,x,z,'room',room(x,z).toFixed(2),'->',best?.map(v=>v.toFixed(1)));}
