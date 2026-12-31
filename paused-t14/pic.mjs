// node pic.mjs distdir prefix quality name:camx,camz,h:tox,toz ...
const S=process.env.S;const F=await import(S+'/w50/tests/lib/frames.mjs');import {spawn,execSync} from 'node:child_process';import {createRequire} from 'node:module';import {writeFileSync} from 'node:fs';
const pw=createRequire(execSync('npm root -g').toString().trim()+'/')('playwright');const port=7411;const [dist,pre,q,...views]=process.argv.slice(2);
const sv=spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--outDir',dist,'--port',port,'--strictPort','--bypass-lock'],{stdio:'pipe'});await new Promise(r=>sv.stdout.on('data',d=>String(d).includes(port)&&r()));
const b=await pw.chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const page=await b.newPage({viewport:{width:1280,height:720}});page.on('console',m=>m.type()==='log'&&console.log(m.text().slice(0,120)));page.on('pageerror',e=>console.log('ERR',String(e).slice(0,200)));
for(const v of views){const[name,c,t]=v.split(':'),[cx,cz,h]=c.split(',').map(Number),[tx,tz]=t.split(',').map(Number);
await F.startUndrawn(page);await page.goto(`http://localhost:${port}/?ride&x=${cx}&z=${cz}&t=13&quality=${q}`);await F.gameReady(page);
const u=await page.evaluate(async([cx,cz,h,tx,tz])=>{const{ctx}=window.__game;window.requestAnimationFrame=()=>0;await new Promise(q=>setTimeout(q,300));const g=ctx.groundAt??ctx.heightAt;
let found='';for(let i=0;i<9000&&!found;i++){ctx._update(.05);if(i%10===0)await new Promise(q=>setTimeout(q,1));if(i<60)continue;
const vs=ctx.traffic.vehicles.filter(v=>v.heading!==null&&Math.hypot(v.x-tx,v.z-tz)<(window.__R??22));
if(cx<-1300){for(const v of vs)for(const o of vs)if(v.looks<o.looks&&v.lane!==o.lane&&v.lane.to===o.lane.to&&v.lane.to.out.length===1){const d=Math.hypot(v.x-o.x,v.z-o.z);const m=v.lane.to.zip?(d<16):d<3.2;if(m&&Math.abs(v.x+1392)<14&&!vs.some(w=>w.type.length>6)&&vs.filter(w=>w.speed>1).length>2)found=v.type.name+'/'+o.type.name+' '+d.toFixed(1)}}
else for(const v of vs)if(Math.abs(v.heading)<.5&&v.type.length>4&&Math.abs(v.z-3196.5)<1.2&&Math.abs(v.x+985)<4)found=v.type.name+' '+v.x.toFixed(1)}console.log(found);window.__found=found;
const c=ctx.camera;for(let i=0;i<40;i++){c.position.set(cx,g(cx,cz)+h,cz);c.lookAt(tx,g(tx,tz)+.8,tz);c.updateMatrixWorld(true);ctx._updateDraw?.();ctx._update(.001);await new Promise(q=>setTimeout(q,10))}
c.position.set(cx,g(cx,cz)+h,cz);c.lookAt(tx,g(tx,tz)+.8,tz);c.updateMatrixWorld(true);ctx._updateDraw?.();ctx.renderer.render=window.__render;ctx.renderer.render(ctx.scene,c);return ctx.renderer.domElement.toDataURL('image/png')},[cx,cz,h,tx,tz]);
writeFileSync(`${pre}-${name}.png`,Buffer.from(u.split(',')[1],'base64'));console.log(name)}
await b.close();sv.kill();process.exit(0)
