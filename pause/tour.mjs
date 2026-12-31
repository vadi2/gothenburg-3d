// node tour.mjs <build> <standard|cinematic> <secs per leg>: rides, flies and lands all over with the real loop, drawing switched off; prints the recorder's stutters
import {open} from './lib.mjs';import {writeFileSync} from 'node:fs';
const [,,b,q='standard',secs='45',only='']=process.argv;const g=await open('builds/'+b,`quality=${q}&lang=en${only}`,{width:640,height:360}),p=g.page;
p.on('console',m=>{if(m.text().startsWith('@'))console.log(m.text())});
await p.evaluate(()=>{const P=WebGL2RenderingContext.prototype;for(const n of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced'])P[n]=()=>{};});
const all=[];let seen=0;
const take=async(leg)=>{const r=await p.evaluate(()=>__game.stutters());const fresh=r.last.slice(Math.max(0,r.last.length-(r.count-seen)));seen=r.count;for(const s of fresh){all.push({leg,...s});console.log(leg.padEnd(11),s.cause.padEnd(22),`${s.ms}/${s.usual}`.padEnd(12),`u${s.update} d${s.draw} r${s.rest}`.padEnd(24),JSON.stringify(s.features),'spare',s.spare,JSON.stringify(s.new),s.garbage?'GC':'',s.scripts.join(';').slice(0,120),`(${s.x},${s.z}) ${s.speed}km/h ${s.clock}`,s.files.join(','))}return r};
const wait=ms=>p.waitForTimeout(ms);
await p.evaluate(()=>{window.__steer=()=>{const {ctx,player:P}=__game,q=P.position;if(ctx.mode==='ride'){P.autopilot??={throttle:1,steer:0,boost:true};const a=ctx.nearestRoad(q.x+Math.sin(P.heading)*9,q.z+Math.cos(P.heading)*9,14,x=>x.cls!=='steps'&&!x.level);if(a){const e=Math.atan2(a.x-q.x,a.z-q.z)-P.heading;P.autopilot.steer=Math.max(-1,Math.min(1,2*Math.atan2(Math.sin(e),Math.cos(e))))}else P.autopilot.steer=1;if(P.speed<1&&++window.__stuck>40){window.__stuck=0;P.spawnOnRoad(q.x+60,q.z+60,Math.random()*6)}else if(P.speed>=1)window.__stuck=0}};window.__stuck=0;setInterval(window.__steer,50)});
await wait(8000);await take('air');
console.log(await p.evaluate(()=>{const n=1e6,a=performance.now();for(let i=0;i<n;i++)performance.now();return 'performance.now '+((performance.now()-a)/n*1000).toFixed(3)+' µs, updaters '+__game.ctx._owners.length+' nameless '+__game.ctx._owners.filter(o=>o==='other').length}));const legs=[['Avenyn',545,800],['Haga',-620,966],['Majorna',-1900,1700],['Lindholmen',-1500,-700],['Gamlestaden',2500,-2300],['Orgryte',2400,1500],['Hisingen',-3500,-1500],['Guldheden',300,2400],['Centrum',0,0],['Hogsbo',-1700,3300]];
let first=true;for(const [n,x,z] of legs){await p.evaluate(([x,z])=>__game.ctx.land(x,z),[x,z]);await p.waitForFunction(()=>__game.ctx.mode==='ride',null,{timeout:60000,polling:300});await wait(+secs*1000);const r=await take(n);
 if(process.env.FLY!=='0'){await p.keyboard.press('KeyF');await wait(6000);await take('up '+n)}}
const r=await p.evaluate(()=>{const {last,worst,...s}=__game.stutters();return s});console.log(JSON.stringify(r,null,1));console.log(g.errs.slice(0,5).join('\n'));
writeFileSync(`tour-${b}-${q}.json`,JSON.stringify(all));await g.close();process.exit()
