// node walk.mjs tag from to t  <stations.json>
import fs from 'fs';import {open} from './city.mjs';import {execFileSync} from 'child_process';
const P='/tmp/claude-0/s/598194872503/scratchpad';const [tag,port,from,to,t,file]=process.argv.slice(2);
const st=JSON.parse(fs.readFileSync(file)).slice(+from,+to);const c=await open(P+'/'+(process.env.D||'wdist'),+port,{q:process.env.Q||'standard',t:+t,x:st[0].x,z:st[0].z});const d=`${P}/walk/${tag}`;fs.mkdirSync(d,{recursive:true});
const t0=Date.now();
for(let i=0;i<st.length;i++){const s=st[i],k=+from+i;await c.at(s.x,s.z);const vs=[[s.deg,3,70],[s.deg+90,12,78],[s.deg+180,3,70],[s.deg+270,12,78]];
 for(let j=0;j<4;j++)fs.writeFileSync(`${d}/${String(k).padStart(4,'0')}_${j}.jpg`,await c.view({x:s.x,z:s.z,deg:vs[j][0]%360,pitch:vs[j][1],fov:vs[j][2]}));
 if(i%10==9)console.log(k,((Date.now()-t0)/1000/(i+1)).toFixed(1)+' s each')}
await c.close();
