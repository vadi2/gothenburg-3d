// node see.mjs list.json tag port [t] [dist] : list = [{n, tx,tz,ty?, cams:[[x,z,up?,fov?],...]}]  -> see/<tag>_NN.jpg, 3 places x 2..3 cams
import fs from 'fs';import {open} from './city.mjs';
const P='/tmp/claude-0/s/598194872503/scratchpad';const [file,tag,port,t=14,dist='ndist']=process.argv.slice(2);
const L=JSON.parse(fs.readFileSync(file));const c=await open(`${P}/${dist}`,+port,{q:process.env.Q||'standard',t:+t,w:800,h:450,x:L[0].cams[0][0],z:L[0].cams[0][1]});fs.mkdirSync(`${P}/see/${tag}`,{recursive:true});
for(let i=0;i<L.length;i++){const s=L[i];for(let j=0;j<s.cams.length;j++){const [x,z,up=1.7,fov=50]=s.cams[j];if(j==0||Math.hypot(x-s.cams[0][0],z-s.cams[0][1])>25)await c.at(x,z,+t);
 const [g,gt,bl]=await c.p.evaluate(([x,z,a,b])=>{const k=window.__game.ctx;const f=(x,z)=>k.groundAt?.(x,z)??k.heightAt(x,z);return[f(x,z),f(a,b),!!k.blockedAt(x,z)]},[x,z,s.tx,s.tz]);
 const D=Math.hypot(s.tx-x,s.tz-z),deg=Math.atan2(s.tx-x,-(s.tz-z))*180/Math.PI,pitch=Math.atan2(gt+(s.ty??1.8)-g-up,D)*180/Math.PI;
 fs.writeFileSync(`${P}/see/${tag}/${String(i).padStart(2,'0')}_${j}.jpg`,await c.view({x,z,deg,pitch,fov,up}));console.log(i,j,s.n,'ground',g.toFixed(2),'target ground',gt.toFixed(2),bl?'BLOCKED':'')}}
await c.close();
