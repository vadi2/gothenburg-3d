import { GARDEN_PLAY_SHRUBS } from './w43/src/yards/garden-play.js';
import fs from 'fs';
const r=JSON.parse(fs.readFileSync('w43/public/data/roads.json')).segments, near=(x,z)=>{let m=9,v=[0,0];for(const s of r){const p=s.p;for(let i=0;i+3<p.length;i+=2){const ax=p[i]/10,az=-p[i+1]/10,bx=p[i+2]/10,bz=-p[i+3]/10;if(Math.abs(ax-x)>60)continue;const dx=bx-ax,dz=bz-az,t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz||1))),q=[x-ax-dx*t,z-az-dz*t],l=Math.hypot(...q),d=l-1;if(d<m){m=d;v=q.map(n=>n/(l||1));}}}return[m,v];};
const out=[];
for(const {x:X,z:Z,wide,h} of GARDEN_PLAY_SHRUBS){let x=X,z=Z;for(let k=0;k<30;k++){const[m,v]=near(x,z);if(m>=wide*0.42)break;x+=v[0]*0.1;z+=v[1]*0.1;}
 const [m]=near(x,z);if(m<wide*0.36||Math.hypot(x-X,z-Z)>1.6){console.error('dropped',X.toFixed(1),Z.toFixed(1),m.toFixed(2));continue;}
 if(out.some(o=>Math.hypot(o[0]-x,o[1]-z)<0.3*(o[2]+wide))){console.error('too near another',x.toFixed(1),z.toFixed(1));continue;}
 out.push([x,z,wide,h].map(n=>+n.toFixed(1)));}
fs.writeFileSync('shrubs.json',JSON.stringify(out));console.log(out.length);
