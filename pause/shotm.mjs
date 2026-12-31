// node shot.mjs <distDir> <outDir> <quality> name:x,y,z:tx,ty,tz[:t] ...   (y above the ground)
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import {createRequire} from 'node:module'; import {execSync} from 'node:child_process';
const [dist,out,quality,...cams]=process.argv.slice(2); fs.mkdirSync(out,{recursive:true});
const T={'.html':'text/html','.js':'text/javascript','.json':'application/json','.css':'text/css','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml'};
const srv=http.createServer((q,r)=>{const f=path.join(dist,decodeURIComponent(q.url.split('?')[0]).replace(/\/$/,'/index.html'));fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return;}r.writeHead(200,{'content-type':T[path.extname(f)]??'application/octet-stream'});r.end(d);});});
await new Promise(r=>srv.listen(0,r)); const port=srv.address().port;
const pw=createRequire(execSync('npm root -g').toString().trim()+'/')('playwright');
const {paceFrames,screenshot}=await import('/home/user/gothenburg-3d/tests/lib/frames.mjs');
const b=await pw.chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const parsed=cams.map(c=>{const [n,p,l,t='14']=c.split(':');return {n,p:p.split(',').map(Number),l:l.split(',').map(Number),t};});
const by=new Map();for(const c of parsed){const k=c.t;(by.get(k)??by.set(k,[]).get(k)).push(c);}
let bad=0;
for(const [t,list] of by){
 const page=await b.newPage({viewport:{width:1280,height:720}}); const errs=[];
 page.on('console',m=>m.type()==='error'&&errs.push(m.text()));page.on('pageerror',e=>errs.push(String(e)));page.on('console',m=>/no building|worker/.test(m.text())&&errs.push(m.text()));
 await paceFrames(page);
 const {p:[x,,z]}=list[0]; const q=quality==='cinematic'?'&quality=cinematic':'';
 await page.goto(`http://localhost:${port}/?ride&x=${x}&z=${z}&t=${t}${q}`);
 await page.waitForFunction(()=>window.__game?.ready,null,{timeout:500000});
 console.log(t,'ready',await page.evaluate(()=>[window.__game.ctx.timings.ready,JSON.stringify(window.__game.errors),window.__game.ctx.stats.landmarkBuildingsTriangles]));
 await page.evaluate(()=>{const {ctx}=window.__game;for(const e of document.querySelectorAll('body > *:not(canvas)'))if(!e.querySelector?.('canvas')||e.id!=='app')e.style.visibility='hidden';for(const c of document.querySelectorAll('canvas'))if(c.width>900)c.style.visibility='visible';
  const up=ctx._update;const set=()=>{const c=window.__cam;if(!c)return;if(c.p[1]>0&&ctx.mode!=='fly'){ctx.mode='fly';ctx.fly.still=true;ctx.player.model.visible=false;}const g=ctx.heightAt(c.p[0],c.p[2]);ctx.camera.position.set(c.p[0],g+c.p[1],c.p[2]);ctx.camera.lookAt(c.l[0],ctx.heightAt(c.l[0],c.l[2])+c.l[1],c.l[2]);ctx.camera.updateMatrixWorld();};ctx._update=(dt)=>{set();up(dt);set();};});
 await page.evaluate(({p,l})=>{window.__game.land(p[0],p[2]);window.__cam={p,l};},list[0]); await page.waitForFunction(()=>window.__game.ctx.trees,null,{timeout:420000}); await page.waitForFunction(()=>window.__game.ctx.seating?.done,null,{timeout:150000,polling:1000}).catch(()=>console.log('no seating')); await page.waitForTimeout(25000); console.log('trees',await page.evaluate(()=>window.__game.ctx.stats.trees+' '+JSON.stringify([window.__game.ctx.stats.treesMeet,window.__game.ctx.stats.treesGrown,window.__game.ctx.stats.treesMs])));
 console.log(await page.evaluate(()=>{const {ctx}=window.__game;return JSON.stringify([ctx.stats.outskirts,window.__game.errors,ctx.renderer.info.render])}));if(0)console.log(await page.evaluate(()=>{const {ctx}=window.__game;return JSON.stringify(ctx.trees.list.filter(t=>Math.hypot(t.x+1745.6,t.z-915.6)<25).map(t=>[+t.x.toFixed(1),+t.z.toFixed(1),t.sp,t.form,t.s,t.wide,t.sunk,t.tint]))}));for(const c of list){ await page.evaluate(({p,l})=>{window.__game.land(p[0],p[2]);window.__cam={p,l};},c);
  await page.waitForTimeout(+(process.env.WAIT??(quality==="cinematic"?9000:4000))); await screenshot(page,{path:`${out}/${c.n}.png`,timeout:120000}); console.log(c.n, await page.evaluate(()=>{const {ctx}=window.__game,s=ctx.stats,a=[];const gl=ctx.renderer.getContext();const px=new Uint8Array(4);for(let i=0;i<7;i++){const t0=performance.now();ctx.renderer.render(ctx.scene,ctx.camera);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);a.push(performance.now()-t0);}a.sort((x,y)=>x-y);return JSON.stringify({above:s.treesAbove,far:s.treesFar,tri:ctx.renderer.info.render.triangles,ms:Math.round(a[3]),fog:Math.round(ctx.scene.fog.far)});})); }
 if(errs.length){bad=1;console.log('ERR',errs.slice(0,8));} await page.close();
}
await b.close();srv.close();process.exit(bad);
