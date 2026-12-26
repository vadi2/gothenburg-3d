import { createRequire } from 'node:module'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
import { execSync } from 'node:child_process';
const pw = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
const dir=process.argv[2];
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json'};
const srv=http.createServer((q,r)=>{const f=path.join(dir,q.url.split('?')[0].replace(/\/$/,'/index.html'));if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)}).listen(0);
await new Promise(r=>srv.once('listening',r));
const b=await pw.chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:1100,height:620}});p.on('pageerror',e=>console.log(String(e)));p.on('console',m=>['error','warning'].includes(m.type())&&console.log(m.text().slice(0,900)));
await p.goto(`http://localhost:${srv.address().port}/?ride&t=19.25&x=-1470&z=-660`);await p.waitForFunction(()=>window.__game?.ready,null,{timeout:150000});await p.waitForFunction(()=>window.__game.ctx.trees,null,{timeout:120000});await p.evaluate(()=>new Promise(r=>{const i=setInterval(()=>{if(window.__game.ctx.stats.materials){clearInterval(i);setTimeout(r,2500)}},500);setTimeout(r,90000)}));console.log(await p.evaluate(()=>JSON.stringify([window.__game.ctx.stats.materials,window.__game.ctx.timings.materials])));console.log('ring',await p.evaluate(()=>new Promise(r=>{const i=setInterval(()=>{const c=window.__game.ctx,s=c.stats;if(s.outskirts||s.later?.failed){clearInterval(i);setTimeout(()=>r(JSON.stringify([s.outskirts,s.later,c.timings])),4000)}},500);setTimeout(()=>r('timeout'),200000)})));const E=process.argv[5];if(E)console.log(await p.evaluate(E));
// camera views: eye relative to ground, look-at relative to ground
const V=JSON.parse(process.argv[3]);
fs.mkdirSync(process.argv[4],{recursive:true});
for(const [n,v] of Object.entries(V)){
 await p.evaluate((v)=>{const c=window.__game.ctx;c.mode='x';const h=(x,z)=>c.heightAt(x,z);c.player.position.set(v[3],h(v[3],v[5]),v[5]);c.camera.position.set(v[0],h(v[0],v[2])+v[1],v[2]);c.camera.lookAt(v[3],h(v[3],v[5])+v[4],v[5]);},v);
 await p.waitForTimeout(6000);console.log(await p.evaluate(process.argv[6],0));await p.waitForTimeout(1200);await p.screenshot({timeout:240000,path:`${process.argv[4]}/${n}.png`});}

await b.close();srv.close();