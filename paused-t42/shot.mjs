// node shot.mjs DIST OUTPREFIX "name:x,y,z,tx,ty,tz[,fov]" ...   y/ty relative to the ground
import { spawn, execSync } from 'node:child_process'; import { createRequire } from 'node:module';
const R='/home/user/gothenburg-3d/';const {hurry}=await import(R+'tests/lib/frames.mjs');
const pw=createRequire(execSync('npm root -g').toString().trim()+'/')('playwright');
const [dist,pre,...cams]=process.argv.slice(2),port=7000+Math.floor(Math.random()*1000);
const q=process.env.Q||'', only=process.env.ONLY?`&only=${process.env.ONLY}`:'';
const sv=spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--outDir',dist,'--port',String(port),'--strictPort','--bypass-lock'],{stdio:'pipe',cwd:R});
await new Promise(r=>sv.stdout.on('data',d=>String(d).includes(String(port))&&r()));
const b=await pw.chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
try{
 const page=await b.newPage({viewport:{width:1280,height:720}});
 page.on('pageerror',e=>console.log('ERR',String(e)));page.on('console',m=>m.type()==='error'&&console.log('CE',m.text()));
 const P=cams.map(c=>{const i=c.indexOf(':');return{n:c.slice(0,i),v:c.slice(i+1).split(',').map(Number)}});
 await page.addInitScript(()=>{window.requestAnimationFrame=()=>0;});
 await page.goto(`http://localhost:${port}/?ride&x=${P[0].v[0]}&z=${P[0].v[2]}&t=${process.env.TT||14}${q}${only}`);
 await page.waitForFunction(()=>window.__game?.ready,null,{timeout:540000,polling:200});
 await page.addStyleTag({content:'body>*:not(canvas){visibility:hidden!important}canvas{visibility:visible!important}'});
 for(const {n,v} of P){
  await hurry(page,true);
  await page.evaluate(async([x,y,z,tx,ty,tz,f])=>{const g=window.__game,c=g.ctx,cam=c.camera;
   window.__cam=()=>{cam.position.set(x,c.heightAt(x,z)+y,z);cam.lookAt(tx,c.heightAt(tx,tz)+ty,tz);if(cam.fov!==(f||60)){cam.fov=f||60;cam.updateProjectionMatrix();}cam.updateMatrixWorld();};
   if(!window.__hook){window.__hook=1;c.onUpdate(()=>window.__cam());}
   g.land?.(x,z);
   for(let i=0;i<(window.__n?160:9000)&&!(i>500&&!window.__n&&c.stats.yards);i++){c._update(0.05);if(i%10===0)await new Promise(r=>setTimeout(r,0));}window.__n=1;
  },v);
  await hurry(page,false);
  const u=await page.evaluate(()=>{const c=window.__game.ctx;c._update(0.016);window.__cam();for(let i=0;i<2;i++)c.renderer.render(c.scene,c.camera);return c.renderer.domElement.toDataURL('image/jpeg',0.9);});
  (await import('node:fs')).writeFileSync(`${pre}${n}.jpg`,Buffer.from(u.split(',')[1],'base64'));console.log(n);
 }
 console.log(JSON.stringify(await page.evaluate(()=>({e:window.__game.errors,ready:window.__game.ctx.timings.ready}))));
}finally{await b.close();sv.kill();}
