import {open} from './lib.mjs';const [,,b,q='standard']=process.argv;const g=await open('builds/'+b,`t=19.25&lang=en&quality=${q}`,{width:1280,height:720}),p=g.page;
// name, land x z, camera x y z, look at x y z (y above ground)
const S=[['avenyn',545,800,545,2,800,700,6,960],['torg',0,0,20,3,40,-10,8,-30],['torgair',0,0,150,130,250,0,0,-50],['haga',-620,966,-620,2,966,-700,4,930],['river',-350,150,-350,6,150,-700,2,-250],['e6',1750,300,1700,25,500,1780,0,0],['goth',1150,900,1150,60,1250,1250,20,800],['high',0,300,0,700,1500,300,0,300]];
await p.evaluate(()=>{const r=window.requestAnimationFrame.bind(window),q=[];window.__stop=false;window.requestAnimationFrame=f=>__stop?(q.push(f),0):r(f);window.__go=()=>{__stop=false;for(const f of q.splice(0))r(f)}});
await p.waitForTimeout(1500);
for(const [n,x,z,cx,cy,cz,lx,ly,lz] of S){await p.evaluate(([x,z])=>__game.ctx.land(x,z,true),[x,z]);await p.waitForFunction(()=>!__game.ctx.loading.active&&__game.ctx.mode==='ride',null,{timeout:120000});await p.waitForTimeout(q==='cinematic'?9000:6000);
await p.evaluate(([cx,cy,cz,lx,ly,lz])=>{const c=__game.ctx,h=c.heightAt;window.__stop=true;c.mode='x';for(let i=0;i<40;i++){c.camera.position.set(cx,h(cx,cz)+cy,cz);c.camera.lookAt(lx,h(lx,lz)+ly,lz);c.camera.updateMatrixWorld();c._update(i<39?.05:0)}},[cx,cy,cz,lx,ly,lz]);
const d=await p.evaluate(()=>{const c=__game.ctx;c.renderer.render(c.scene,c.camera);return c.renderer.domElement.toDataURL('image/png')});
(await import('node:fs')).writeFileSync(`pm/${n}-${q[0]}-${b}.png`,Buffer.from(d.split(',')[1],'base64'));
await p.evaluate(()=>{__game.ctx.mode='ride';__go()})}
console.log(b,q,g.errs.filter(e=>!/KHR_par/.test(e)),await p.evaluate(()=>__game.errors));await g.close();process.exit()
