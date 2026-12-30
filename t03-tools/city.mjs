// Opens the finished city for looking: await open(dist, port, {w,h,q}) -> {p, close, shot(list)}
import {createRequire} from 'module';import {spawn} from 'child_process';
const pw=createRequire('/home/user/gothenburg-3d/')('playwright');
export async function open(dist,port,{w=720,h=405,q='standard',t=14,x=0,z=0}={}){
 const sv=spawn('npx',['vite','preview','--outDir',dist,'--port',String(port),'--strictPort','--bypass-lock'],{cwd:'/home/user/gothenburg-3d',detached:true});
 await new Promise((r,no)=>{sv.stdout.on('data',d=>String(d).includes(String(port))&&r());sv.on('exit',c=>no(new Error('preview server ended, port '+port+' in use?')))});
 const b=await pw.chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await b.newPage({viewport:{width:w,height:h}});p.on('pageerror',e=>console.log('ERR',e.message));
 await p.goto(`http://localhost:${port}/?ride&quality=${q}&t=${t}&x=${x}&z=${z}`);
 await p.waitForFunction(()=>window.__game?.ready,null,{timeout:600000,polling:500});
 await p.evaluate(()=>{const g=window.__game;window.requestAnimationFrame=()=>0;g.ctx.renderer.setAnimationLoop(null);
  const now=performance.now.bind(performance),from=now();performance.now=()=>from+(now()-from)/20;
  window.__at=async(x,z,t)=>{const c=g.ctx;if(t!==undefined)c.sky.setTime(t);g.player.autopilot=null;g.land(x,z);for(let i=0;i<50;i++){c._update(1/20);if(i%5==4)await new Promise(r=>setTimeout(r))}for(let i=0;i<30;i++){await new Promise(r=>setTimeout(r,50));c._update(1/20)}g.player.model.visible=false};
  window.__view=(v)=>{const c=g.ctx,cam=c.camera,y=v.abs??((c.groundAt?.(v.x,v.z)??c.heightAt(v.x,v.z))+(v.up??1.7));g.player.model.visible=false;cam.fov=v.fov??60;cam.updateProjectionMatrix();
   const a=v.deg*Math.PI/180,e=(v.pitch??0)*Math.PI/180;cam.position.set(v.x,y,v.z);cam.lookAt(v.x+Math.sin(a)*Math.cos(e),y+Math.sin(e),v.z-Math.cos(a)*Math.cos(e));cam.updateMatrixWorld();
   c.renderer.render(c.scene,cam);return c.renderer.domElement.toDataURL('image/jpeg',.88)}});
 return {p,at:(x,z,t)=>p.evaluate(([x,z,t])=>window.__at(x,z,t),[x,z,t]),view:async v=>Buffer.from((await p.evaluate(v=>window.__view(v),v)).split(',')[1],'base64'),close:async()=>{await b.close();try{process.kill(-sv.pid)}catch{}}};
}
