// node solo.mjs rounds dist.. : one load at a time: ready ms, peak browser memory (MB), draw calls/triangles at the gate
import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import{execSync}from'node:child_process';import{createRequire}from'node:module';
const {chromium}=createRequire(execSync('npm root -g').toString().trim()+'/')('playwright');
const [,,n,...D]=process.argv,T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json'};
const rss=()=>+execSync("ps -eo rss,comm | awk '/chrome/{s+=$1}END{print int(s/1024)}'").toString();
for(let i=0;i<n;i++)for(const d of i%2?[...D].reverse():D){
 const s=http.createServer((q,r)=>{const p=path.join(d,decodeURI(q.url.split('?')[0]).replace(/\/$/,'/index.html'));if(!fs.existsSync(p)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[path.extname(p)]||'application/octet-stream'});fs.createReadStream(p).pipe(r)}).listen(0);await new Promise(r=>s.once('listening',r));
 const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),g=await b.newPage({viewport:{width:640,height:360}});let peak=0;const t=setInterval(()=>{peak=Math.max(peak,rss())},700);
 await g.addInitScript(()=>{window.requestAnimationFrame=()=>0});
 try{await g.goto(`http://localhost:${s.address().port}/?ride&x=0&z=0`);await g.waitForFunction(()=>window.__game?.ready,null,{timeout:200000,polling:100});
 const o=await g.evaluate(()=>{const{ctx,land}=__game,out=[];for(const[x,z]of[[350,449],[366,428]]){land(x,z);for(let i=0;i<20;i++)ctx._update(.05);ctx.renderer.render(ctx.scene,ctx.camera);const{calls,triangles}=ctx.renderer.info.render;out.push([calls,triangles])}return{ready:Math.round(ctx.timings.ready),out,errors:__game.errors.length}});
 console.log(path.basename(d),JSON.stringify(o),'peak',peak)}catch(e){console.log(path.basename(d),String(e).slice(0,120),'peak',peak)}
 clearInterval(t);await b.close();s.close()}
