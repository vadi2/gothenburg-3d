// node shoot.mjs OUTDIR views.json [quality]   views: [{name,x,z,yaw,up,pitch,fov} | {name,top:[x0,z0,x1,z1]}] yaw in game degrees (0=north, 90=east), up m above ground
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs'; import { spawn } from 'node:child_process'; import { createRequire } from 'node:module';
process.chdir(process.env.ROOT??'/home/user/gothenburg-3d');
const R='/home/user/gothenburg-3d/tests/lib/frames.mjs'; const { startUndrawn, paceFrames, hurry } = await import(R);
let pw; try { pw = createRequire('/home/user/gothenburg-3d/')('playwright'); } catch { const { execSync } = await import('node:child_process'); pw = createRequire(execSync('npm root -g').toString().trim()+'/')('playwright'); }
const [out, vf, q='standard'] = process.argv.slice(2); mkdirSync(out,{recursive:true}); const views = JSON.parse(readFileSync(vf));
const port = 7000+Math.floor(Math.random()*1000), srv = spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--port',String(port),'--strictPort'],{stdio:'pipe'}); srv.stderr.on('data',(d)=>console.log('SRV',String(d)));
await new Promise((r)=>srv.stdout.on('data',(d)=>String(d).includes(String(port))&&r()));
const b = await pw.chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const page = await b.newPage({viewport:{width:1280,height:720}}), t0=Date.now(), errs=[]; page.on('console',(m)=>m.text().startsWith('PICK')&&console.log(m.text())); page.on('pageerror',(e)=>errs.push(String(e)));
await page.addInitScript(()=>{ window.requestAnimationFrame=(f)=>(String(f).length>40?0:setTimeout(()=>f(performance.now()),4)); }); await startUndrawn(page);
const v0=views[0]; const cx=v0.top?(v0.top[0]+v0.top[2])/2:v0.x, cz=v0.top?(v0.top[1]+v0.top[3])/2:v0.z;
await page.goto(`http://localhost:${port}/?ride&x=${cx}&z=${cz}&t=14&quality=${q}`);
await page.waitForFunction(()=>window.__game?.ready,null,{timeout:420000,polling:200}); await hurry(page,true);
await page.evaluate(async()=>{ const {ctx}=window.__game; for(let quiet=0,seen=0;quiet<200||!ctx.trees;){ ctx._update(0.05); const n=ctx.posts.length; if(n!==seen){seen=n;quiet=0}else quiet++; await new Promise((r)=>setTimeout(r,0)); } });
console.log('materials', await page.evaluate(async()=>{ const {ctx}=window.__game; for(let i=0;i<600&&!ctx.stats.materials;i++){ ctx._update(0.02); await new Promise((r)=>setTimeout(r,30)); } for(let i=0;i<30;i++) ctx._update(0.05); return ctx.stats.materials; }));
console.log('loaded',Date.now()-t0);
if(process.env.STAT) console.log(await page.evaluate((k)=>JSON.stringify(k.split(',').map((q)=>window.__game.ctx.stats[q])),process.env.STAT), await page.evaluate(()=>JSON.stringify(window.__game.errors)));
if (process.env.GRAVES) console.log('graves', await page.evaluate(()=>{const c=window.__game.ctx,p=c.posts.find((q)=>q.kind==='grave');return JSON.stringify([c.stats.graves,p&&p.items.filter((g)=>g.x>0).length])}));
if (process.env.EV) console.log(await page.evaluate(process.env.EV)); if (process.env.DUMP) writeFileSync(process.env.DUMP, await page.evaluate(()=>JSON.stringify({mapped:window.__game.ctx.stats.treesMapped,list:window.__game.ctx.trees.list.map((t)=>[+t.x.toFixed(1),+t.z.toFixed(1),t.sp,+t.s.toFixed(2),+t.wide.toFixed(2),+(t.sunk||0).toFixed(1),+(t.high||0)])})));
for (const v of views) { const t1=Date.now();
  const size=v.top?{width:Math.round(1000*Math.min(1,(v.top[2]-v.top[0])/(v.top[3]-v.top[1]))),height:Math.round(1000*Math.min(1,(v.top[3]-v.top[1])/(v.top[2]-v.top[0])))}:{width:1280,height:720};
  await page.setViewportSize(size);
  const png = await page.evaluate(async({v,size})=>{ const {ctx}=window.__game,{THREE,camera,renderer,scene}=ctx; ctx.mode='shot'; const p=v.top?[(v.top[0]+v.top[2])/2,(v.top[1]+v.top[3])/2]:[v.x,v.z];
    renderer.setPixelRatio?.(1); renderer.setSize(size.width,size.height); camera.aspect=size.width/size.height;
    const place=()=>{ if(v.top){ const h=v.h??900; camera.fov=2*Math.atan((v.top[3]-v.top[1])/2/h)*180/Math.PI; camera.position.set(p[0],h+ctx.heightAt(...p),p[1]); camera.up.set(0,0,-1); camera.lookAt(p[0],0,p[1]); camera.near=50; camera.far=4000; }
      else { camera.up.set(0,1,0); camera.fov=v.fov??60; camera.near=0.1; camera.far=3000; camera.position.set(v.x,ctx.heightAt(v.x,v.z)+(v.up??1.7),v.z); const a=v.yaw*Math.PI/180,q=(v.pitch??0)*Math.PI/180; camera.lookAt(camera.position.x+Math.sin(a)*Math.cos(q),camera.position.y+Math.sin(q),camera.position.z-Math.cos(a)*Math.cos(q)); }
      camera.updateProjectionMatrix(); camera.updateMatrixWorld(); };
    ctx.player.position?.set(p[0],ctx.heightAt(...p),p[1]);
    for(let i=0;i<(v.steps??60);i++){ place(); ctx._update(0.05); if(i%10===0) await new Promise((r)=>setTimeout(r,0)); }
    place(); if(v.top&&scene.fog){ scene.fog.near=1e5; scene.fog.far=2e5; }
    if(v.pick){ const R=new THREE.Raycaster(); for(let u=-0.45;u<0.5;u+=0.004) { R.setFromCamera(new THREE.Vector2(u,0.5),camera); if(!R.intersectObjects(scene.children,true).some(h=>h.distance<60)) continue; console.log('PICK',u,JSON.stringify(R.intersectObjects(scene.children,true).slice(0,3).map(h=>[h.object.name||h.object.parent?.name,+h.distance.toFixed(1),+h.point.x.toFixed(1),+h.point.z.toFixed(1),h.instanceId]))); } }
    const real=window.__render; renderer.render=real; renderer.setRenderTarget(null); real.call(renderer,scene,camera); const u=renderer.domElement.toDataURL('image/png'); window.__tri=[renderer.info.render.triangles,renderer.info.render.calls]; return u; },{v,size});
  (await import('node:fs')).writeFileSync(`${out}/${v.name}.png`,Buffer.from(png.split(',')[1],'base64')); console.log(v.name,Date.now()-t1,await page.evaluate(()=>String(window.__tri))); }
if(errs.length) console.log('ERR',errs.slice(0,5)); await b.close(); srv.kill();
