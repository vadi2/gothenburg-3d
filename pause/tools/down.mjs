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
if (process.env.DUMP) writeFileSync(process.env.DUMP, await page.evaluate(()=>JSON.stringify({mapped:window.__game.ctx.stats.treesMapped,list:window.__game.ctx.trees.list.map((t)=>[+t.x.toFixed(1),+t.z.toFixed(1),t.sp,+t.s.toFixed(2),+t.wide.toFixed(2),+(t.sunk||0).toFixed(1),+(t.high||0)])})));

for (const v of views) console.log(v.name, await page.evaluate((v)=>{ const {ctx}=window.__game,{THREE,scene}=ctx; const R=new THREE.Raycaster(); R.layers.enableAll(); R.set(new THREE.Vector3(v.x,ctx.heightAt(v.x,v.z)+(v.up??1),v.z),new THREE.Vector3(0,-1,0)); R.far=3;
 return R.intersectObjects(scene.children,true).map((h)=>[h.object.name,h.object.material?.name,h.object.material?.type,h.object.renderOrder,+(h.point.y-ctx.heightAt(v.x,v.z)).toFixed(3),(()=>{const a=h.object.geometry.attributes,f=h.face,c=(n)=>a[n]&&[...Array(a[n].itemSize)].map((_,k)=>+a[n].getComponent(f.a,k).toFixed(3)); return ['color','normal','court','paint'].map((n)=>n+':'+c(n)).join(' ')})()].join(' | ')).join('\n   '); },v));
await b.close(); srv.kill();
