// node shot.mjs outPrefix "x,z,h,yaw,pitch[,fov]" ... ; yaw: compass degrees 0=N 90=E; h above ground
import { spawn, execSync } from 'node:child_process';
import { createRequire } from 'node:module';
const R=process.cwd();
const { drawOnce, paceFrames, screenshot, startUndrawn } = await import(R+'/tests/lib/frames.mjs');
const pw=createRequire(execSync('npm root -g').toString().trim()+'/')('playwright');
const [,,out,...views]=process.argv;
const PORT=7000+Math.floor(Math.random()*1000);
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--port',String(PORT),'--strictPort'],{stdio:'pipe'});
await new Promise(r=>server.stdout.on('data',d=>String(d).includes(PORT)&&r()));
const b=await pw.chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
try{
 const p=await b.newPage({viewport:{width:1100,height:640}});
 await paceFrames(p); await startUndrawn(p);
 p.on("console",m=>m.type()==="error"&&console.log("ERR",m.text().slice(0,900)));
 const [x,z]=views[0].split(',');
 await p.goto(`http://localhost:${PORT}/?t=14&ride&x=${x}&z=${z}${process.env.Q||''}`);
 await p.waitForFunction(()=>window.__game?.ready,null,{timeout:420000});
 await p.waitForTimeout(2500);
 for(const [i,v] of views.entries()){
  const [x,z,h,yaw,pitch,fov]=v.split(',').map(Number);
  await p.evaluate(([x,z,h,yaw,pitch,fov])=>{const g=window.__game,c=g.ctx.camera;
   g.land?.(x+4,z+4);
   if(!g.__orig){g.__orig=1;}
   const set=()=>{const y=g.ctx.heightAt(x,z)+h,a=yaw*Math.PI/180,q=pitch*Math.PI/180;c.position.set(x,y,z);c.lookAt(x+Math.sin(a)*Math.cos(q),y+Math.sin(q),z-Math.cos(a)*Math.cos(q));if(fov){c.fov=fov;c.updateProjectionMatrix();}c.updateMatrixWorld();};
   window.__set=set; set();
   if(!window.__hook){window.__hook=1;g.ctx.onUpdate(()=>window.__set());const r=g.ctx.renderer.render.bind(g.ctx.renderer);g.ctx.renderer.render=(s,cam)=>{if(cam===c)window.__set();return r(s,cam);};}
  },[x,z,h,yaw,pitch,fov||60]);
  await p.waitForTimeout(700); await drawOnce(p);
  await p.addStyleTag({content:'body>*:not(canvas):not(:has(canvas)){visibility:hidden!important}'});
  await screenshot(p,{path:`${out}${i}.png`}); console.log(i,v);
 }
 console.log(JSON.stringify(await p.evaluate(()=>window.__game.errors)));
}catch(e){console.error(e)}
await b.close(); server.kill();
