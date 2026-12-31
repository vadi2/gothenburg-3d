// usage: node shots.mjs outdir name:x:y(north):z-height:lookx:looky:lookh ...
import {spawn} from 'node:child_process';import {createRequire} from 'node:module';import {mkdirSync} from 'node:fs';
const pw=createRequire(import.meta.url)('/'+(process.env.PWROOT||'opt/node22/lib/node_modules')+'/playwright');
const [out,...v]=process.argv.slice(2);mkdirSync(out,{recursive:true});const P=5200+Math.floor(Math.random()*5000);
const s=spawn('python3',['-m','http.server',String(P),'-d',process.env.DIST||'dist'],{stdio:'ignore'});await new Promise(r=>setTimeout(r,700));
const b=await pw.chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
try{const p=await b.newPage({viewport:{width:1100,height:620}});
p.on('console',m=>(m.type()!='log'||/timings/.test(m.text()))&&console.log(m.text().slice(0,1500)));p.on('pageerror',e=>console.log(String(e)));
p.setDefaultTimeout(240000);await p.addInitScript(()=>{try{localStorage.setItem("gothenburg3d.keepCinematic","1")}catch{}});await p.goto(`http://localhost:${P}/?ride&x=0&z=0${process.env.Q||''}`);await p.waitForFunction(()=>window.__game?.ready,null,{timeout:300000});
await p.waitForFunction(()=>{const c=window.__game.ctx;return c.timings.materials||c.stats.later?.failed},null,{timeout:+(process.env.WAIT||450000)});
console.log('photos',await p.evaluate(()=>new Promise(r=>{const c=window.__game.ctx;let t=0;c.onUpdate(d=>{t+=d;if(t>1.1)r(c.stats.materials+' '+JSON.stringify(c.stats.later))})})));
for(const a of v){const [n,...c]=a.split(':');const q=c.map(Number);
await p.evaluate(q=>{const g=window.__game,c=g.ctx.camera;g.ctx.mode='shot';
 let [x,y,h,lx,ly,lh]=q;if(q.length==2){g.land(x,-y);g.ctx.mode='ride';return}
 g.player.position.set(x,0,-y);g.ctx.mode='shot';c.position.set(x,h+g.ctx.heightAt(x,-y),-y);c.lookAt(lx,lh+g.ctx.heightAt(lx,-ly),-ly)},q);
await p.waitForTimeout(1500);await p.screenshot({path:`${out}/${n}.png`,timeout:240000})}}finally{await b.close();s.kill()}
