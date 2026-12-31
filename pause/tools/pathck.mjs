import { GARDEN_PLAY_SHRUBS } from './w43/src/yards/garden-play.js';
import fs from 'fs';
const r=JSON.parse(fs.readFileSync('w43/public/data/roads.json')).segments;
for(const b of GARDEN_PLAY_SHRUBS){let m=9,w=0;for(const s of r){const p=s.p;for(let i=0;i+3<p.length;i+=2){const ax=p[i]/10,az=-p[i+1]/10,bx=p[i+2]/10,bz=-p[i+3]/10;if(Math.abs(ax-b.x)>60)continue;const dx=bx-ax,dz=bz-az,t=Math.max(0,Math.min(1,((b.x-ax)*dx+(b.z-az)*dz)/(dx*dx+dz*dz||1))),d=Math.hypot(b.x-ax-dx*t,b.z-az-dz*t)-(s.w?s.w/20:1);if(d<m)m=d;}}
 if(m<b.wide*0.35)console.log(b.x.toFixed(1),b.z.toFixed(1),'wide',b.wide.toFixed(1),'path edge at',m.toFixed(2));}
